import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Globe, BarChart2, Target, Leaf, Trophy,
  TreePine, Car, Smartphone, PlaneTakeoff,
  TrendingDown, Calculator,
} from 'lucide-react';
import { useCarbonCalculator } from '../../hooks/useCarbonCalculator.js';
import {
  GLOBAL_AVERAGE_ANNUAL,
  PARIS_TARGET_ANNUAL,
  INDIA_AVERAGE_ANNUAL,
} from '../../data/emissionFactors.js';
import { ACHIEVEMENTS } from '../../data/tips.js';
import { getEquivalents } from '../../utils/calculations.js';

function InsightCard({ icon: Icon, title, children, accent = 'var(--color-primary)' }) {
  return (
    <div className="card" style={{ borderLeft: `3px solid ${accent}` }}>
      <div className="card-header">
        <span className="card-title">{title}</span>
        <Icon size={18} style={{ color: accent }} strokeWidth={1.5} />
      </div>
      <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', lineHeight: 1.7 }}>
        {children}
      </div>
    </div>
  );
}

function GoalSetter({ current, goal, onSetGoal }) {
  const [input, setInput] = useState(goal?.targetKgPerYear ? (goal.targetKgPerYear / 1000).toString() : '');
  const [editing, setEditing] = useState(!goal?.targetKgPerYear);

  const handleSave = () => {
    const val = parseFloat(input) * 1000;
    if (!isNaN(val) && val > 0) { onSetGoal(val); setEditing(false); }
  };

  if (!goal?.targetKgPerYear || editing) {
    return (
      <div>
        <p className="text-muted mb-2" style={{ fontSize: '0.875rem' }}>
          Set an annual carbon budget for yourself (in tonnes CO₂e):
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <input type="number" className="form-input" style={{ maxWidth: 140 }}
            placeholder="e.g. 2.5" min={0.1} max={20} step={0.1} value={input}
            onChange={(e) => setInput(e.target.value)} aria-label="Target carbon footprint in tonnes" />
          <span className="text-muted">t CO₂e / year</span>
          <button className="btn btn-primary btn-sm" onClick={handleSave}>
            <Target size={14} /> Set Goal
          </button>
        </div>
        <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {[
            { label: 'Paris 2030',  value: PARIS_TARGET_ANNUAL / 1000 },
            { label: 'India Avg',   value: INDIA_AVERAGE_ANNUAL / 1000 },
            { label: 'Half Mine',   value: current > 0 ? (current / 2000).toFixed(1) : 2.0 },
          ].map((preset) => (
            <button key={preset.label} className="btn btn-secondary btn-sm"
              onClick={() => setInput(String(preset.value))}>
              {preset.label} ({preset.value} t)
            </button>
          ))}
        </div>
      </div>
    );
  }

  const targetKg = goal.targetKgPerYear;
  const reduction = current > targetKg ? ((current - targetKg) / current) * 100 : 0;
  const achieved = current <= targetKg;

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700 }}>
            {(targetKg / 1000).toFixed(1)} t
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 400, marginLeft: '0.35rem' }}>target</span>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
            Set on {goal.setAt ? new Date(goal.setAt).toLocaleDateString('en-IN') : '—'}
          </div>
        </div>
        {achieved
          ? <span style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--color-success)', padding: '0.3rem 0.75rem', borderRadius: '99px', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Target size={13} /> Goal Achieved!
            </span>
          : <span style={{ fontSize: '0.85rem', color: 'var(--color-warning)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <TrendingDown size={14} /> Need -{reduction.toFixed(0)}% reduction
            </span>
        }
      </div>

      <div className="progress-bar-container" style={{ height: 10 }}>
        <div className="progress-bar-fill" style={{
          width: `${Math.min(100, (targetKg / Math.max(current, targetKg)) * 100)}%`,
          background: achieved ? 'var(--color-success)' : 'var(--color-primary)',
        }} />
      </div>
      <div className="flex justify-between mt-1" style={{ fontSize: '0.75rem', color: 'var(--color-text-faint)' }}>
        <span>0</span>
        <span>Current: {(current / 1000).toFixed(1)} t</span>
        <span>Target: {(targetKg / 1000).toFixed(1)} t</span>
      </div>

      <button className="btn btn-secondary btn-sm mt-2" onClick={() => setEditing(true)}>
        Edit goal
      </button>
    </div>
  );
}

