/**
 * Integration tests for the CarbonContext reducer logic.
 * Tests state transitions, persistence, and derived state.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CarbonProvider, useCarbonContext } from '../context/CarbonContext.jsx';

/* ── Helper: renders a component inside CarbonProvider ──────────── */
function renderWithProvider(ui) {
  return render(
    <CarbonProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </CarbonProvider>,
  );
}

/* ── Test component that reads from context ──────────────────────── */
function ReadProfile() {
  const { state } = useCarbonContext();
  return (
    <div>
      <span data-testid="name">{state.profile.name}</span>
      <span data-testid="has-calculated">{String(state.hasCalculated)}</span>
      <span data-testid="total">{state.emissions?.total ?? 'null'}</span>
      <span data-testid="tips-count">{state.appliedTips.length}</span>
      <span data-testid="log-count">{state.activityLog.length}</span>
    </div>
  );
}

/* ── Test component that dispatches actions ──────────────────────── */
function DispatchActions() {
  const { dispatch } = useCarbonContext();
  return (
    <div>
      <button onClick={() => dispatch({ type: 'SET_NAME', payload: 'Test User' })} data-testid="btn-name">
        Set Name
      </button>
      <button
        onClick={() => dispatch({
          type: 'UPDATE_TRANSPORT',
          payload: { vehicleType: 'car_petrol', dailyKm: 20, weeklyDays: 5 },
        })}
        data-testid="btn-transport"
      >
        Update Transport
      </button>
      <button
        onClick={() => dispatch({
          type: 'LOG_ACTIVITY',
          payload: { category: 'transport', description: 'Test drive', kgCO2: 3.5 },
        })}
        data-testid="btn-log"
      >
        Log Activity
      </button>
      <button onClick={() => dispatch({ type: 'APPLY_TIP', payload: 'tip_001' })} data-testid="btn-tip">
        Apply Tip
      </button>
      <button onClick={() => dispatch({ type: 'SET_GOAL', payload: 2500 })} data-testid="btn-goal">
        Set Goal
      </button>
    </div>
  );
}

/* ── Tests ───────────────────────────────────────────────────────── */
describe('CarbonContext — initial state', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('provides default state on first render', () => {
    renderWithProvider(<ReadProfile />);
    expect(screen.getByTestId('name').textContent).toBe('');
    expect(screen.getByTestId('has-calculated').textContent).toBe('false');
    expect(screen.getByTestId('tips-count').textContent).toBe('0');
    expect(screen.getByTestId('log-count').textContent).toBe('0');
  });
});

describe('CarbonContext — SET_NAME action', () => {
  beforeEach(() => localStorage.clear());

  it('updates the profile name', async () => {
    renderWithProvider(
      <>
        <ReadProfile />
        <DispatchActions />
      </>,
    );
    act(() => { fireEvent.click(screen.getByTestId('btn-name')); });
    await waitFor(() =>
      expect(screen.getByTestId('name').textContent).toBe('Test User'),
    );
  });
});

describe('CarbonContext — UPDATE_TRANSPORT action', () => {
  beforeEach(() => localStorage.clear());

  it('triggers emission recalculation (hasCalculated becomes true)', async () => {
    renderWithProvider(
      <>
        <ReadProfile />
        <DispatchActions />
      </>,
    );
    act(() => { fireEvent.click(screen.getByTestId('btn-transport')); });
    await waitFor(() =>
      expect(screen.getByTestId('has-calculated').textContent).toBe('true'),
    );
  });

  it('produces a positive total emission', async () => {
    renderWithProvider(
      <>
        <ReadProfile />
        <DispatchActions />
      </>,
    );
    act(() => { fireEvent.click(screen.getByTestId('btn-transport')); });
    await waitFor(() => {
      const total = Number(screen.getByTestId('total').textContent);
      expect(total).toBeGreaterThan(0);
    });
  });
});

describe('CarbonContext — LOG_ACTIVITY action', () => {
  beforeEach(() => localStorage.clear());

  it('adds an entry to the activity log', async () => {
    renderWithProvider(
      <>
        <ReadProfile />
        <DispatchActions />
      </>,
    );
    act(() => { fireEvent.click(screen.getByTestId('btn-log')); });
    await waitFor(() =>
      expect(screen.getByTestId('log-count').textContent).toBe('1'),
    );
  });

  it('multiple logs accumulate', async () => {
    renderWithProvider(
      <>
        <ReadProfile />
        <DispatchActions />
      </>,
    );
    act(() => {
      fireEvent.click(screen.getByTestId('btn-log'));
      fireEvent.click(screen.getByTestId('btn-log'));
      fireEvent.click(screen.getByTestId('btn-log'));
    });
    await waitFor(() =>
      expect(screen.getByTestId('log-count').textContent).toBe('3'),
    );
  });
});

describe('CarbonContext — APPLY_TIP action', () => {
  beforeEach(() => localStorage.clear());

  it('adds a tip to appliedTips', async () => {
    renderWithProvider(
      <>
        <ReadProfile />
        <DispatchActions />
      </>,
    );
    act(() => { fireEvent.click(screen.getByTestId('btn-tip')); });
    await waitFor(() =>
      expect(screen.getByTestId('tips-count').textContent).toBe('1'),
    );
  });

  it('does not duplicate tips already applied', async () => {
    renderWithProvider(
      <>
        <ReadProfile />
        <DispatchActions />
      </>,
    );
    act(() => {
      fireEvent.click(screen.getByTestId('btn-tip'));
      fireEvent.click(screen.getByTestId('btn-tip'));
    });
    await waitFor(() =>
      expect(screen.getByTestId('tips-count').textContent).toBe('1'),
    );
  });
});

describe('CarbonContext — SET_GOAL action', () => {
  beforeEach(() => localStorage.clear());

  it('sets the goal in state', async () => {
    function ReadGoal() {
      const { state } = useCarbonContext();
      return <span data-testid="goal">{state.goals.targetKgPerYear ?? 'none'}</span>;
    }

    renderWithProvider(
      <>
        <ReadGoal />
        <DispatchActions />
      </>,
    );
    act(() => { fireEvent.click(screen.getByTestId('btn-goal')); });
    await waitFor(() =>
      expect(screen.getByTestId('goal').textContent).toBe('2500'),
    );
  });
});

describe('CarbonContext — DELETE_ACTIVITY action', () => {
  beforeEach(() => localStorage.clear());

  it('removes an activity from the log', async () => {
    function DeleteActivity() {
      const { state, dispatch } = useCarbonContext();
      return (
        <div>
          <span data-testid="log-count">{state.activityLog.length}</span>
          <button
            data-testid="btn-add"
            onClick={() => dispatch({
              type: 'LOG_ACTIVITY',
              payload: { category: 'diet', description: 'Vegan meal', kgCO2: 1.5 },
            })}
          >Add</button>
          {state.activityLog.map((a) => (
            <button
              key={a.id}
              data-testid={`delete-${a.id}`}
              onClick={() => dispatch({ type: 'DELETE_ACTIVITY', payload: a.id })}
            >
              Delete {a.id}
            </button>
          ))}
        </div>
      );
    }

    renderWithProvider(<DeleteActivity />);
    act(() => { fireEvent.click(screen.getByTestId('btn-add')); });
    await waitFor(() => expect(screen.getByTestId('log-count').textContent).toBe('1'));

    const deleteBtn = document.querySelector('[data-testid^="delete-"]');
    act(() => { fireEvent.click(deleteBtn); });
    await waitFor(() => expect(screen.getByTestId('log-count').textContent).toBe('0'));
  });
});
