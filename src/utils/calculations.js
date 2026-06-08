/**
 * Pure calculation utilities for carbon footprint computation.
 * All functions accept structured input objects and return kg CO₂e values.
 */

import { EMISSION_FACTORS } from '../data/emissionFactors.js';

/**
 * Calculate annual transport emissions (kg CO₂e/year)
 * @param {Object} transport - { vehicleType, dailyKm, weeklyDays }
 */
export function calcTransportEmissions({ vehicleType = 'car_petrol', dailyKm = 0, weeklyDays = 5 } = {}) {
  const factor = EMISSION_FACTORS.transport[vehicleType] ?? 0;
  const annualKm = dailyKm * weeklyDays * 52;
  return parseFloat((factor * annualKm).toFixed(2));
}

/**
 * Calculate annual energy emissions (kg CO₂e/year)
 * @param {Object} energy - { monthlyElectricityKwh, lpgCylindersPerMonth, monthlyGasCubicMetres }
 */
export function calcEnergyEmissions({
  monthlyElectricityKwh = 0,
  lpgCylindersPerMonth = 0,
  monthlyGasCubicMetres = 0,
} = {}) {
  const electricityAnnual = monthlyElectricityKwh * 12 * EMISSION_FACTORS.energy.electricity_in;
  const lpgAnnual = lpgCylindersPerMonth * 12 * EMISSION_FACTORS.energy.lpg_cylinder;
  const gasAnnual = monthlyGasCubicMetres * 12 * EMISSION_FACTORS.energy.natural_gas;
  return parseFloat((electricityAnnual + lpgAnnual + gasAnnual).toFixed(2));
}

/**
 * Calculate annual diet emissions (kg CO₂e/year)
 * @param {Object} diet - { type }
 */
export function calcDietEmissions({ type = 'omnivore' } = {}) {
  const dailyFactor = EMISSION_FACTORS.diet[type] ?? EMISSION_FACTORS.diet.omnivore;
  return parseFloat((dailyFactor * 365).toFixed(2));
}

/**
 * Calculate annual shopping emissions (kg CO₂e/year)
 * @param {Object} shopping - { monthlyClothingSpend, monthlyElectronicsSpend, monthlyGeneralSpend }
 */
export function calcShoppingEmissions({
  monthlyClothingSpend = 0,
  monthlyElectronicsSpend = 0,
  monthlyGeneralSpend = 0,
} = {}) {
  const clothingAnnual = (monthlyClothingSpend / 1000) * 12 * EMISSION_FACTORS.shopping.clothing;
  const electronicsAnnual = (monthlyElectronicsSpend / 1000) * 12 * EMISSION_FACTORS.shopping.electronics;
  const generalAnnual = (monthlyGeneralSpend / 1000) * 12 * EMISSION_FACTORS.shopping.general;
  return parseFloat((clothingAnnual + electronicsAnnual + generalAnnual).toFixed(2));
}

/**
 * Calculate annual flight emissions (kg CO₂e/year)
 * @param {Object} flights - { shortHaulFlights, longHaulFlights, avgShortHaulKm, avgLongHaulKm }
 */
export function calcFlightEmissions({
  shortHaulFlights = 0,
  longHaulFlights = 0,
  avgShortHaulKm = 1000,
  avgLongHaulKm = 8000,
} = {}) {
  const shortHaulTotal = shortHaulFlights * avgShortHaulKm * EMISSION_FACTORS.transport.flight_short;
  const longHaulTotal = longHaulFlights * avgLongHaulKm * EMISSION_FACTORS.transport.flight_long;
  return parseFloat((shortHaulTotal + longHaulTotal).toFixed(2));
}

/**
 * Aggregate all category emissions into a summary object.
 * @param {Object} profile - complete user profile
 * @returns {{ transport, energy, diet, shopping, flights, total }}
 */
export function calcTotalEmissions(profile = {}) {
  const transport = calcTransportEmissions(profile.transport || {});
  const energy = calcEnergyEmissions(profile.energy || {});
  const diet = calcDietEmissions(profile.diet || {});
  const shopping = calcShoppingEmissions(profile.shopping || {});
  const flights = calcFlightEmissions(profile.flights || {});
  const total = parseFloat((transport + energy + diet + shopping + flights).toFixed(2));
  return { transport, energy, diet, shopping, flights, total };
}

/**
 * Return a CO₂ level label based on annual total (kg)
 * @param {number} totalKg
 */
export function getFootprintLevel(totalKg) {
  if (totalKg < 2500) return { level: 'excellent', label: 'Paris Aligned', color: '#10b981' };
  if (totalKg < 4700) return { level: 'good', label: 'Below Global Average', color: '#6366f1' };
  if (totalKg < 8000) return { level: 'moderate', label: 'Above Average', color: '#f59e0b' };
  return { level: 'high', label: 'High Impact', color: '#ef4444' };
}

/**
 * Convert kg CO₂ to equivalent real-world comparisons.
 * @param {number} kg
 */
export function getEquivalents(kg) {
  return {
    treesNeeded: Math.ceil(kg / 21),           // avg tree absorbs 21 kg CO₂/year
    carKm: Math.round(kg / 0.192),              // petrol car km
    flightHours: parseFloat((kg / 255).toFixed(1)), // economy flight hours
    smartphones: Math.round(kg / 70),           // smartphone manufacturing
  };
}

/**
 * Calculate percentage reduction from a baseline.
 * @param {number} current
 * @param {number} baseline
 */
export function calcReduction(current, baseline) {
  if (baseline === 0) return 0;
  return parseFloat(((1 - current / baseline) * 100).toFixed(1));
}