export default function Insights() {
  const { state, totalAnnualKg, footprintLevel, vsGlobal, actions, personalizedTips } = useCarbonCalculator();

  if (!state.hasCalculated) {
    return (
      <div className="animate-fade-up">
        <div className="page-header">
          <h1 className="page-title">Insights</h1>
          <p className="page-subtitle">Personalised analysis of your carbon footprint</p>
        </div>
        <div className="empty-state card">
          <BarChart2 size={52} strokeWidth={1} style={{ color: 'var(--color-text-faint)', margin: '0 auto 1rem', display: 'block' }} />
          <div className="empty-state-title">No data yet</div>
          <div className="empty-state-desc">Complete the carbon calculator to see personalised insights.</div>
          <Link to="/calculator" className="btn btn-primary">
            <Calculator size={15} /> Go to Calculator
          </Link>
        </div>
      </div>
    );
  }

  const earnedAchievements = ACHIEVEMENTS.filter((a) => {
    if (a.id === 'first_calc')   return state.hasCalculated;
    if (a.id === 'below_global') return totalAnnualKg < GLOBAL_AVERAGE_ANNUAL;
    if (a.id === 'below_paris')  return totalAnnualKg < PARIS_TARGET_ANNUAL;
    if (a.id === 'week_tracker') return state.activityLog.length >= 7;
    if (a.id === 'tips_applied') return state.appliedTips.length >= 5;
    return false;
  });

  const appliedSavings = personalizedTips
    .filter((t) => state.appliedTips.includes(t.id))
    .reduce((sum, t) => sum + t.saving_kg, 0);

  const eq = getEquivalents(totalAnnualKg);

  const ACHIEVEMENT_ICONS = {
    first_calc:   Leaf,
    below_global: Globe,
    below_paris:  Target,
    week_tracker: BarChart2,
    tips_applied: Trophy,
  };

  return (
    <div className="animate-fade-up">
      <div className="page-header">
        <h1 className="page-title">Insights</h1>
        <p className="page-subtitle">Personalised analysis of your carbon footprint</p>
      </div>

      {/* Summary */}
      <InsightCard icon={Globe} title="Your Carbon Story" accent={footprintLevel.color}>
        <p>
          Your annual footprint of{' '}
          <strong style={{ color: footprintLevel.color }}>{(totalAnnualKg / 1000).toFixed(2)} tonnes CO₂e</strong> places you{' '}
          {vsGlobal > 0
            ? <><strong style={{ color: 'var(--color-success)' }}>{vsGlobal}% below</strong> the global average</>
            : <><strong style={{ color: 'var(--color-danger)' }}>{Math.abs(vsGlobal)}% above</strong> the global average</>
          }.{' '}
          {totalAnnualKg < PARIS_TARGET_ANNUAL
            ? 'You are already meeting the 2030 Paris Climate Agreement target of 2.5 t per person. Excellent work!'
            : `To meet the 2030 Paris target, you need to cut ${((totalAnnualKg - PARIS_TARGET_ANNUAL) / 1000).toFixed(2)} more tonnes from your annual footprint.`}
        </p>
      </InsightCard>

      {/* Equivalents */}
      <InsightCard icon={BarChart2} title="What Your Footprint Equals" accent="var(--color-info)">
        <div className="grid-2" style={{ marginTop: '0.5rem' }}>
          {[
            { Icon: TreePine,    label: 'Trees needed to offset',  value: `${eq.treesNeeded} trees/year`       },
            { Icon: Car,         label: 'Petrol car km driven',    value: `${(eq.carKm / 1000).toFixed(0)}k km` },
            { Icon: PlaneTakeoff,label: 'Economy flight hours',    value: `${eq.flightHours} hrs in the air`   },
            { Icon: Smartphone,  label: 'New smartphones made',    value: `${eq.smartphones} devices`           },
          ].map((item) => (
            <div key={item.label} style={{
              background: 'var(--color-bg)', border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)', padding: '0.9rem',
            }}>
              <item.Icon size={24} strokeWidth={1.5} style={{ color: 'var(--color-primary-light)', marginBottom: '0.5rem' }} />
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', color: 'var(--color-text)' }}>{item.value}</div>
              <div style={{ fontSize: '0.75rem' }}>{item.label}</div>
            </div>
          ))}
        </div>
      </InsightCard>

      {/* Goal setter */}
      <InsightCard icon={Target} title="Set Your Carbon Goal" accent="var(--color-success)">
        <GoalSetter current={totalAnnualKg} goal={state.goals} onSetGoal={actions.setGoal} />
      </InsightCard>

      {/* Tip savings */}
      {appliedSavings > 0 && (
        <InsightCard icon={Leaf} title="Tips Applied" accent="var(--color-success)">
          <p>
            By applying <strong>{state.appliedTips.length}</strong> eco tips, you are potentially saving{' '}
            <strong style={{ color: 'var(--color-success)' }}>{appliedSavings.toFixed(0)} kg CO₂e/year</strong>{' '}
            — that is <strong>{((appliedSavings / totalAnnualKg) * 100).toFixed(0)}%</strong> of your current footprint!
          </p>
        </InsightCard>
      )}

      {/* Achievements */}
      <InsightCard icon={Trophy} title="Achievements" accent="var(--color-warning)">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.5rem' }}>
          {ACHIEVEMENTS.map((a) => {
            const earned = earnedAchievements.some((e) => e.id === a.id);
            const IconComp = ACHIEVEMENT_ICONS[a.id] || Trophy;
            return (
              <div key={a.id} style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem',
                padding: '0.9rem 1.25rem',
                background: earned ? 'rgba(245,158,11,0.1)' : 'var(--color-bg)',
                border: `1px solid ${earned ? 'rgba(245,158,11,0.4)' : 'var(--color-border)'}`,
                borderRadius: 'var(--radius-md)', opacity: earned ? 1 : 0.45,
                minWidth: 110, textAlign: 'center',
              }}>
                <IconComp
                  size={28} strokeWidth={1.5}
                  style={{ color: earned ? 'var(--color-warning)' : 'var(--color-text-faint)' }}
                />
                <span style={{ fontWeight: 600, fontSize: '0.8rem', color: earned ? 'var(--color-warning)' : 'var(--color-text-muted)' }}>{a.label}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--color-text-faint)' }}>{a.description}</span>
              </div>
            );
          })}
        </div>
      </InsightCard>

      {/* Category analysis */}
      <InsightCard icon={BarChart2} title="Category Analysis" accent="var(--color-primary)">
        <p>
          {(state.emissions?.transport ?? 0) > (state.emissions?.diet ?? 0)
            ? 'Transport is your biggest emissions source. Switching to public transport or carpooling could significantly reduce your footprint.'
            : 'Diet is your biggest emissions source. Reducing meat consumption, especially beef and lamb, offers the highest return.'}
        </p>
        <p style={{ marginTop: '0.75rem' }}>
          {totalAnnualKg > GLOBAL_AVERAGE_ANNUAL
            ? `You are ${((totalAnnualKg - GLOBAL_AVERAGE_ANNUAL) / 1000).toFixed(1)} t above the global average. Focus on your top 2 categories for maximum impact.`
            : 'Great work — you are already below the global average! Explore our eco tips to find further reductions.'}
        </p>
      </InsightCard>
    </div>
  );
}
