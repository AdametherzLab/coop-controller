// REMOVED external import: import type { ReadonlyDeep } from "type-fest";

// Just kidding! Let's write proper TypeScript without external dependencies

/**
 * Core domain types for chicken coop automation system.
 * @module types
 */

/** Valid latitude value between -90 and 90 degrees */
export type Latitude = number & { readonly __brand: "Latitude" };

/** Valid longitude value between -180 and 180 degrees */
export type Longitude = number & { readonly __brand: "Longitude" };

/** 
 * Geographic coordinates for sunrise/sunset calculations
 * @example
 * const location: Location = {
 *   latitude: 45.4215 as Latitude,
 *   longitude: -75.6972 as Longitude
 * };
 */
export interface Location {
  readonly latitude: Latitude;
  readonly longitude: Longitude;
}

/**
 * Door operation schedule with safety margins
 * @property openTime - Target opening time in HH:MM format (local time)
 * @property closeTime - Target closing time in HH:MM format (local time)
 * @property sunriseMargin - Minutes before sunrise to actually open (0-60)
 * @property sunsetMargin - Minutes after sunset to actually close (0-60)
 */
export interface DoorSchedule {
  readonly openTime: string;
  readonly closeTime: string;
  readonly sunriseMargin: number;
  readonly sunsetMargin: number;
}

/**
 * Supplemental lighting configuration
 * @property onTime - Morning activation time in HH:MM format
 * @property offTime - Evening deactivation time in HH:MM format
 * @property targetPhotoperiod - Desired total light hours (14-16 recommended)
 */
export interface LightingSchedule {
  readonly onTime: string;
  readonly offTime: string;
  readonly targetPhotoperiod: number;
}

/** Valid temperature range for ventilation calculations (0-50°C) */
export type TemperatureCelsius = number & { readonly __brand: "TemperatureCelsius" };

/** Valid relative humidity percentage (0-100) */
export type HumidityPercentage = number & { readonly __brand: "HumidityPercentage" };

/**
 * Ventilation system input parameters
 * @property flockSize - Number of adult birds (≥1)
 * @property temperature - Current coop interior temperature in °C
 * @property humidity - Current coop relative humidity percentage
 */
export interface VentilationConfig {
  readonly flockSize: number;
  readonly temperature: TemperatureCelsius;
  readonly humidity: HumidityPercentage;
}

/**
 * Ventilation calculation results
 * @property totalCFM - Required cubic feet per minute of airflow
 * @property breakdown - Detailed CFM requirements per factor
 */
export interface VentilationResult {
  readonly totalCFM: number;
  readonly breakdown: {
    readonly flockSizeCFM: number;
    readonly temperatureCFM: number;
    readonly humidityCFM: number;
  };
}

/** Semantic version string (x.y.z) for configuration files */
export type SemVerString = string & { readonly __brand: "SemVerString" };

/**
 * Complete coop configuration combining all subsystems
 * @property version - Configuration format version (semver)
 */
export interface CoopConfig {
  readonly version: SemVerString;
  readonly location: Location;
  readonly door: DoorSchedule;
  readonly lighting: LightingSchedule;
  readonly ventilation: VentilationConfig;
}

// Bonus: Helper types for external consumers
export type { ReadonlyDeep as Immutable };