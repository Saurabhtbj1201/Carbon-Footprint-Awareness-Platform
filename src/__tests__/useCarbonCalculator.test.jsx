/**
 * Unit tests for the useCarbonCalculator hook.
 * Tests derived values, personalized tips generation, and goal progress.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CarbonProvider } from '../context/CarbonContext.jsx';
import { useCarbonCalculator } from '../hooks/useCarbonCalculator.js';
import { GLOBAL_AVERAGE_ANNUAL, PARIS_TARGET_ANNUAL } from '../data/emissionFactors.js';

/* ── Helper: hook consumer component ─────────────────────────────── */
function HookConsumer({ onRender }) {
  const hookValues = useCarbonCalculator();
  onRender(hookValues);
  return null;
}

function renderHook() {
  let captured = {};
  render(
    <CarbonProvider>
      <MemoryRouter>
        <HookConsumer onRender={(v) => { captured = v; }} />
      </MemoryRouter>
    </CarbonProvider>,
  );
  return { getCaptured: () => captured };
}

/* ── Initial / default state ────────────────────────────────────── */
describe('useCarbonCalculator — initial state', () => {
  beforeEach(() => localStorage.clear());

  it('returns state, emissions, actions, and derived values', () => {
    const { getCaptured } = renderHook();
    const hook = getCaptured();
    expect(hook).toHaveProperty('state');
    expect(hook).toHaveProperty('emissions');
    expect(hook).toHaveProperty('totalAnnualKg');
    expect(hook).toHaveProperty('footprintLevel');
    expect(hook).toHaveProperty('equivalents');
    expect(hook).toHaveProperty('vsGlobal');
    expect(hook).toHaveProperty('vsParis');
    expect(hook).toHaveProperty('personalizedTips');
    expect(hook).toHaveProperty('goalProgress');
    expect(hook).toHaveProperty('actions');
  });

  it('totalAnnualKg is 0 before any calculation', () => {
    localStorage.clear();
    const { getCaptured } = renderHook();
    // null emissions → total = 0
    expect(getCaptured().totalAnnualKg).toBe(0);
  });

  it('goalProgress is 0 when no goal is set', () => {
    localStorage.clear();
    const { getCaptured } = renderHook();
    expect(getCaptured().goalProgress).toBe(0);
  });

  it('footprintLevel returns an object with level, label, color', () => {
    const { getCaptured } = renderHook();
    const level = getCaptured().footprintLevel;
    expect(level).toHaveProperty('level');
    expect(level).toHaveProperty('label');
    expect(level).toHaveProperty('color');
  });

  it('equivalents returns an object with treesNeeded, carKm, flightHours, smartphones', () => {
    const { getCaptured } = renderHook();
    const eq = getCaptured().equivalents;
    expect(eq).toHaveProperty('treesNeeded');
    expect(eq).toHaveProperty('carKm');
    expect(eq).toHaveProperty('flightHours');
    expect(eq).toHaveProperty('smartphones');
  });

  it('actions object has all expected action creators', () => {
    const { getCaptured } = renderHook();
    const { actions } = getCaptured();
    const expectedActions = [
      'setName', 'updateTransport', 'updateEnergy', 'updateDiet',
      'updateShopping', 'updateFlights', 'logActivity', 'deleteActivity',
      'applyTip', 'unapplyTip', 'setGoal', 'saveMonthlySnapshot',
    ];
    expectedActions.forEach((action) => {
      expect(typeof actions[action]).toBe('function');
    });
  });
});

/* ── Derived values ──────────────────────────────────────────────── */
describe('useCarbonCalculator — vsGlobal and vsParis', () => {
  beforeEach(() => localStorage.clear());

  it('vsGlobal is a number', () => {
    const { getCaptured } = renderHook();
    expect(typeof getCaptured().vsGlobal).toBe('number');
  });

  it('vsParis is a number', () => {
    const { getCaptured } = renderHook();
    expect(typeof getCaptured().vsParis).toBe('number');
  });

  it('vsGlobal is positive when totalAnnualKg < global average', () => {
    // With 0 emissions, vsGlobal should be positive (below average)
    const { getCaptured } = renderHook();
    // totalAnnualKg = 0 < GLOBAL_AVERAGE_ANNUAL, so calcReduction(0, 4700) = 100
    expect(getCaptured().vsGlobal).toBeGreaterThanOrEqual(0);
  });
});

/* ── Personalised tips ───────────────────────────────────────────── */
describe('useCarbonCalculator — personalizedTips', () => {
  beforeEach(() => localStorage.clear());

  it('returns an array of tips', () => {
    const { getCaptured } = renderHook();
    expect(Array.isArray(getCaptured().personalizedTips)).toBe(true);
  });

  it('tips are sorted by saving_kg descending', () => {
    const { getCaptured } = renderHook();
    const tips = getCaptured().personalizedTips;
    for (let i = 0; i < tips.length - 1; i++) {
      expect(tips[i].saving_kg).toBeGreaterThanOrEqual(tips[i + 1].saving_kg);
    }
  });

  it('universal tips (condition: always true) are always included', () => {
    const { getCaptured } = renderHook();
    const tips = getCaptured().personalizedTips;
    // tip_005 (cycle for short trips) and tip_013 (buy local) always show
    const universalIds = ['tip_005', 'tip_013', 'tip_014', 'tip_016', 'tip_017'];
    universalIds.forEach((id) => {
      expect(tips.some((t) => t.id === id)).toBe(true);
    });
  });
});

/* ── Dispatch action integration ─────────────────────────────────── */
describe('useCarbonCalculator — action integration', () => {
  beforeEach(() => localStorage.clear());

  function ActionTestComponent({ onCapture }) {
    const hook = useCarbonCalculator();
    onCapture(hook);
    return (
      <button
        data-testid="update-transport"
        onClick={() => hook.actions.updateTransport({ vehicleType: 'car_petrol', dailyKm: 30, weeklyDays: 5 })}
      >
        Update
      </button>
    );
  }

  it('updateTransport action triggers recalculation', () => {
    let hook = {};
    render(
      <CarbonProvider>
        <MemoryRouter>
          <ActionTestComponent onCapture={(h) => { hook = h; }} />
        </MemoryRouter>
      </CarbonProvider>,
    );
    act(() => {
      fireEvent.click(screen.getByTestId('update-transport'));
    });
    expect(hook.state.hasCalculated).toBe(true);
  });

  it('setGoal action stores goal in state', () => {
    let hook = {};
    function GoalComponent({ onCapture }) {
      const h = useCarbonCalculator();
      onCapture(h);
      return (
        <button data-testid="set-goal" onClick={() => h.actions.setGoal(3000)}>
          Set Goal
        </button>
      );
    }
    render(
      <CarbonProvider>
        <MemoryRouter>
          <GoalComponent onCapture={(h) => { hook = h; }} />
        </MemoryRouter>
      </CarbonProvider>,
    );
    act(() => {
      fireEvent.click(screen.getByTestId('set-goal'));
    });
    expect(hook.state.goals.targetKgPerYear).toBe(3000);
  });
});
