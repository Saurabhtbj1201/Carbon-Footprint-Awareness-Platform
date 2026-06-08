import { useState } from 'react';
import {
  Car, Zap, Salad, ShoppingBag, Plane,
  Plus, Trash2, BarChart2, Pencil, Zap as QuickIcon,
  History, Filter,
} from 'lucide-react';
import { useCarbonCalculator } from '../../hooks/useCarbonCalculator.js';
import { CATEGORIES } from '../../data/emissionFactors.js';

const CATEGORY_ICON_MAP = {
  transport: Car,
  energy:    Zap,
  diet:      Salad,
  shopping:  ShoppingBag,
  flights:   Plane,
  other:     BarChart2,
};

const CATEGORY_COLORS = {
  transport: '#6366f1',
  energy:    '#f59e0b',
  diet:      '#10b981',
  shopping:  '#ec4899',
  flights:   '#3b82f6',
  other:     '#94a3b8',
};

/* ── Log form ────────────────────────────────────────────────────── */
function LogForm({ onSubmit }) {
  const [form, setForm] = useState({ category: 'transport', description: '', kgCO2: '' });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.description.trim()) { setError('Please describe the activity.'); return; }
    const kg = parseFloat(form.kgCO2);
    if (isNaN(kg) || kg < 0) { setError('Enter a valid CO₂ value (kg).'); return; }
    setError('');
    onSubmit({ ...form, kgCO2: kg });
    setForm({ category: 'transport', description: '', kgCO2: '' });
  };

  return (
    <form onSubmit={handleSubmit} noValidate aria-label="Log a new activity">
      <div className="grid-2">
        <div className="form-group">
          <label className="form-label" htmlFor="log-category">Category</label>
          <select id="log-category" className="form-select" value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
            {[...CATEGORIES, { id: 'other', label: 'Other' }].map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="log-co2">CO₂ emitted (kg)</label>
          <input id="log-co2" type="number" className="form-input" placeholder="e.g. 3.5"
            min={0} step={0.1} value={form.kgCO2}
            onChange={(e) => setForm((f) => ({ ...f, kgCO2: e.target.value }))} />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="log-desc">Activity description</label>
        <input id="log-desc" type="text" className="form-input"
          placeholder="e.g. Drove 25 km to office in petrol car"
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          maxLength={120} />
        <span className="form-hint">Be specific — it helps track patterns.</span>
      </div>

      {error && (
        <div className="alert alert-danger mb-2" role="alert">
          <span>{error}</span>
        </div>
      )}

      <button type="submit" className="btn btn-primary">
        <Plus size={16} /> Log Activity
      </button>
    </form>
  );
}

