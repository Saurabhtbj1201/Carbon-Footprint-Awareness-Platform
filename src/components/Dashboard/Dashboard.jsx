import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import {
  Car, Zap, Salad, ShoppingBag, Plane,
  TreePine, Globe, TrendingDown, TrendingUp,
  Calculator, Activity, Lightbulb, ChevronRight,
} from 'lucide-react';
import { useCarbonCalculator } from '../../hooks/useCarbonCalculator.js';
import {
  GLOBAL_AVERAGE_ANNUAL,
  PARIS_TARGET_ANNUAL,
  INDIA_AVERAGE_ANNUAL,
  CATEGORIES,
} from '../../data/emissionFactors.js';

const CAT_ICON_MAP = {
  transport: Car,
  energy:    Zap,
  diet:      Salad,
  shopping:  ShoppingBag,
  flights:   Plane,
};

/* ── Comparison bar ──────────────────────────────────────────────── */
function ComparisonBar({ label, value, max, color }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div style={{ marginBottom: '0.9rem' }}>
      <div className="flex justify-between items-center mb-1">
        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{label}</span>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9rem', color }}>
          {(value / 1000).toFixed(1)} t CO₂e
        </span>
      </div>
      <div className="progress-bar-container">
        <div className="progress-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

/* ── Custom tooltip ──────────────────────────────────────────────── */
function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div style={{
      background: 'var(--color-bg-elevated)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-sm)',
      padding: '0.6rem 0.9rem',
      fontSize: '0.8rem',
    }}>
      <p style={{ color: d.fill || d.stroke, fontWeight: 600 }}>{d.name}</p>
      <p style={{ color: 'var(--color-text)' }}>{Number(d.value).toFixed(0)} kg CO₂e</p>
    </div>
  );
}

