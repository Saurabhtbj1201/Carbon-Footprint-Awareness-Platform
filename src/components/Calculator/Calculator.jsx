import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, Car, Zap, Salad, ShoppingBag, Plane,
  ChevronRight, ChevronLeft, Check, Info,
} from 'lucide-react';
import { useCarbonCalculator } from '../../hooks/useCarbonCalculator.js';

const STEPS = [
  { id: 'profile',   label: 'Profile',     Icon: User       },
  { id: 'transport', label: 'Transport',   Icon: Car        },
  { id: 'energy',    label: 'Home Energy', Icon: Zap        },
  { id: 'diet',      label: 'Diet',        Icon: Salad      },
  { id: 'shopping',  label: 'Shopping',    Icon: ShoppingBag},
  { id: 'flights',   label: 'Flights',     Icon: Plane      },
];

/* ── Step 0: Profile ─────────────────────────────────────────────── */
function ProfileStep({ state, actions }) {
  return (
    <div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <User size={20} style={{ color: 'var(--color-primary-light)' }} /> Tell us about yourself
      </h2>
      <div className="form-group">
        <label className="form-label" htmlFor="calc-name">Your name (optional)</label>
        <input
          id="calc-name"
          type="text"
          className="form-input"
          placeholder="e.g. Priya"
          value={state.profile.name}
          onChange={(e) => actions.setName(e.target.value)}
          maxLength={50}
        />
        <span className="form-hint">Used to personalise your dashboard.</span>
      </div>

      <div className="alert alert-info mt-2">
        <Info size={16} style={{ flexShrink: 0, marginTop: 1 }} />
        <span>
          Your data is stored only in your browser (localStorage) and is never sent to any server.
          All calculations use IPCC AR6 emission factors.
        </span>
      </div>
    </div>
  );
}

/* ── Step 1: Transport ───────────────────────────────────────────── */
function TransportStep({ profile, actions }) {
  const t = profile.transport;
  return (
    <div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Car size={20} style={{ color: 'var(--color-transport)' }} /> Daily Transport
      </h2>
      <div className="form-group">
        <label className="form-label" htmlFor="vehicle-type">Primary vehicle type</label>
        <select id="vehicle-type" className="form-select" value={t.vehicleType}
          onChange={(e) => actions.updateTransport({ vehicleType: e.target.value })}>
          <optgroup label="Car">
            <option value="car_petrol">Petrol / Gasoline car</option>
            <option value="car_diesel">Diesel car</option>
            <option value="car_hybrid">Hybrid car</option>
            <option value="car_electric">Electric car (EV)</option>
          </optgroup>
          <optgroup label="Two-Wheeler">
            <option value="motorcycle">Motorcycle / Scooter</option>
          </optgroup>
          <optgroup label="Public Transport">
            <option value="bus">Bus</option>
            <option value="train">Train / Rail</option>
            <option value="metro">Metro / Subway</option>
          </optgroup>
          <optgroup label="Active">
            <option value="bicycle">Bicycle</option>
            <option value="walking">Walking</option>
          </optgroup>
        </select>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="daily-km">
          Daily commute distance: <strong>{t.dailyKm} km</strong>
        </label>
        <input id="daily-km" type="range" className="form-range" min={0} max={150} step={1}
          value={t.dailyKm} onChange={(e) => actions.updateTransport({ dailyKm: Number(e.target.value) })} />
        <div className="flex justify-between" style={{ fontSize: '0.75rem', color: 'var(--color-text-faint)' }}>
          <span>0 km</span><span>150 km</span>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="weekly-days">
          Days driven per week: <strong>{t.weeklyDays} days</strong>
        </label>
        <input id="weekly-days" type="range" className="form-range" min={0} max={7} step={1}
          value={t.weeklyDays} onChange={(e) => actions.updateTransport({ weeklyDays: Number(e.target.value) })} />
        <div className="flex justify-between" style={{ fontSize: '0.75rem', color: 'var(--color-text-faint)' }}>
          <span>0</span><span>7 days</span>
        </div>
      </div>
    </div>
  );
}

/* ── Step 2: Energy ──────────────────────────────────────────────── */
function EnergyStep({ profile, actions }) {
  const e = profile.energy;
  return (
    <div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Zap size={20} style={{ color: 'var(--color-energy)' }} /> Home Energy
      </h2>

      <div className="form-group">
        <label className="form-label" htmlFor="electricity-kwh">
          Monthly electricity usage: <strong>{e.monthlyElectricityKwh} kWh</strong>
        </label>
        <input id="electricity-kwh" type="range" className="form-range" min={0} max={600} step={10}
          value={e.monthlyElectricityKwh}
          onChange={(ev) => actions.updateEnergy({ monthlyElectricityKwh: Number(ev.target.value) })} />
        <div className="flex justify-between" style={{ fontSize: '0.75rem', color: 'var(--color-text-faint)' }}>
          <span>0</span><span>600 kWh</span>
        </div>
        <span className="form-hint">Check your electricity bill. India average home: ~90–120 kWh/month.</span>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="lpg-cylinders">
          LPG cylinders per month: <strong>{e.lpgCylindersPerMonth}</strong>
        </label>
        <input id="lpg-cylinders" type="range" className="form-range" min={0} max={4} step={0.25}
          value={e.lpgCylindersPerMonth}
          onChange={(ev) => actions.updateEnergy({ lpgCylindersPerMonth: Number(ev.target.value) })} />
        <div className="flex justify-between" style={{ fontSize: '0.75rem', color: 'var(--color-text-faint)' }}>
          <span>0</span><span>4</span>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="gas-m3">
          Monthly natural gas (m³): <strong>{e.monthlyGasCubicMetres}</strong>
        </label>
        <input id="gas-m3" type="number" className="form-input" min={0} max={500}
          value={e.monthlyGasCubicMetres}
          onChange={(ev) => actions.updateEnergy({ monthlyGasCubicMetres: Number(ev.target.value) })}
          placeholder="0" />
      </div>
    </div>
  );
}

