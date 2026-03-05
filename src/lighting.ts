import { type LightingSchedule } from "./types.js";

/** Configuration for determining supplemental lighting needs. */
export interface LightingConfig {
  readonly sunriseTime: Date;
  readonly sunsetTime: Date;
  readonly targetPhotoperiodHours: number;
  readonly lightStartOffsetMinutes: number;
}

/**
 * Calculates the artificial lighting schedule to achieve target photoperiod.
 * @param config - Configuration containing sunrise/sunset times and target
 * @returns Lighting schedule with on/off times and target photoperiod
 * @throws {RangeError} If target photoperiod is outside 14-16 hour range
 * @throws {Error} If sunrise occurs after sunset
 * @example
 * const schedule = getLightingSchedule({
 *   sunriseTime: new Date('2024-01-01T06:00'),
 *   sunsetTime: new Date('2024-01-01T18:00'),
 *   targetPhotoperiodHours: 14,
 *   lightStartOffsetMinutes: 30
 * });
 */
export function getLightingSchedule(config: LightingConfig): LightingSchedule {
  const { sunriseTime, sunsetTime, targetPhotoperiodHours, lightStartOffsetMinutes } = config;

  if (targetPhotoperiodHours < 14 || targetPhotoperiodHours > 16) {
    throw new RangeError("targetPhotoperiodHours must be between 14 and 16");
  }

  if (sunriseTime.getTime() >= sunsetTime.getTime()) {
    throw new Error("sunriseTime must be chronologically before sunsetTime");
  }

  const naturalDaylightMs = sunsetTime.getTime() - sunriseTime.getTime();
  const naturalDaylightHours = naturalDaylightMs / (1000 * 60 * 60);
  const supplementaryHoursNeeded = targetPhotoperiodHours - naturalDaylightHours;

  if (supplementaryHoursNeeded <= 0) {
    return {
      onTime: "",
      offTime: "",
      targetPhotoperiod: targetPhotoperiodHours,
    } satisfies LightingSchedule;
  }

  const supplementaryMinutesNeeded = Math.round(supplementaryHoursNeeded * 60);
  let lightOnTime: Date;
  let lightOffTime: Date;

  if (lightStartOffsetMinutes >= 0) {
    const preSunriseMinutes = Math.min(lightStartOffsetMinutes, supplementaryMinutesNeeded);
    const postSunsetMinutes = supplementaryMinutesNeeded - preSunriseMinutes;

    lightOnTime = new Date(sunriseTime.getTime() - preSunriseMinutes * 60 * 1000);
    lightOffTime = new Date(sunsetTime.getTime() + postSunsetMinutes * 60 * 1000);
  } else {
    const postSunsetOffset = Math.abs(lightStartOffsetMinutes);
    lightOnTime = new Date(sunsetTime.getTime() + postSunsetOffset * 60 * 1000);
    lightOffTime = new Date(lightOnTime.getTime() + supplementaryMinutesNeeded * 60 * 1000);
  }

  const formatTime = (date: Date): string => {
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  return {
    onTime: formatTime(lightOnTime),
    offTime: formatTime(lightOffTime),
    targetPhotoperiod: targetPhotoperiodHours,
  } satisfies LightingSchedule;
}