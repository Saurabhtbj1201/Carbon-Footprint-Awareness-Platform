/**
 * useCarbonCalculator — Convenience hook wrapping CarbonContext dispatch actions.
 *
 * Provides typed action creators so components don't need to know action shapes.
 * Also computes all derived values (emissions, footprint level, equivalents, comparisons)
 * in one place so components remain lean and focused on rendering.
 *
 * @returns {{
 *   state: import('../context/CarbonContext.jsx').CarbonState,
 *   emissions: object|null,
 *   totalAnnualKg: number,
 *   footprintLevel: { level: string, label: string, color: string },
 *   equivalents: { treesNeeded: number, carKm: number, flightHours: number, smartphones: number },
 *   vsGlobal: number,
 *   vsParis: number,
 *   personalizedTips: Array<object>,
 *   goalProgress: number,
 *   actions: object,
 * }}
 */
import { useCarbonContext } from '../context/CarbonContext.jsx';
import { getEquivalents, getFootprintLevel, calcReduction } from '../utils/calculations.js';
import { TIPS_DATABASE } from '../data/tips.js';
import { GLOBAL_AVERAGE_ANNUAL, PARIS_TARGET_ANNUAL } from '../data/emissionFactors.js';

export function useCarbonCalculator() {
  const { state, dispatch } = useCarbonContext();

  // ── Derived values ────────────────────────────────────────────────
  /** Raw per-category emissions object from last calculation, or null if uncalculated. */
  const emissions = state.emissions;
  /** Total annual kg CO₂e; defaults to 0 before first calculation. */
  const totalAnnualKg = emissions?.total ?? 0;
  /** Footprint classification badge (excellent / good / moderate / high). */
  const footprintLevel = getFootprintLevel(totalAnnualKg);
  /** Real-world equivalent comparisons for the current footprint. */
  const equivalents = getEquivalents(totalAnnualKg);
  /** % below (positive) or above (negative) the 4.7 t global average. */
  const vsGlobal = calcReduction(totalAnnualKg, GLOBAL_AVERAGE_ANNUAL);
  /** % below (positive) or above (negative) the 2.5 t Paris 2030 target. */
  const vsParis = calcReduction(totalAnnualKg, PARIS_TARGET_ANNUAL);

  // ── Personalised tips (rule engine) ──────────────────────────────
  /**
   * Tips are filtered by each tip's `condition` predicate against the current profile,
   * then sorted highest-savings-first so the most impactful changes appear at the top.
   */
  const personalizedTips = TIPS_DATABASE.filter((tip) => {
    try {
      return tip.condition(state.profile);
    } catch {
      // Defensive: malformed profile sections should not crash the UI
      return false;
    }
  }).sort((a, b) => b.saving_kg - a.saving_kg);

  // ── Goal progress ─────────────────────────────────────────────────
  /**
   * Percentage progress toward the user's annual carbon goal.
   * Expressed as how far from the global average the user has moved toward their target.
   * Clamped to [0, 100].
   */
  const goalProgress =
    state.goals.targetKgPerYear && totalAnnualKg > 0
      ? Math.min(100, Math.round(
          ((GLOBAL_AVERAGE_ANNUAL - totalAnnualKg) /
            (GLOBAL_AVERAGE_ANNUAL - state.goals.targetKgPerYear)) *
            100,
        ))
      : 0;

  // ── Action creators ───────────────────────────────────────────────
  const actions = {
    /** Update the user's display name. @param {string} name */
    setName: (name) => dispatch({ type: 'SET_NAME', payload: name }),
    /** Update transport data and trigger emissions recalculation. @param {object} data */
    updateTransport: (data) => dispatch({ type: 'UPDATE_TRANSPORT', payload: data }),
    /** Update energy data and trigger emissions recalculation. @param {object} data */
    updateEnergy: (data) => dispatch({ type: 'UPDATE_ENERGY', payload: data }),
    /** Update diet data and trigger emissions recalculation. @param {object} data */
    updateDiet: (data) => dispatch({ type: 'UPDATE_DIET', payload: data }),
    /** Update shopping data and trigger emissions recalculation. @param {object} data */
    updateShopping: (data) => dispatch({ type: 'UPDATE_SHOPPING', payload: data }),
    /** Update flights data and trigger emissions recalculation. @param {object} data */
    updateFlights: (data) => dispatch({ type: 'UPDATE_FLIGHTS', payload: data }),
    /** Log a new activity entry. @param {{ category: string, description: string, kgCO2: number }} activity */
    logActivity: (activity) => dispatch({ type: 'LOG_ACTIVITY', payload: activity }),
    /** Remove an activity entry by ID. @param {string} id */
    deleteActivity: (id) => dispatch({ type: 'DELETE_ACTIVITY', payload: id }),
    /** Mark a tip as applied (idempotent). @param {string} tipId */
    applyTip: (tipId) => dispatch({ type: 'APPLY_TIP', payload: tipId }),
    /** Unmark an applied tip. @param {string} tipId */
    unapplyTip: (tipId) => dispatch({ type: 'UNAPPLY_TIP', payload: tipId }),
    /** Set the user's annual carbon goal in kg CO₂e. @param {number} kg */
    setGoal: (kg) => dispatch({ type: 'SET_GOAL', payload: kg }),
    /** Persist the current month's total to the history chart. @param {number} total */
    saveMonthlySnapshot: (total) => dispatch({ type: 'ADD_MONTHLY_HISTORY', payload: total }),
  };

  return {
    state,
    emissions,
    totalAnnualKg,
    footprintLevel,
    equivalents,
    vsGlobal,
    vsParis,
    personalizedTips,
    goalProgress,
    actions,
  };
}

