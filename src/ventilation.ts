import type { VentilationConfig, VentilationResult } from './types.js';

/** Threshold temperature (Fahrenheit) to auto-detect cold/warm season */
const COLD_SEASON_MAX_TEMP_F = 60;
/** Base CFM per bird for minimum ventilation (cold weather moisture control) */
const COLD_BASE_CFM = 0.1;
/** Base CFM per bird for recommended ventilation (warm weather heat control) */
const WARM_BASE_CFM = 1.0;
/** Temperature adjustment factor per degree Fahrenheit above 70°F */
const TEMP_ADJUSTMENT_FACTOR = 0.05;
/** Humidity adjustment factor per percentage point above threshold */
const HUMIDITY_ADJUSTMENT_FACTOR = 0.01;

/**
 * Calculates required coop ventilation rate using poultry management guidelines.
 * Auto-detects season based on temperature when configured.
 * @param config - Input parameters for ventilation calculation
 * @returns Detailed CFM breakdown for current environmental conditions
 * @throws {RangeError} When input values are outside valid ranges
 * @example
 * const result = getVentilationRate({
 *   flockSize: 50,
 *   temperature: 20.5,
 *   humidity: 65
 * });
 */
export function getVentilationRate(config: VentilationConfig): VentilationResult {
  validateInputs(config);
  const tempF = celsiusToFahrenheit(config.temperature);
  const isColdSeason = tempF <= COLD_SEASON_MAX_TEMP_F;

  const baseCFM = isColdSeason ? COLD_BASE_CFM : WARM_BASE_CFM;
  const flockSizeCFM = config.flockSize * baseCFM;

  let temperatureCFM = 0;
  let humidityCFM = 0;

  if (!isColdSeason) {
    temperatureCFM = calculateTemperatureAdjustment(tempF, config.flockSize);
    humidityCFM = calculateHumidityAdjustment(config.humidity, config.flockSize);
  } else {
    humidityCFM = calculateColdHumidityAdjustment(config.humidity, config.flockSize);
  }

  const totalCFM = flockSizeCFM + temperatureCFM + humidityCFM;

  return {
    totalCFM: precisionRound(totalCFM),
    breakdown: {
      flockSizeCFM: precisionRound(flockSizeCFM),
      temperatureCFM: precisionRound(temperatureCFM),
      humidityCFM: precisionRound(humidityCFM)
    }
  };
}

function validateInputs(config: VentilationConfig): void {
  if (config.flockSize <= 0) {
    throw new RangeError('Flock size must be greater than 0');
  }

  if (config.temperature < -50 || config.temperature > 60) {
    throw new RangeError('Temperature must be between -50°C and 60°C');
  }

  if (config.humidity < 0 || config.humidity > 100) {
    throw new RangeError('Humidity must be between 0% and 100%');
  }
}

function celsiusToFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

function calculateTemperatureAdjustment(tempF: number, flockSize: number): number {
  const tempThreshold = 70;
  const degreesAboveThreshold = Math.max(tempF - tempThreshold, 0);
  return degreesAboveThreshold * TEMP_ADJUSTMENT_FACTOR * flockSize;
}

function calculateHumidityAdjustment(humidity: number, flockSize: number): number {
  const humidityThreshold = 60;
  const percentageAbove = Math.max(humidity - humidityThreshold, 0);
  return percentageAbove * HUMIDITY_ADJUSTMENT_FACTOR * flockSize;
}

function calculateColdHumidityAdjustment(humidity: number, flockSize: number): number {
  const humidityThreshold = 50;
  const percentageAbove = Math.max(humidity - humidityThreshold, 0);
  return percentageAbove * 0.002 * flockSize;
}

function precisionRound(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}