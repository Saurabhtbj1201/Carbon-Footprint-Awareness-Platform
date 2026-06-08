/**
 * useCarbonCalculator — Convenience hook wrapping CarbonContext dispatch actions.
 * Provides typed action creators so components don't need to know action shapes.
 */
import { useCarbonContext } from '../context/CarbonContext.jsx';
import { getEquivalents, getFootprintLevel, calcReduction } from '../utils/calculations.js';
import { TIPS_DATABASE } from '../data/tips.js';
import { GLOBAL_AVERAGE_ANNUAL, PARIS_TARGET_ANNUAL } from '../data/emissionFactors.js';

export function useCarbonCalculator() {
  const { state, dispatch } = useCarbonContext();

  // ── Derived values ────────────────────────────────────────────────
  const emissions = state.emissions;
  const totalAnnualKg = emissions?.total ?? 0;
  const footprintLevel = getFootprintLevel(totalAnnualKg);
  const equivalents = getEquivalents(totalAnnualKg);
  const vsGlobal = calcReduction(totalAnnualKg, GLOBAL_AVERAGE_ANNUAL);
  const vsParis = calcReduction(totalAnnualKg, PARIS_TARGET_ANNUAL);

  // ── Personalised tips (rule engine) ──────────────────────────────
  const personalizedTips = TIPS_DATABASE.filter((tip) => {
    try {
      return tip.condition(state.profile);
    } catch {
      return false;
    }
  }).sort((a, b) => b.saving_kg - a.saving_kg);

  // ── Goal progress ─────────────────────────────────────────────────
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
    setName: (name) => dispatch({ type: 'SET_NAME', payload: name }),
    updateTransport: (data) => dispatch({ type: 'UPDATE_TRANSPORT', payload: data }),
    updateEnergy: (data) => dispatch({ type: 'UPDATE_ENERGY', payload: data }),
    updateDiet: (data) => dispatch({ type: 'UPDATE_DIET', payload: data }),
    updateShopping: (data) => dispatch({ type: 'UPDATE_SHOPPING', payload: data }),
    updateFlights: (data) => dispatch({ type: 'UPDATE_FLIGHTS', payload: data }),
    logActivity: (activity) => dispatch({ type: 'LOG_ACTIVITY', payload: activity }),
    deleteActivity: (id) => dispatch({ type: 'DELETE_ACTIVITY', payload: id }),
    applyTip: (tipId) => dispatch({ type: 'APPLY_TIP', payload: tipId }),
    unapplyTip: (tipId) => dispatch({ type: 'UNAPPLY_TIP', payload: tipId }),
    setGoal: (kg) => dispatch({ type: 'SET_GOAL', payload: kg }),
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