/* ── Step 3: Diet ────────────────────────────────────────────────── */
function DietStep({ profile, actions }) {
  const diets = [
    { value: 'vegan',       label: 'Vegan',        desc: 'No animal products',                  saving: 'Lowest',   savingColor: '#10b981' },
    { value: 'vegetarian',  label: 'Vegetarian',   desc: 'No meat, dairy OK',                   saving: 'Very Low', savingColor: '#6ee7b7' },
    { value: 'pescatarian', label: 'Pescatarian',  desc: 'Fish but no meat',                    saving: 'Low',      savingColor: '#6366f1' },
    { value: 'flexitarian', label: 'Flexitarian',  desc: 'Mostly plant-based, occasional meat', saving: 'Medium',   savingColor: '#f59e0b' },
    { value: 'omnivore',    label: 'Omnivore',     desc: 'Regular mix of meat & plants',        saving: 'Average',  savingColor: '#f97316' },
    { value: 'high_meat',   label: 'High Meat',    desc: 'Meat at most meals',                  saving: 'Highest',  savingColor: '#ef4444' },
  ];

  return (
    <div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Salad size={20} style={{ color: 'var(--color-diet)' }} /> Diet &amp; Food
      </h2>
      <p className="text-muted mb-2" style={{ fontSize: '0.875rem' }}>
        Food production accounts for 26% of global emissions. Select your typical diet.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }} role="radiogroup" aria-label="Diet type">
        {diets.map((d) => (
          <label
            key={d.value}
            htmlFor={`diet-${d.value}`}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '0.9rem 1rem',
              border: `2px solid ${profile.diet.type === d.value ? 'var(--color-primary)' : 'var(--color-border)'}`,
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer',
              background: profile.diet.type === d.value ? 'var(--color-primary-glow)' : 'var(--color-bg)',
              transition: 'all 0.15s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <input type="radio" id={`diet-${d.value}`} name="diet" value={d.value}
                checked={profile.diet.type === d.value}
                onChange={() => actions.updateDiet({ type: d.value })}
                style={{ accentColor: 'var(--color-primary)' }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{d.label}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{d.desc}</div>
              </div>
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: d.savingColor }}>
              {d.saving} impact
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

/* ── Step 4: Shopping ────────────────────────────────────────────── */
function ShoppingStep({ profile, actions }) {
  const s = profile.shopping;
  const fields = [
    { key: 'monthlyClothingSpend',    label: 'Clothing & Fashion',    Icon: ShoppingBag, max: 10000 },
    { key: 'monthlyElectronicsSpend', label: 'Electronics & Gadgets', Icon: Zap,         max: 20000 },
    { key: 'monthlyGeneralSpend',     label: 'General Purchases',     Icon: ShoppingBag, max: 20000 },
  ];

  return (
    <div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <ShoppingBag size={20} style={{ color: 'var(--color-shopping)' }} /> Shopping &amp; Consumption
      </h2>
      <p className="text-muted mb-2" style={{ fontSize: '0.875rem' }}>
        Enter approximate monthly spending in ₹.
      </p>
      {fields.map((f) => (
        <div key={f.key} className="form-group">
          <label className="form-label" htmlFor={`shop-${f.key}`}>
            {f.label}: <strong>₹{s[f.key].toLocaleString('en-IN')}</strong>
          </label>
          <input id={`shop-${f.key}`} type="range" className="form-range"
            min={0} max={f.max} step={500} value={s[f.key]}
            onChange={(e) => actions.updateShopping({ [f.key]: Number(e.target.value) })} />
          <div className="flex justify-between" style={{ fontSize: '0.75rem', color: 'var(--color-text-faint)' }}>
            <span>₹0</span><span>₹{(f.max / 1000).toFixed(0)}k</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Step 5: Flights ─────────────────────────────────────────────── */
function FlightsStep({ profile, actions }) {
  const f = profile.flights;
  return (
    <div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Plane size={20} style={{ color: 'var(--color-flights)' }} /> Air Travel
      </h2>

      <div className="form-group">
        <label className="form-label" htmlFor="short-flights">
          Short-haul flights per year (&lt;3 hrs): <strong>{f.shortHaulFlights}</strong>
        </label>
        <input id="short-flights" type="range" className="form-range" min={0} max={20} step={1}
          value={f.shortHaulFlights}
          onChange={(e) => actions.updateFlights({ shortHaulFlights: Number(e.target.value) })} />
        <div className="flex justify-between" style={{ fontSize: '0.75rem', color: 'var(--color-text-faint)' }}>
          <span>0</span><span>20</span>
        </div>
        <span className="form-hint">e.g. Mumbai–Delhi, Bangalore–Hyderabad</span>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="long-flights">
          Long-haul flights per year (&gt;3 hrs): <strong>{f.longHaulFlights}</strong>
        </label>
        <input id="long-flights" type="range" className="form-range" min={0} max={10} step={1}
          value={f.longHaulFlights}
          onChange={(e) => actions.updateFlights({ longHaulFlights: Number(e.target.value) })} />
        <div className="flex justify-between" style={{ fontSize: '0.75rem', color: 'var(--color-text-faint)' }}>
          <span>0</span><span>10</span>
        </div>
        <span className="form-hint">e.g. India–Europe, India–USA</span>
      </div>

      <div className="alert alert-warning mt-2">
        <Plane size={16} style={{ flexShrink: 0, marginTop: 1 }} />
        <span>
          A single long-haul return flight can emit more CO₂ than an entire year of driving.
          Aviation accounts for ~2.5% of global CO₂ emissions.
        </span>
      </div>
    </div>
  );
}

/* ── Main Calculator ─────────────────────────────────────────────── */
export default function Calculator() {
  const [currentStep, setCurrentStep] = useState(0);
  const navigate = useNavigate();
  const { state, actions, emissions } = useCarbonCalculator();

  const stepComponents = [
    <ProfileStep   key="profile"   state={state}  actions={actions} />,
    <TransportStep key="transport" profile={state.profile} actions={actions} />,
    <EnergyStep    key="energy"    profile={state.profile} actions={actions} />,
    <DietStep      key="diet"      profile={state.profile} actions={actions} />,
    <ShoppingStep  key="shopping"  profile={state.profile} actions={actions} />,
    <FlightsStep   key="flights"   profile={state.profile} actions={actions} />,
  ];

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep((s) => s + 1);
    } else {
      if (emissions?.total) actions.saveMonthlySnapshot(emissions.total);
      navigate('/');
    }
  };

  const handleBack = () => setCurrentStep((s) => Math.max(0, s - 1));

  return (
    <div className="animate-fade-up">
      <div className="page-header">
        <h1 className="page-title">Carbon Calculator</h1>
        <p className="page-subtitle">
          Step {currentStep + 1} of {STEPS.length} — {STEPS[currentStep].label}
        </p>
      </div>

      {/* Step indicator */}
      <div className="step-indicator" role="progressbar" aria-valuenow={currentStep + 1} aria-valuemin={1} aria-valuemax={STEPS.length} aria-label={`Step ${currentStep + 1} of ${STEPS.length}: ${STEPS[currentStep].label}`}>
        {STEPS.map((step, i) => {
          const StepIcon = step.Icon;
          return (
            <div key={step.id} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? '1' : '0' }}>
              <div
                className={`step-dot ${i === currentStep ? 'active' : ''} ${i < currentStep ? 'completed' : ''}`}
                title={step.label}
                onClick={() => i < currentStep && setCurrentStep(i)}
                style={{ cursor: i < currentStep ? 'pointer' : 'default' }}
              >
                {i < currentStep
                  ? <Check size={14} strokeWidth={3} />
                  : <StepIcon size={13} strokeWidth={2} />}
              </div>
              {i < STEPS.length - 1 && (
                <div className={`step-connector ${i < currentStep ? 'completed' : ''}`} />
              )}
            </div>
          );
        })}
      </div>

      {/* Step content */}
      <div className="card">
        <div className="animate-fade" key={currentStep}>
          {stepComponents[currentStep]}
        </div>

        {/* Real-time estimate */}
        {emissions && (
          <div style={{
            marginTop: '1.5rem', padding: '1rem',
            background: 'var(--color-bg)', borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <span className="text-muted" style={{ fontSize: '0.85rem' }}>Current estimate</span>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem' }}>
              {(emissions.total / 1000).toFixed(2)} t CO₂e/year
            </span>
          </div>
        )}

        <div className="flex justify-between mt-2">
          <button className="btn btn-secondary" onClick={handleBack} disabled={currentStep === 0}
            aria-label="Go to previous step">
            <ChevronLeft size={16} /> Back
          </button>
          <button className="btn btn-primary" onClick={handleNext}
            aria-label={currentStep === STEPS.length - 1 ? 'Finish and view dashboard' : 'Go to next step'}>
            {currentStep === STEPS.length - 1
              ? <><Check size={16} /> View Results</>
              : <>Next <ChevronRight size={16} /></>}
          </button>
        </div>
      </div>
    </div>
  );
}
