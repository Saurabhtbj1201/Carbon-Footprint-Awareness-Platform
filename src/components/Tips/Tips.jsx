import { useState } from 'react';
import {
  Car, Zap, Salad, ShoppingBag, Plane,
  CheckCircle2, Circle, SlidersHorizontal,
  ChevronUp, Leaf,
} from 'lucide-react';
import { useCarbonCalculator } from '../../hooks/useCarbonCalculator.js';
import { CATEGORIES } from '../../data/emissionFactors.js';

const CAT_ICON_MAP = {
  transport: Car,
  energy:    Zap,
  diet:      Salad,
  shopping:  ShoppingBag,
  flights:   Plane,
};

const DIFFICULTY_ORDER = { easy: 0, medium: 1, hard: 2 };

/* ── Difficulty dot ─────────────────────────────────────────────── */
function DiffDot({ diff }) {
  const colors = { easy: 'var(--color-success)', medium: 'var(--color-warning)', hard: 'var(--color-danger)' };
  return (
    <span style={{
      display: 'inline-block', width: 8, height: 8, borderRadius: '50%',
      background: colors[diff] ?? 'var(--color-text-muted)',
      flexShrink: 0,
    }} />
  );
}

export default function Tips() {
  const { personalizedTips, state, actions } = useCarbonCalculator();
  const [filterCat, setFilterCat]   = useState('all');
  const [filterDiff, setFilterDiff] = useState('all');
  const [sortBy, setSortBy]         = useState('saving');

  let filtered = personalizedTips.filter((tip) => {
    const catOk  = filterCat  === 'all' || tip.category   === filterCat;
    const diffOk = filterDiff === 'all' || tip.difficulty === filterDiff;
    return catOk && diffOk;
  });

  if (sortBy === 'difficulty') {
    filtered = [...filtered].sort((a, b) => DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty]);
  } else {
    filtered = [...filtered].sort((a, b) => b.saving_kg - a.saving_kg);
  }

  const appliedCount       = state.appliedTips.length;
  const totalPotentialSaving = personalizedTips
    .filter((t) => state.appliedTips.includes(t.id))
    .reduce((s, t) => s + t.saving_kg, 0);

  return (
    <div className="animate-fade-up">
      <div className="page-header">
        <h1 className="page-title">Eco Tips</h1>
        <p className="page-subtitle">Personalised actions ranked by CO₂ savings</p>
      </div>

      {/* Progress summary */}
      <div className="hero-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-primary-light)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.25rem' }}>
              Tips Applied
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 800 }}>
              {appliedCount}
              <span style={{ fontSize: '1rem', fontWeight: 400, color: 'var(--color-text-muted)', marginLeft: '0.35rem' }}>
                / {personalizedTips.length}
              </span>
            </div>
          </div>
          {totalPotentialSaving > 0 && (
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-success)', fontWeight: 600, marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem', justifyContent: 'flex-end' }}>
                <Leaf size={13} /> Potential Annual Savings
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-success)' }}>
                {totalPotentialSaving.toFixed(0)} kg
                <span style={{ fontSize: '0.9rem', fontWeight: 400, color: 'var(--color-text-muted)', marginLeft: '0.35rem' }}>CO₂e</span>
              </div>
            </div>
          )}
        </div>
        {appliedCount > 0 && (
          <div className="progress-bar-container" style={{ marginTop: '1rem' }}>
            <div className="progress-bar-fill" style={{
              width: `${(appliedCount / personalizedTips.length) * 100}%`,
              background: 'var(--color-success)',
            }} />
          </div>
        )}
      </div>

      {/* Filters & Sort */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
        {/* Category filter */}
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.4rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <SlidersHorizontal size={12} /> Category
          </div>
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            <button className={`btn btn-sm ${filterCat === 'all' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterCat('all')} aria-pressed={filterCat === 'all'}>All</button>
            {CATEGORIES.map((c) => {
              const IconComp = CAT_ICON_MAP[c.id];
              return (
                <button key={c.id}
                  className={`btn btn-sm ${filterCat === c.id ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setFilterCat(c.id)} aria-pressed={filterCat === c.id}>
                  <IconComp size={13} /> {c.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Difficulty filter */}
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.4rem', fontWeight: 500 }}>
            Difficulty
          </div>
          <div style={{ display: 'flex', gap: '0.35rem' }}>
            {['all', 'easy', 'medium', 'hard'].map((d) => (
              <button key={d}
                className={`btn btn-sm ${filterDiff === d ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFilterDiff(d)} aria-pressed={filterDiff === d}>
                {d !== 'all' && <DiffDot diff={d} />}
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Sort */}
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.4rem', fontWeight: 500 }}>
            Sort by
          </div>
          <select className="form-select" style={{ width: 'auto' }} value={sortBy}
            onChange={(e) => setSortBy(e.target.value)} aria-label="Sort tips by">
            <option value="saving">Highest CO₂ saving</option>
            <option value="difficulty">Easiest first</option>
          </select>
        </div>
      </div>

      {/* Tips list */}
      {filtered.length === 0 ? (
        <div className="card empty-state">
          <Leaf size={48} strokeWidth={1} style={{ color: 'var(--color-text-faint)', margin: '0 auto 1rem', display: 'block' }} />
          <div className="empty-state-title">No tips match your filters</div>
          <div className="empty-state-desc">Try clearing some filters to see more tips.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {filtered.map((tip) => {
            const isApplied = state.appliedTips.includes(tip.id);
            const catInfo   = CATEGORIES.find((c) => c.id === tip.category);
            const CatIcon   = CAT_ICON_MAP[tip.category] ?? Leaf;
            return (
              <div key={tip.id} className={`tip-card ${isApplied ? 'applied' : ''}`}
                role="article" aria-label={tip.title}>
                <div className="tip-card-header">
                  <div style={{ flex: 1 }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '0.4rem',
                      marginBottom: '0.35rem', fontSize: '0.75rem',
                      color: catInfo?.color || 'var(--color-text-muted)',
                    }}>
                      <CatIcon size={12} strokeWidth={2} />
                      <span style={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {catInfo?.label || tip.category}
                      </span>
                    </div>
                    <div className="tip-title">{tip.title}</div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div className="tip-saving" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <ChevronUp size={14} strokeWidth={3} />
                      -{tip.saving_kg} kg
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>CO₂/year</div>
                  </div>
                </div>

                <p className="tip-description">{tip.description}</p>

                <div className="tip-footer">
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className={`badge badge-${tip.difficulty}`} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <DiffDot diff={tip.difficulty} /> {tip.difficulty}
                    </span>
                    <span className={`badge badge-${tip.impact === 'high' ? 'high' : tip.impact === 'medium' ? 'medium-impact' : 'low'}`}>
                      {tip.impact} impact
                    </span>
                  </div>

                  <button
                    className={`btn btn-sm ${isApplied ? 'btn-success' : 'btn-secondary'}`}
                    onClick={() => isApplied ? actions.unapplyTip(tip.id) : actions.applyTip(tip.id)}
                    aria-pressed={isApplied}
                    aria-label={isApplied ? `Mark "${tip.title}" as not applied` : `Mark "${tip.title}" as applied`}
                  >
                    {isApplied
                      ? <><CheckCircle2 size={14} /> Applied</>
                      : <><Circle size={14} /> Apply</>}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
