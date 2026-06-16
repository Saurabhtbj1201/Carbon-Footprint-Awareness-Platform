/**
 * Unit tests for the tips engine — conditions, filtering, and data integrity.
 */
import { describe, it, expect } from 'vitest';
import { TIPS_DATABASE, ACHIEVEMENTS } from '../data/tips.js';

const FULL_PROFILE = {
  transport: { vehicleType: 'car_petrol', dailyKm: 20, weeklyDays: 5 },
  energy:    { monthlyElectricityKwh: 200, lpgCylindersPerMonth: 1 },
  diet:      { type: 'omnivore' },
  shopping:  { monthlyClothingSpend: 2000, monthlyElectronicsSpend: 1000, monthlyGeneralSpend: 3000 },
  flights:   { shortHaulFlights: 2, longHaulFlights: 1 },
};

const ZERO_PROFILE = {
  transport: { vehicleType: 'walking', dailyKm: 0, weeklyDays: 0 },
  energy:    { monthlyElectricityKwh: 0, lpgCylindersPerMonth: 0 },
  diet:      { type: 'vegan' },
  shopping:  { monthlyClothingSpend: 0, monthlyElectronicsSpend: 0, monthlyGeneralSpend: 0 },
  flights:   { shortHaulFlights: 0, longHaulFlights: 0 },
};

