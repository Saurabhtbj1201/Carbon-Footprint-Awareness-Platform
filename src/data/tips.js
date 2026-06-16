/**
 * Curated tips database — contextual, actionable CO₂ reduction strategies.
 * Each tip includes: category, trigger conditions, estimated annual CO₂ saving (kg),
 * difficulty (easy/medium/hard), and impact level.
 */

export const TIPS_DATABASE = [
  // ── Transport ──────────────────────────────────────────────────────────────
  {
    id: 'tip_001',
    category: 'transport',
    title: 'Switch to public transport for your daily commute',
    description:
      'Replacing a 20 km daily petrol-car commute with the bus saves roughly 600 kg CO₂ per year.',
    saving_kg: 600,
    difficulty: 'medium',
    impact: 'high',
    condition: (profile) =>
      profile.transport?.vehicleType === 'car_petrol' &&
      (profile.transport?.dailyKm || 0) > 10,
  },
  {
    id: 'tip_002',
    category: 'transport',
    title: 'Consider an EV or hybrid for your next vehicle',
    description:
      `Electric vehicles produce ~72% less CO₂ than petrol cars over their lifetime, even on India's current grid.`,
    saving_kg: 1200,
    difficulty: 'hard',
    impact: 'high',
    condition: (profile) =>
      ['car_petrol', 'car_diesel'].includes(profile.transport?.vehicleType),
  },
  {
    id: 'tip_003',
    category: 'transport',
    title: 'Carpool to split emissions per person',
    description:
      'Sharing a ride with one other person halves your per-passenger footprint immediately.',
    saving_kg: 400,
    difficulty: 'easy',
    impact: 'high',
    condition: (profile) =>
      profile.transport?.vehicleType?.startsWith('car') &&
      (profile.transport?.dailyKm || 0) > 5,
  },
  {
    id: 'tip_004',
    category: 'transport',
    title: 'Work from home 2 days a week',
    description:
      'Remote work two days a week cuts your commute footprint by 40%, about 240 kg CO₂/year for a 15 km commute.',
    saving_kg: 240,
    difficulty: 'easy',
    impact: 'medium',
    condition: (profile) => (profile.transport?.dailyKm || 0) > 5,
  },
  {
    id: 'tip_005',
    category: 'transport',
    title: 'Cycle for short trips (< 5 km)',
    description:
      'Replacing car trips under 5 km with cycling saves fuel and keeps you fit — zero emissions.',
    saving_kg: 150,
    difficulty: 'medium',
    impact: 'medium',
    condition: () => true,
  },

  // ── Energy ─────────────────────────────────────────────────────────────────
  {
    id: 'tip_006',
    category: 'energy',
    title: 'Switch to LED lighting throughout your home',
    description:
      'LEDs use 75% less energy than incandescent bulbs. Replacing 10 bulbs saves ~60 kg CO₂/year.',
    saving_kg: 60,
    difficulty: 'easy',
    impact: 'medium',
    condition: () => true,
  },
  {
    id: 'tip_007',
    category: 'energy',
    title: 'Install a 1 kW solar rooftop panel',
    description:
      `A 1 kW solar panel in India generates ~1,400 kWh/year, offsetting 1,148 kg CO₂ at India's grid intensity.`,
    saving_kg: 1148,
    difficulty: 'hard',
    impact: 'high',
    condition: (profile) => (profile.energy?.monthlyElectricityKwh || 0) > 150,
  },
  {
    id: 'tip_008',
    category: 'energy',
    title: 'Set AC to 24°C — the BEE-recommended temperature',
    description:
      'Raising AC temperature from 18°C to 24°C reduces energy use by ~24%, saving ~120 kg CO₂/year.',
    saving_kg: 120,
    difficulty: 'easy',
    impact: 'medium',
    condition: (profile) => (profile.energy?.monthlyElectricityKwh || 0) > 100,
  },
  {
    id: 'tip_009',
    category: 'energy',
    title: 'Replace old appliances with 5-star BEE-rated ones',
    description:
      'A 5-star refrigerator uses 40% less electricity than a 1-star model, saving ~80 kg CO₂/year.',
    saving_kg: 80,
    difficulty: 'hard',
    impact: 'medium',
    condition: () => true,
  },
  {
    id: 'tip_010',
    category: 'energy',
    title: 'Switch to an induction cooktop from LPG',
    description:
      'Induction is 5-10x more efficient; if powered by renewables it can cut kitchen emissions by ~70%.',
    saving_kg: 200,
    difficulty: 'medium',
    impact: 'medium',
    condition: (profile) => (profile.energy?.lpgCylindersPerMonth || 0) > 0,
  },

  // ── Diet ───────────────────────────────────────────────────────────────────
  {
    id: 'tip_011',
    category: 'diet',
    title: 'Try Meatless Mondays',
    description:
      'One meat-free day per week saves ~390 kg CO₂/year for an omnivore — equivalent to not driving for 6 weeks.',
    saving_kg: 390,
    difficulty: 'easy',
    impact: 'high',
    condition: (profile) =>
      ['omnivore', 'high_meat', 'flexitarian'].includes(profile.diet?.type),
  },
  {
    id: 'tip_012',
    category: 'diet',
    title: 'Reduce beef & lamb consumption',
    description:
      'Beef produces 20× more CO₂ than tofu per gram of protein. Swapping 2 beef meals/week saves ~600 kg CO₂/year.',
    saving_kg: 600,
    difficulty: 'medium',
    impact: 'high',
    condition: (profile) =>
      ['omnivore', 'high_meat'].includes(profile.diet?.type),
  },
  {
    id: 'tip_013',
    category: 'diet',
    title: 'Buy local and seasonal produce',
    description:
      'Imported and out-of-season food has large transport & storage footprints. Seasonal local food cuts food miles by 90%.',
    saving_kg: 150,
    difficulty: 'easy',
    impact: 'medium',
    condition: () => true,
  },
  {
    id: 'tip_014',
    category: 'diet',
    title: 'Reduce food waste by 25%',
    description:
      'One-third of all food is wasted globally. Wasted food produces ~3.3 billion tonnes of CO₂/year; saving 25% in your household saves ~60 kg CO₂/year.',
    saving_kg: 60,
    difficulty: 'easy',
    impact: 'medium',
    condition: () => true,
  },

  // ── Shopping ───────────────────────────────────────────────────────────────
  {
    id: 'tip_015',
    category: 'shopping',
    title: 'Buy second-hand clothing',
    description:
      `The fashion industry emits 10% of global CO₂. Buying second-hand saves ~90% of a garment's footprint (avg 23 kg CO₂ per item).`,
    saving_kg: 230,
    difficulty: 'easy',
    impact: 'medium',
    condition: (profile) =>
      (profile.shopping?.monthlyClothingSpend || 0) > 1000,
  },
  {
    id: 'tip_016',
    category: 'shopping',
    title: 'Repair electronics instead of replacing',
    description:
      'Manufacturing a smartphone emits ~70 kg CO₂. Extending its life by 2 years halves that footprint.',
    saving_kg: 120,
    difficulty: 'easy',
    impact: 'medium',
    condition: () => true,
  },
  {
    id: 'tip_017',
    category: 'shopping',
    title: 'Choose products with minimal packaging',
    description:
      `Packaging accounts for 5% of a product's lifetime emissions. Buying bulk or refill formats reduces plastic and CO₂.`,
    saving_kg: 40,
    difficulty: 'easy',
    impact: 'low',
    condition: () => true,
  },

  // ── Flights ────────────────────────────────────────────────────────────────
  {
    id: 'tip_018',
    category: 'flights',
    title: 'Choose economy class over business class',
    description:
      'Business class has 3× the footprint of economy per passenger due to larger seat footprint.',
    saving_kg: 800,
    difficulty: 'medium',
    impact: 'high',
    condition: (profile) =>
      (profile.flights?.shortHaulFlights || 0) > 0 ||
      (profile.flights?.longHaulFlights || 0) > 0,
  },
  {
    id: 'tip_019',
    category: 'flights',
    title: 'Replace one short-haul flight with train travel',
    description:
      'A 500 km flight emits ~127 kg CO₂. The same trip by train emits ~20 kg CO₂ — a 85% reduction.',
    saving_kg: 107,
    difficulty: 'medium',
    impact: 'high',
    condition: (profile) => (profile.flights?.shortHaulFlights || 0) > 0,
  },
  {
    id: 'tip_020',
    category: 'flights',
    title: 'Offset unavoidable flights through certified projects',
    description:
      'Support Gold Standard or VCS projects. Offsetting 1 tonne of CO₂ typically costs ₹800–2000.',
    saving_kg: 300,
    difficulty: 'easy',
    impact: 'medium',
    condition: (profile) =>
      (profile.flights?.shortHaulFlights || 0) > 0 ||
      (profile.flights?.longHaulFlights || 0) > 0,
  },
];

export const ACHIEVEMENTS = [
  { id: 'first_calc',   label: 'First Step',         description: 'Completed your first carbon calculation',  threshold: 1    },
  { id: 'below_global', label: 'Below Average',       description: 'Your footprint is below the global average', threshold: null },
  { id: 'below_paris',  label: 'Paris Ready',         description: 'Your footprint meets the 2030 Paris target!', threshold: null },
  { id: 'week_tracker', label: 'Consistent Tracker',  description: 'Logged activities for 7 days',             threshold: 7    },
  { id: 'tips_applied', label: 'Eco Warrior',         description: 'Applied 5 eco tips',                       threshold: 5    },
];