/* ── Quick calculators ───────────────────────────────────────────── */
function QuickCalc({ onAdd }) {
  const presets = [
    { category: 'transport', description: 'Petrol car — 20 km commute',          kgCO2: 3.84  },
    { category: 'transport', description: 'Flight — Mumbai to Delhi (1500 km)',   kgCO2: 382.5 },
    { category: 'energy',    description: 'Home electricity — 1 day (5 kWh)',     kgCO2: 4.1   },
    { category: 'diet',      description: 'Beef meal (200g serving)',              kgCO2: 5.0   },
    { category: 'shopping',  description: 'New smartphone purchase',               kgCO2: 70    },
    { category: 'transport', description: 'Bus — 20 km commute',                  kgCO2: 1.78  },
  ];

  return (
    <div>
      <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--color-text-muted)' }}>
        Quick-add presets
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        {presets.map((p) => {
          const IconComp = CATEGORY_ICON_MAP[p.category] || BarChart2;
          return (
            <div key={p.description}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                gap: '0.75rem', padding: '0.65rem 0.75rem',
                background: 'var(--color-bg)', border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)', cursor: 'pointer', transition: 'all 0.15s ease',
              }}
              onClick={() => onAdd(p)}
              role="button" tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onAdd(p)}
              aria-label={`Quick-add: ${p.description}, ${p.kgCO2} kg CO₂`}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <IconComp size={14} style={{ color: CATEGORY_COLORS[p.category], flexShrink: 0 }} />
                <span style={{ fontSize: '0.82rem' }}>{p.description}</span>
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.85rem', color: 'var(--color-warning)', whiteSpace: 'nowrap' }}>
                +{p.kgCO2} kg
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Main Tracker ────────────────────────────────────────────────── */
export default function Tracker() {
  const { state, actions } = useCarbonCalculator();
  const [activeTab, setActiveTab] = useState('log');
  const [filterCat, setFilterCat] = useState('all');

  const filtered = filterCat === 'all'
    ? state.activityLog
    : state.activityLog.filter((a) => a.category === filterCat);

  const weeklyTotal = state.activityLog
    .filter((a) => {
      const diff = (new Date() - new Date(a.date)) / (1000 * 60 * 60 * 24);
      return diff <= 7;
    })
    .reduce((sum, a) => sum + a.kgCO2, 0);

  const TABS = [
    { id: 'log',     label: 'Log Activity', Icon: Pencil  },
    { id: 'quick',   label: 'Quick Add',    Icon: QuickIcon },
    { id: 'history', label: `History (${state.activityLog.length})`, Icon: History },
  ];

  return (
    <div className="animate-fade-up">
      <div className="page-header">
        <h1 className="page-title">Activity Log</h1>
        <p className="page-subtitle">Track your daily carbon-emitting activities</p>
      </div>

      {/* Weekly summary */}
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card" style={{ '--accent': 'var(--color-warning)' }}>
          <div className="stat-label">This Week</div>
          <div className="stat-value">{weeklyTotal.toFixed(1)}</div>
          <div className="stat-change" style={{ color: 'var(--color-text-muted)' }}>kg CO₂e logged</div>
        </div>
        <div className="stat-card" style={{ '--accent': 'var(--color-primary)' }}>
          <div className="stat-label">Total Entries</div>
          <div className="stat-value">{state.activityLog.length}</div>
          <div className="stat-change" style={{ color: 'var(--color-text-muted)' }}>activities recorded</div>
        </div>
        <div className="stat-card" style={{ '--accent': 'var(--color-success)' }}>
          <div className="stat-label">Most Recent</div>
          <div className="stat-value" style={{ fontSize: '1.25rem' }}>
            {state.activityLog.length > 0
              ? new Date(state.activityLog[0].date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
              : '—'}
          </div>
          <div className="stat-change" style={{ color: 'var(--color-text-muted)' }}>last entry date</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`btn ${activeTab === tab.id ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setActiveTab(tab.id)}
            aria-pressed={activeTab === tab.id}
          >
            <tab.Icon size={14} /> {tab.label}
          </button>
        ))}
      </div>

      <div className="card">
        {activeTab === 'log'   && <LogForm onSubmit={(a) => actions.logActivity(a)} />}
        {activeTab === 'quick' && <QuickCalc onAdd={(a) => actions.logActivity(a)} />}

        {activeTab === 'history' && (
          <div>
            {/* Filter */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem', alignItems: 'center' }}>
              <Filter size={14} style={{ color: 'var(--color-text-muted)' }} />
              <button className={`btn btn-sm ${filterCat === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFilterCat('all')} aria-pressed={filterCat === 'all'}>All</button>
              {CATEGORIES.map((c) => {
                const IconComp = CATEGORY_ICON_MAP[c.id];
                return (
                  <button key={c.id}
                    className={`btn btn-sm ${filterCat === c.id ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setFilterCat(c.id)} aria-pressed={filterCat === c.id}>
                    <IconComp size={13} /> {c.label}
                  </button>
                );
              })}
            </div>

            {filtered.length === 0 ? (
              <div className="empty-state">
                <BarChart2
                  size={48} strokeWidth={1}
                  style={{ color: 'var(--color-text-faint)', margin: '0 auto 1rem', display: 'block' }}
                />
                <div className="empty-state-title">No activities yet</div>
                <div className="empty-state-desc">
                  Start logging your daily activities to track your footprint over time.
                </div>
                <button className="btn btn-primary" onClick={() => setActiveTab('log')}>
                  <Plus size={15} /> Log First Activity
                </button>
              </div>
            ) : (
              <div className="activity-list" role="list">
                {filtered.map((entry) => {
                  const IconComp = CATEGORY_ICON_MAP[entry.category] || BarChart2;
                  const color = CATEGORY_COLORS[entry.category] || '#94a3b8';
                  return (
                    <div key={entry.id} className="activity-item" role="listitem">
                      <div className="activity-icon" style={{ background: `${color}20` }}>
                        <IconComp size={16} style={{ color }} />
                      </div>
                      <div className="activity-info">
                        <div className="activity-desc" title={entry.description}>{entry.description}</div>
                        <div className="activity-meta">
                          <span>{entry.category}</span>
                          <span>•</span>
                          <span>{new Date(entry.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}</span>
                        </div>
                      </div>
                      <div className="activity-co2">{entry.kgCO2.toFixed(1)} kg</div>
                      <button className="btn btn-danger btn-sm"
                        onClick={() => actions.deleteActivity(entry.id)}
                        aria-label={`Delete activity: ${entry.description}`}
                        style={{ marginLeft: '0.5rem' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
