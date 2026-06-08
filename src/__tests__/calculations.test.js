/**
 * Unit tests for CO₂ calculation utilities.
 * Tests cover all pure functions in src/utils/calculations.js
 */
import { describe, it, expect } from 'vitest';
import {
  calcTransportEmissions,
  calcEnergyEmissions,
  calcDietEmissions,
  calcShoppingEmissions,
  calcFlightEmissions,
  calcTotalEmissions,
  getFootprintLevel,
  getEquivalents,
  calcReduction,
} from '../utils/calculations.js';

/* ── calcTransportEmissions ─────────────────────────────────────── */
describe('calcTransportEmissions', () => {
  it('returns 0 for walking', () => {
    expect(calcTransportEmissions({ vehicleType: 'walking', dailyKm: 10, weeklyDays: 5 })).toBe(0);
  });

  it('returns 0 for bicycle', () => {
    expect(calcTransportEmissions({ vehicleType: 'bicycle', dailyKm: 20, weeklyDays: 7 })).toBe(0);
  });

  it('calculates petrol car emissions correctly', () => {
    // 0.192 kg/km × 20 km/day × 5 days × 52 weeks = 998.4 kg
    const result = calcTransportEmissions({ vehicleType: 'car_petrol', dailyKm: 20, weeklyDays: 5 });
    expect(result).toBeCloseTo(998.4, 1);
  });

  it('calculates electric car emissions (lower than petrol)', () => {
    const ev = calcTransportEmissions({ vehicleType: 'car_electric', dailyKm: 20, weeklyDays: 5 });
    const petrol = calcTransportEmissions({ vehicleType: 'car_petrol', dailyKm: 20, weeklyDays: 5 });
    expect(ev).toBeLessThan(petrol);
  });

  it('returns 0 when dailyKm is 0', () => {
    expect(calcTransportEmissions({ vehicleType: 'car_petrol', dailyKm: 0, weeklyDays: 5 })).toBe(0);
  });

  it('returns 0 when weeklyDays is 0', () => {
    expect(calcTransportEmissions({ vehicleType: 'car_petrol', dailyKm: 20, weeklyDays: 0 })).toBe(0);
  });

  it('uses defaults for missing parameters (defaults include dailyKm=0 → result is 0)', () => {
    // Default dailyKm = 0, so emission should be 0
    const result = calcTransportEmissions({});
    expect(result).toBe(0);
  });

  it('bus emits less than petrol car for same distance', () => {
    const bus = calcTransportEmissions({ vehicleType: 'bus', dailyKm: 20, weeklyDays: 5 });
    const car = calcTransportEmissions({ vehicleType: 'car_petrol', dailyKm: 20, weeklyDays: 5 });
    expect(bus).toBeLessThan(car);
  });
});

/* ── calcEnergyEmissions ────────────────────────────────────────── */
describe('calcEnergyEmissions', () => {
  it('returns 0 for no energy use', () => {
    expect(calcEnergyEmissions({ monthlyElectricityKwh: 0, lpgCylindersPerMonth: 0, monthlyGasCubicMetres: 0 })).toBe(0);
  });

  it('calculates electricity correctly (India grid)', () => {
    // 150 kWh/month × 12 × 0.82 = 1476 kg
    const result = calcEnergyEmissions({ monthlyElectricityKwh: 150, lpgCylindersPerMonth: 0, monthlyGasCubicMetres: 0 });
    expect(result).toBeCloseTo(1476, 0);
  });

  it('calculates LPG emissions', () => {
    // 1 cylinder × 12 × 38.4 = 460.8 kg
    const result = calcEnergyEmissions({ monthlyElectricityKwh: 0, lpgCylindersPerMonth: 1, monthlyGasCubicMetres: 0 });
    expect(result).toBeCloseTo(460.8, 0);
  });

  it('aggregates all energy sources', () => {
    const combined = calcEnergyEmissions({ monthlyElectricityKwh: 100, lpgCylindersPerMonth: 1, monthlyGasCubicMetres: 5 });
    const elecOnly = calcEnergyEmissions({ monthlyElectricityKwh: 100, lpgCylindersPerMonth: 0, monthlyGasCubicMetres: 0 });
    expect(combined).toBeGreaterThan(elecOnly);
  });

  it('uses defaults when called with no arguments', () => {
    expect(calcEnergyEmissions()).toBe(0);
  });
});

