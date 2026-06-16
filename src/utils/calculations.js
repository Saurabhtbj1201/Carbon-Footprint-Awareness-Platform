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
 * @param {number} kg - total kg CO₂e to convert
 * @returns {{ treesNeeded: number, carKm: number, flightHours: number, smartphones: number }}
 */
export function getEquivalents(kg) {
  /** Average CO₂ absorbed by a mature tree per year (kg). Source: US Forest Service. */
  const KG_PER_TREE_PER_YEAR = 21;
  /** Average CO₂ emitted per km by a petrol car (kg/km). Matches EMISSION_FACTORS.transport.car_petrol. */
  const KG_PER_PETROL_CAR_KM = 0.192;
  /** Average CO₂ emitted per flight hour (economy class, kg). Source: ICAO carbon calculator. */
  const KG_PER_FLIGHT_HOUR = 255;
  /** Average CO₂ to manufacture one smartphone (kg). Source: Apple Environmental Reports. */
  const KG_PER_SMARTPHONE = 70;

  return {
    treesNeeded: Math.ceil(kg / KG_PER_TREE_PER_YEAR),
    carKm: Math.round(kg / KG_PER_PETROL_CAR_KM),
    flightHours: parseFloat((kg / KG_PER_FLIGHT_HOUR).toFixed(1)),
    smartphones: Math.round(kg / KG_PER_SMARTPHONE),
  };
}

/**
 * Calculate percentage reduction from a baseline.
 * @param {number} current - current value
 * @param {number} baseline - baseline to compare against
 * @returns {number} percentage reduction (positive = improvement, negative = regression)
 */
export function calcReduction(current, baseline) {
  if (baseline === 0) return 0;
  return parseFloat(((1 - current / baseline) * 100).toFixed(1));
}

