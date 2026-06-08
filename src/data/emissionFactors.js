/**
 * Emission factors (kg CO₂e per unit)
 * Sources: IPCC AR6, EPA GHG Equivalencies, Our World in Data
 */

export const EMISSION_FACTORS = {
  transport: {
    // kg CO₂e per km per person
    car_petrol: 0.192,
    car_diesel: 0.171,
    car_hybrid: 0.109,
    car_electric: 0.053,
    motorcycle: 0.114,
    bus: 0.089,
    train: 0.041,
    metro: 0.028,
    bicycle: 0.0,
    walking: 0.0,
    // kg CO₂e per km per passenger (short haul)
    flight_short: 0.255,
    // kg CO₂e per km per passenger (long haul)
    flight_long: 0.195,
  },
  energy: {
    // kg CO₂e per kWh (India average grid)
    electricity_in: 0.82,
    // kg CO₂e per kWh (world average)
    electricity_world: 0.475,
    // kg CO₂e per unit (LPG cylinder ~14.2 kg)
    lpg_cylinder: 38.4,
    // kg CO₂e per cubic metre
    natural_gas: 2.04,
    // kg CO₂e per litre
    firewood: 1.57,
  },
  diet: {
    // kg CO₂e per day
    vegan: 1.5,
    vegetarian: 2.5,
    pescatarian: 3.0,
    flexitarian: 3.8,
    omnivore: 5.5,
    high_meat: 7.2,
  },
  shopping: {
    // kg CO₂e per INR 1000 spent
    clothing: 9.0,
    electronics: 25.0,
    furniture: 8.0,
    food_packaged: 3.5,
    general: 5.0,
  },
  waste: {
    // kg CO₂e per kg of waste
    landfill: 0.48,
    recycled: 0.021,
    composted: 0.015,
  },
};

export const GLOBAL_AVERAGE_ANNUAL = 4700; // kg CO₂e per year
export const PARIS_TARGET_ANNUAL = 2500;   // kg CO₂e per year (2030 target)
export const INDIA_AVERAGE_ANNUAL = 1900;  // kg CO₂e per year

export const CATEGORIES = [
  { id: 'transport', label: 'Transport',   color: '#6366f1' },
  { id: 'energy',    label: 'Home Energy', color: '#f59e0b' },
  { id: 'diet',      label: 'Diet',        color: '#10b981' },
  { id: 'shopping',  label: 'Shopping',    color: '#ec4899' },
  { id: 'flights',   label: 'Flights',     color: '#3b82f6' },
];