/* ── calcDietEmissions ──────────────────────────────────────────── */
describe('calcDietEmissions', () => {
  it('vegan diet has lower emissions than omnivore', () => {
    const vegan = calcDietEmissions({ type: 'vegan' });
    const omnivore = calcDietEmissions({ type: 'omnivore' });
    expect(vegan).toBeLessThan(omnivore);
  });

  it('high_meat diet has highest emissions', () => {
    const highMeat = calcDietEmissions({ type: 'high_meat' });
    const omnivore = calcDietEmissions({ type: 'omnivore' });
    expect(highMeat).toBeGreaterThan(omnivore);
  });

  it('calculates vegan emissions correctly', () => {
    // 1.5 kg/day × 365 = 547.5
    expect(calcDietEmissions({ type: 'vegan' })).toBeCloseTo(547.5, 0);
  });

  it('falls back to omnivore for unknown diet type', () => {
    const unknown = calcDietEmissions({ type: 'unknown_diet' });
    const omnivore = calcDietEmissions({ type: 'omnivore' });
    expect(unknown).toBe(omnivore);
  });

  it('diet hierarchy is correct', () => {
    const diets = ['vegan', 'vegetarian', 'pescatarian', 'flexitarian', 'omnivore', 'high_meat'];
    const values = diets.map((d) => calcDietEmissions({ type: d }));
    for (let i = 0; i < values.length - 1; i++) {
      expect(values[i]).toBeLessThan(values[i + 1]);
    }
  });
});

/* ── calcShoppingEmissions ──────────────────────────────────────── */
describe('calcShoppingEmissions', () => {
  it('returns 0 for zero spending', () => {
    expect(calcShoppingEmissions({ monthlyClothingSpend: 0, monthlyElectronicsSpend: 0, monthlyGeneralSpend: 0 })).toBe(0);
  });

  it('electronics has higher factor than clothing', () => {
    const electronics = calcShoppingEmissions({ monthlyClothingSpend: 0, monthlyElectronicsSpend: 1000, monthlyGeneralSpend: 0 });
    const clothing = calcShoppingEmissions({ monthlyClothingSpend: 1000, monthlyElectronicsSpend: 0, monthlyGeneralSpend: 0 });
    expect(electronics).toBeGreaterThan(clothing);
  });

  it('scales linearly with spend', () => {
    const single = calcShoppingEmissions({ monthlyClothingSpend: 1000, monthlyElectronicsSpend: 0, monthlyGeneralSpend: 0 });
    const double = calcShoppingEmissions({ monthlyClothingSpend: 2000, monthlyElectronicsSpend: 0, monthlyGeneralSpend: 0 });
    expect(double).toBeCloseTo(single * 2, 0);
  });
});

/* ── calcFlightEmissions ────────────────────────────────────────── */
describe('calcFlightEmissions', () => {
  it('returns 0 for no flights', () => {
    expect(calcFlightEmissions({ shortHaulFlights: 0, longHaulFlights: 0 })).toBe(0);
  });

  it('long-haul flights produce more total emissions than short-haul', () => {
    const short = calcFlightEmissions({ shortHaulFlights: 1, longHaulFlights: 0, avgShortHaulKm: 1000 });
    const long = calcFlightEmissions({ shortHaulFlights: 0, longHaulFlights: 1, avgLongHaulKm: 8000 });
    expect(long).toBeGreaterThan(short);
  });

  it('scales with number of flights', () => {
    const one = calcFlightEmissions({ shortHaulFlights: 1, longHaulFlights: 0 });
    const two = calcFlightEmissions({ shortHaulFlights: 2, longHaulFlights: 0 });
    expect(two).toBeCloseTo(one * 2, 0);
  });
});