export default function Dashboard() {
  const {
    state, emissions, totalAnnualKg, footprintLevel, equivalents,
    vsGlobal, vsParis,
  } = useCarbonCalculator();

  const pieData = useMemo(() => {
    if (!emissions) return [];
    return CATEGORIES.map((cat) => ({
      name: cat.label,
      value: emissions[cat.id] ?? 0,
      color: cat.color,
    })).filter((d) => d.value > 0);
  }, [emissions]);

  const MAX_CHART = 10000;

  const historyData = useMemo(() => {
    if (!state.monthlyHistory.length && emissions) {
      return [
        { month: 'Jan', total: totalAnnualKg * 0.92 },
        { month: 'Feb', total: totalAnnualKg * 0.95 },
        { month: 'Mar', total: totalAnnualKg * 0.98 },
        { month: 'Apr', total: totalAnnualKg * 1.02 },
        { month: 'May', total: totalAnnualKg * 0.99 },
        { month: 'Now', total: totalAnnualKg },
      ];
    }
    return state.monthlyHistory;
  }, [state.monthlyHistory, totalAnnualKg, emissions]);

  if (!state.hasCalculated) {
    return (
      <div className="animate-fade-up">
        <div className="page-header">
          <h1 className="page-title">Welcome to EcoTrack</h1>
          <p className="page-subtitle">Your personal carbon footprint awareness assistant</p>
        </div>

        <div className="hero-card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
          <Globe
            size={64}
            strokeWidth={1.2}
            style={{ color: 'var(--color-primary-light)', margin: '0 auto 1.25rem', display: 'block' }}
          />
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: '0.75rem' }}>
            Understand Your Impact
          </h2>
          <p style={{ color: 'var(--color-text-muted)', maxWidth: 450, margin: '0 auto 1.5rem', lineHeight: 1.7 }}>
            The average person emits{' '}
            <strong style={{ color: 'var(--color-warning)' }}>4.7 tonnes</strong> of CO₂ per year.
            Calculate your footprint in under 3 minutes and get personalised insights to reduce it.
          </p>
          <Link to="/calculator" className="btn btn-primary btn-lg">
            <Calculator size={18} />
            Calculate My Footprint
          </Link>
        </div>

        <div className="grid-3 mt-2">
          {[
            { Icon: Calculator, title: 'Smart Calculator',  desc: 'Multi-step calculator covering transport, energy, diet, shopping, and flights.' },
            { Icon: Activity,   title: 'Activity Tracker',  desc: 'Log daily activities and watch your footprint evolve over time.' },
            { Icon: Lightbulb,  title: 'AI-Like Insights',  desc: 'Get personalised tips tailored to your lifestyle, ranked by impact.' },
          ].map((f) => (
            <div key={f.title} className="card">
              <f.Icon
                size={28}
                strokeWidth={1.5}
                style={{ color: 'var(--color-primary-light)', marginBottom: '0.75rem' }}
              />
              <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{f.title}</h3>
              <p className="text-muted" style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <div className="page-header">
        <h1 className="page-title">
          Dashboard {state.profile.name ? `— ${state.profile.name}` : ''}
        </h1>
        <p className="page-subtitle">Your carbon footprint at a glance</p>
      </div>

      {/* Hero total */}
      <div className="hero-card">
        <div className="hero-label">Annual Carbon Footprint</div>
        <div className="hero-value">{(totalAnnualKg / 1000).toFixed(2)}</div>
        <div className="hero-sublabel">tonnes CO₂e per year</div>
        <div
          className="hero-level-badge"
          style={{ color: footprintLevel.color, borderColor: footprintLevel.color, display: 'inline-flex' }}
        >
          <span>{footprintLevel.label}</span>
        </div>

        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
          {[
            { label: 'Monthly avg',    value: `${(totalAnnualKg / 12).toFixed(0)} kg`  },
            { label: 'Daily avg',      value: `${(totalAnnualKg / 365).toFixed(1)} kg` },
            { label: 'Trees to offset', value: `${equivalents.treesNeeded}`            },
          ].map((item) => (
            <div key={item.label}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{item.label}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.25rem' }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stats row */}
      <div className="stats-grid">
        <div className="stat-card" style={{ '--accent': 'var(--color-primary)' }}>
          <div className="stat-label">vs. Global Average</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {vsGlobal > 0
              ? <TrendingDown size={20} style={{ color: 'var(--color-success)' }} />
              : <TrendingUp size={20} style={{ color: 'var(--color-danger)' }} />}
            <div className="stat-value" style={{ color: vsGlobal > 0 ? 'var(--color-success)' : 'var(--color-danger)', fontSize: '1.5rem' }}>
              {Math.abs(vsGlobal)}%
            </div>
          </div>
          <div className="stat-change" style={{ color: 'var(--color-text-muted)' }}>
            Global avg: {(GLOBAL_AVERAGE_ANNUAL / 1000).toFixed(1)} t
          </div>
        </div>

        <div className="stat-card" style={{ '--accent': 'var(--color-warning)' }}>
          <div className="stat-label">vs. Paris Target</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {vsParis > 0
              ? <TrendingDown size={20} style={{ color: 'var(--color-success)' }} />
              : <TrendingUp size={20} style={{ color: 'var(--color-danger)' }} />}
            <div className="stat-value" style={{ color: vsParis > 0 ? 'var(--color-success)' : 'var(--color-danger)', fontSize: '1.5rem' }}>
              {Math.abs(vsParis)}%
            </div>
          </div>
          <div className="stat-change" style={{ color: 'var(--color-text-muted)' }}>
            Target: {(PARIS_TARGET_ANNUAL / 1000).toFixed(1)} t by 2030
          </div>
        </div>

        <div className="stat-card" style={{ '--accent': 'var(--color-info)' }}>
          <div className="stat-label">Equivalent Car Km</div>
          <div className="stat-value" style={{ fontSize: '1.5rem' }}>
            {(equivalents.carKm / 1000).toFixed(1)}k
          </div>
          <div className="stat-change" style={{ color: 'var(--color-text-muted)' }}>km driven by petrol car</div>
        </div>

        <div className="stat-card" style={{ '--accent': 'var(--color-success)' }}>
          <div className="stat-label">Logged Activities</div>
          <div className="stat-value" style={{ fontSize: '1.5rem' }}>
            {state.activityLog.length}
          </div>
          <div className="stat-change" style={{ color: 'var(--color-text-muted)' }}>entries recorded</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Emissions by Category</span>
            <ChevronRight size={16} style={{ color: 'var(--color-text-muted)' }} />
          </div>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-muted" style={{ textAlign: 'center', padding: '2rem' }}>No data yet</p>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
            {pieData.map((d) => (
              <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem' }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
                {d.name}
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Annual Footprint Trend</span>
            <ChevronRight size={16} style={{ color: 'var(--color-text-muted)' }} />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={historyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }} />
              <YAxis tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone" dataKey="total" name="CO₂e"
                stroke="var(--color-primary)" strokeWidth={2.5}
                dot={{ fill: 'var(--color-primary)', r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Benchmarks */}
      <div className="card mt-2">
        <div className="card-header">
          <span className="card-title">How You Compare</span>
          <Globe size={16} style={{ color: 'var(--color-text-muted)' }} />
        </div>
        <ComparisonBar label="Your Footprint"    value={totalAnnualKg}         max={MAX_CHART} color={footprintLevel.color}       />
        <ComparisonBar label="Global Average"    value={GLOBAL_AVERAGE_ANNUAL} max={MAX_CHART} color="var(--color-warning)"        />
        <ComparisonBar label="India Average"     value={INDIA_AVERAGE_ANNUAL}  max={MAX_CHART} color="var(--color-info)"           />
        <ComparisonBar label="Paris 2030 Target" value={PARIS_TARGET_ANNUAL}   max={MAX_CHART} color="var(--color-success)"        />
      </div>

      {/* Category breakdown */}
      <div className="card mt-2">
        <div className="card-header">
          <span className="card-title">Category Breakdown</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {CATEGORIES.map((cat) => {
            const CatIcon = CAT_ICON_MAP[cat.id] || Activity;
            const val = emissions?.[cat.id] ?? 0;
            const pct = totalAnnualKg > 0 ? (val / totalAnnualKg) * 100 : 0;
            return (
              <div key={cat.id}>
                <div className="flex justify-between items-center mb-1">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                    <CatIcon size={14} style={{ color: cat.color }} />
                    <span style={{ color: cat.color, fontWeight: 500 }}>{cat.label}</span>
                  </div>
                  <div style={{ fontSize: '0.85rem' }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>{val.toFixed(0)}</span>
                    <span className="text-muted"> kg ({pct.toFixed(0)}%)</span>
                  </div>
                </div>
                <div className="progress-bar-container">
                  <div className="progress-bar-fill" style={{ width: `${pct}%`, background: cat.color }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
