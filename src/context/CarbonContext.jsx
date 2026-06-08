import { createContext, useContext, useReducer, useEffect } from 'react';
import { calcTotalEmissions } from '../utils/calculations.js';

/* ─── Initial State ──────────────────────────────────────────────────── */
const initialState = {
  profile: {
    name: '',
    transport: {
      vehicleType: 'car_petrol',
      dailyKm: 20,
      weeklyDays: 5,
    },
    energy: {
      monthlyElectricityKwh: 150,
      lpgCylindersPerMonth: 1,
      monthlyGasCubicMetres: 0,
    },
    diet: {
      type: 'omnivore',
    },
    shopping: {
      monthlyClothingSpend: 2000,
      monthlyElectronicsSpend: 1000,
      monthlyGeneralSpend: 3000,
    },
    flights: {
      shortHaulFlights: 2,
      longHaulFlights: 0,
      avgShortHaulKm: 800,
      avgLongHaulKm: 8000,
    },
  },
  emissions: null,          // computed after first calc
  hasCalculated: false,
  activityLog: [],          // { id, date, category, description, kgCO2 }
  appliedTips: [],          // tip IDs user has marked as applied
  goals: {
    targetKgPerYear: null,
    setAt: null,
  },
  monthlyHistory: [],       // [{ month: 'Jan 2025', total: 1200 }]
};

/* ─── Reducer ────────────────────────────────────────────────────────── */
function reducer(state, action) {
  switch (action.type) {
    case 'UPDATE_PROFILE': {
      const newProfile = { ...state.profile, ...action.payload };
      const emissions = calcTotalEmissions(newProfile);
      return { ...state, profile: newProfile, emissions, hasCalculated: true };
    }
    case 'UPDATE_TRANSPORT':
      return reducer(state, {
        type: 'UPDATE_PROFILE',
        payload: { transport: { ...state.profile.transport, ...action.payload } },
      });
    case 'UPDATE_ENERGY':
      return reducer(state, {
        type: 'UPDATE_PROFILE',
        payload: { energy: { ...state.profile.energy, ...action.payload } },
      });
    case 'UPDATE_DIET':
      return reducer(state, {
        type: 'UPDATE_PROFILE',
        payload: { diet: { ...state.profile.diet, ...action.payload } },
      });
    case 'UPDATE_SHOPPING':
      return reducer(state, {
        type: 'UPDATE_PROFILE',
        payload: { shopping: { ...state.profile.shopping, ...action.payload } },
      });
    case 'UPDATE_FLIGHTS':
      return reducer(state, {
        type: 'UPDATE_PROFILE',
        payload: { flights: { ...state.profile.flights, ...action.payload } },
      });
    case 'SET_NAME':
      return { ...state, profile: { ...state.profile, name: action.payload } };
    case 'LOG_ACTIVITY': {
      const entry = {
        id: Date.now().toString(),
        date: new Date().toISOString().split('T')[0],
        ...action.payload,
      };
      return { ...state, activityLog: [entry, ...state.activityLog].slice(0, 200) };
    }
    case 'DELETE_ACTIVITY':
      return {
        ...state,
        activityLog: state.activityLog.filter((e) => e.id !== action.payload),
      };
    case 'APPLY_TIP': {
      if (state.appliedTips.includes(action.payload)) return state;
      return { ...state, appliedTips: [...state.appliedTips, action.payload] };
    }
    case 'UNAPPLY_TIP':
      return {
        ...state,
        appliedTips: state.appliedTips.filter((id) => id !== action.payload),
      };
    case 'SET_GOAL':
      return {
        ...state,
        goals: { targetKgPerYear: action.payload, setAt: new Date().toISOString() },
      };
    case 'ADD_MONTHLY_HISTORY': {
      const month = new Date().toLocaleString('default', { month: 'short', year: 'numeric' });
      const existing = state.monthlyHistory.findIndex((h) => h.month === month);
      if (existing >= 0) {
        const updated = [...state.monthlyHistory];
        updated[existing] = { month, total: action.payload };
        return { ...state, monthlyHistory: updated };
      }
      return {
        ...state,
        monthlyHistory: [...state.monthlyHistory, { month, total: action.payload }].slice(-12),
      };
    }
    case 'LOAD_STATE':
      return action.payload;
    default:
      return state;
  }
}

/* ─── Context ────────────────────────────────────────────────────────── */
const CarbonContext = createContext(null);

export function CarbonProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState, (init) => {
    try {
      const saved = localStorage.getItem('carbon_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Recompute emissions on load in case factors changed
        if (parsed.hasCalculated && parsed.profile) {
          parsed.emissions = calcTotalEmissions(parsed.profile);
        }
        return { ...init, ...parsed };
      }
    } catch {
      // corrupted storage — use defaults
    }
    return init;
  });

  // Persist to localStorage on every state change
  useEffect(() => {
    try {
      localStorage.setItem('carbon_state', JSON.stringify(state));
    } catch {
      // storage full or unavailable
    }
  }, [state]);

  return (
    <CarbonContext.Provider value={{ state, dispatch }}>
      {children}
    </CarbonContext.Provider>
  );
}

export function useCarbonContext() {
  const ctx = useContext(CarbonContext);
  if (!ctx) throw new Error('useCarbonContext must be used within CarbonProvider');
  return ctx;
}