/* ── calcTotalEmissions ─────────────────────────────────────────── */
describe('calcTotalEmissions', () => {
  it('returns object with all categories and total', () => {
    const result = calcTotalEmissions({});
    expect(result).toHaveProperty('transport');
    expect(result).toHaveProperty('energy');
    expect(result).toHaveProperty('diet');
    expect(result).toHaveProperty('shopping');
    expect(result).toHaveProperty('flights');
    expect(result).toHaveProperty('total');
  });

  it('total equals sum of all categories', () => {
    const profile = {
      transport: { vehicleType: 'car_petrol', dailyKm: 20, weeklyDays: 5 },
      energy:    { monthlyElectricityKwh: 150, lpgCylindersPerMonth: 1 },
      diet:      { type: 'omnivore' },
      shopping:  { monthlyClothingSpend: 2000 },
      flights:   { shortHaulFlights: 2, longHaulFlights: 0 },
    };
    const r = calcTotalEmissions(profile);
    const sum = r.transport + r.energy + r.diet + r.shopping + r.flights;
    expect(r.total).toBeCloseTo(sum, 1);
  });

  it('handles empty profile gracefully', () => {
    expect(() => calcTotalEmissions({})).not.toThrow();
  });

  it('returns non-negative values', () => {
    const r = calcTotalEmissions({});
    expect(r.total).toBeGreaterThanOrEqual(0);
  });
});

/* ── getFootprintLevel ──────────────────────────────────────────── */
describe('getFootprintLevel', () => {
  it('returns excellent for values below Paris target', () => {
    expect(getFootprintLevel(2000).level).toBe('excellent');
  });

  it('returns good for values between Paris and global average', () => {
    expect(getFootprintLevel(3500).level).toBe('good');
  });

  it('returns moderate for values between global average and 8000', () => {
    expect(getFootprintLevel(6000).level).toBe('moderate');
  });

  it('returns high for values above 8000', () => {
    expect(getFootprintLevel(9000).level).toBe('high');
  });

  it('returns an object with level, label, and color', () => {
    const result = getFootprintLevel(5000);
    expect(result).toHaveProperty('level');
    expect(result).toHaveProperty('label');
    expect(result).toHaveProperty('color');
  });
});

/* ── getEquivalents ─────────────────────────────────────────────── */
describe('getEquivalents', () => {
  it('returns non-negative values for zero kg', () => {
    const eq = getEquivalents(0);
    expect(eq.treesNeeded).toBeGreaterThanOrEqual(0);
    expect(eq.carKm).toBeGreaterThanOrEqual(0);
  });

  it('calculates trees needed correctly', () => {
    // 4700 kg / 21 kg per tree ≈ 224 trees
    expect(getEquivalents(4700).treesNeeded).toBeCloseTo(224, -1);
  });

  it('returns all expected keys', () => {
    const eq = getEquivalents(1000);
    expect(eq).toHaveProperty('treesNeeded');
    expect(eq).toHaveProperty('carKm');
    expect(eq).toHaveProperty('flightHours');
    expect(eq).toHaveProperty('smartphones');
  });

  it('scales with kg input', () => {
    const eq1 = getEquivalents(1000);
    const eq2 = getEquivalents(2000);
    expect(eq2.treesNeeded).toBeGreaterThan(eq1.treesNeeded);
    expect(eq2.carKm).toBeGreaterThan(eq1.carKm);
  });
});

/* ── calcReduction ──────────────────────────────────────────────── */
describe('calcReduction', () => {
  it('returns 0 for no reduction', () => {
    expect(calcReduction(1000, 1000)).toBe(0);
  });

  it('returns 50 for halving', () => {
    expect(calcReduction(500, 1000)).toBe(50);
  });

  it('returns negative for increase', () => {
    expect(calcReduction(2000, 1000)).toBeLessThan(0);
  });

  it('returns 0 when baseline is 0 (avoids divide by zero)', () => {
    expect(calcReduction(100, 0)).toBe(0);
  });

  it('returns 100 for complete elimination', () => {
    expect(calcReduction(0, 1000)).toBe(100);
  });
});