/* ── Data integrity ─────────────────────────────────────────────── */
describe('TIPS_DATABASE — data integrity', () => {
  it('all tips have required fields', () => {
    TIPS_DATABASE.forEach((tip) => {
      expect(tip).toHaveProperty('id');
      expect(tip).toHaveProperty('category');
      expect(tip).toHaveProperty('title');
      expect(tip).toHaveProperty('description');
      expect(tip).toHaveProperty('saving_kg');
      expect(tip).toHaveProperty('difficulty');
      expect(tip).toHaveProperty('impact');
      expect(tip).toHaveProperty('condition');
    });
  });

  it('all tip IDs are unique', () => {
    const ids = TIPS_DATABASE.map((t) => t.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it('all difficulties are valid', () => {
    const validDiffs = ['easy', 'medium', 'hard'];
    TIPS_DATABASE.forEach((tip) => {
      expect(validDiffs).toContain(tip.difficulty);
    });
  });

  it('all impacts are valid', () => {
    const validImpacts = ['low', 'medium', 'high'];
    TIPS_DATABASE.forEach((tip) => {
      expect(validImpacts).toContain(tip.impact);
    });
  });

  it('all saving_kg values are positive numbers', () => {
    TIPS_DATABASE.forEach((tip) => {
      expect(typeof tip.saving_kg).toBe('number');
      expect(tip.saving_kg).toBeGreaterThan(0);
    });
  });

  it('all condition functions are callable', () => {
    TIPS_DATABASE.forEach((tip) => {
      expect(typeof tip.condition).toBe('function');
    });
  });
});

/* ── Tip conditions — full profile ──────────────────────────────── */
describe('TIPS_DATABASE — conditions with petrol car profile', () => {
  it('tip_001 triggers for petrol car with dailyKm > 10', () => {
    const tip = TIPS_DATABASE.find((t) => t.id === 'tip_001');
    expect(tip.condition(FULL_PROFILE)).toBe(true);
  });

  it('tip_001 does NOT trigger for EV', () => {
    const tip = TIPS_DATABASE.find((t) => t.id === 'tip_001');
    const evProfile = { ...FULL_PROFILE, transport: { vehicleType: 'car_electric', dailyKm: 20, weeklyDays: 5 } };
    expect(tip.condition(evProfile)).toBe(false);
  });

  it('tip_002 triggers for diesel car', () => {
    const tip = TIPS_DATABASE.find((t) => t.id === 'tip_002');
    const dieselProfile = { ...FULL_PROFILE, transport: { ...FULL_PROFILE.transport, vehicleType: 'car_diesel' } };
    expect(tip.condition(dieselProfile)).toBe(true);
  });

  it('tip_007 triggers for high electricity usage', () => {
    const tip = TIPS_DATABASE.find((t) => t.id === 'tip_007');
    expect(tip.condition(FULL_PROFILE)).toBe(true);
  });

  it('tip_007 does NOT trigger for low electricity usage', () => {
    const tip = TIPS_DATABASE.find((t) => t.id === 'tip_007');
    const lowEnergy = { ...FULL_PROFILE, energy: { monthlyElectricityKwh: 50, lpgCylindersPerMonth: 0 } };
    expect(tip.condition(lowEnergy)).toBe(false);
  });

  it('tip_011 triggers for omnivore', () => {
    const tip = TIPS_DATABASE.find((t) => t.id === 'tip_011');
    expect(tip.condition(FULL_PROFILE)).toBe(true);
  });

  it('tip_011 does NOT trigger for vegan', () => {
    const tip = TIPS_DATABASE.find((t) => t.id === 'tip_011');
    expect(tip.condition(ZERO_PROFILE)).toBe(false);
  });
});

/* ── Flight tips bug regression ─────────────────────────────────── */
describe('TIPS_DATABASE — flight tips conditions', () => {
  it('tip_018 triggers when user has short-haul flights', () => {
    const tip = TIPS_DATABASE.find((t) => t.id === 'tip_018');
    expect(tip.condition(FULL_PROFILE)).toBe(true);
  });

  it('tip_018 triggers when user has long-haul flights only', () => {
    const tip = TIPS_DATABASE.find((t) => t.id === 'tip_018');
    const longOnly = { ...FULL_PROFILE, flights: { shortHaulFlights: 0, longHaulFlights: 2 } };
    expect(tip.condition(longOnly)).toBe(true);
  });

  it('tip_018 does NOT trigger when user has no flights', () => {
    const tip = TIPS_DATABASE.find((t) => t.id === 'tip_018');
    expect(tip.condition(ZERO_PROFILE)).toBe(false);
  });

  it('tip_019 triggers when user has short-haul flights', () => {
    const tip = TIPS_DATABASE.find((t) => t.id === 'tip_019');
    expect(tip.condition(FULL_PROFILE)).toBe(true);
  });

  it('tip_019 does NOT trigger when user has no short-haul flights', () => {
    const tip = TIPS_DATABASE.find((t) => t.id === 'tip_019');
    const noShort = { ...FULL_PROFILE, flights: { shortHaulFlights: 0, longHaulFlights: 2 } };
    expect(tip.condition(noShort)).toBe(false);
  });

  it('tip_020 triggers when user has any flights', () => {
    const tip = TIPS_DATABASE.find((t) => t.id === 'tip_020');
    expect(tip.condition(FULL_PROFILE)).toBe(true);
  });

  it('tip_020 does NOT trigger when user has no flights', () => {
    const tip = TIPS_DATABASE.find((t) => t.id === 'tip_020');
    expect(tip.condition(ZERO_PROFILE)).toBe(false);
  });

  it('all 3 flight tips show for a user with flights', () => {
    const flightTips = TIPS_DATABASE.filter((t) => t.category === 'flights');
    const applicableTips = flightTips.filter((t) => {
      try { return t.condition(FULL_PROFILE); } catch { return false; }
    });
    expect(applicableTips.length).toBe(3);
  });
});

/* ── Condition robustness ────────────────────────────────────────── */
describe('TIPS_DATABASE — condition robustness', () => {
  it('no tip condition throws on empty profile', () => {
    TIPS_DATABASE.forEach((tip) => {
      expect(() => tip.condition({})).not.toThrow();
    });
  });

  it('no tip condition throws on undefined profile sections', () => {
    const partial = { transport: { vehicleType: 'car_petrol', dailyKm: 10, weeklyDays: 5 } };
    TIPS_DATABASE.forEach((tip) => {
      expect(() => tip.condition(partial)).not.toThrow();
    });
  });

  it('universal tips (condition: true) always trigger', () => {
    const universalTips = ['tip_005', 'tip_006', 'tip_009', 'tip_013', 'tip_014', 'tip_016', 'tip_017'];
    universalTips.forEach((id) => {
      const tip = TIPS_DATABASE.find((t) => t.id === id);
      if (tip) {
        expect(tip.condition({})).toBe(true);
      }
    });
  });
});

/* ── ACHIEVEMENTS — data integrity ──────────────────────────────── */
describe('ACHIEVEMENTS — data integrity', () => {
  it('all achievements have required fields', () => {
    ACHIEVEMENTS.forEach((a) => {
      expect(a).toHaveProperty('id');
      expect(a).toHaveProperty('label');
      expect(a).toHaveProperty('description');
    });
  });

  it('all achievement IDs are unique', () => {
    const ids = ACHIEVEMENTS.map((a) => a.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it('has the expected 5 achievements', () => {
    const expectedIds = ['first_calc', 'below_global', 'below_paris', 'week_tracker', 'tips_applied'];
    expectedIds.forEach((id) => {
      expect(ACHIEVEMENTS.some((a) => a.id === id)).toBe(true);
    });
  });
});
