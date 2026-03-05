import * as path from "path";
import * as os from "os";
import type { Location, DoorSchedule } from "./types.js";

/** Solar time calculation results for a specific date and location */
export interface SunTimes {
  readonly sunrise: Date | null;
  readonly sunset: Date | null;
  readonly solarNoon: Date;
  readonly isPolarDay: boolean;
  readonly isPolarNight: boolean;
}

/** Configuration for door schedule calculation */
export interface DoorConfig {
  readonly location: Location;
  readonly sunriseMargin: number;
  readonly sunsetMargin: number;
}

const MINUTES_PER_DAY = 1440;
const DEFAULT_OPEN_TIME = "09:00";
const DEFAULT_CLOSE_TIME = "17:00";

function validateLocation(location: Location): void {
  const { latitude, longitude } = location;
  if (latitude < -90 || latitude > 90) {
    throw new RangeError(`Invalid latitude ${latitude}. Must be between -90 and 90 degrees.`);
  }
  if (longitude < -180 || longitude > 180) {
    throw new RangeError(`Invalid longitude ${longitude}. Must be between -180 and 180 degrees.`);
  }
}

function toRadians(degrees: number): number {
  return degrees * Math.PI / 180;
}

function toDegrees(radians: number): number {
  return radians * 180 / Math.PI;
}

function calculateSolarNoon(julianDay: number, longitude: number, latitude: number): number {
  const solarNoonApprox = julianDay - longitude / 360;
  const m = (0.9856 * solarNoonApprox) - 3.289;
  const l = m + 1.916 * Math.sin(toRadians(m)) + 0.020 * Math.sin(2 * toRadians(m)) + 282.634;
  const ra = toDegrees(Math.atan(0.91764 * Math.tan(toRadians(l))));
  const lQuadrant = Math.floor(l / 90) * 90;
  const raQuadrant = Math.floor(ra / 90) * 90;
  const raAdjusted = ra + (lQuadrant - raQuadrant);
  const sinDec = 0.39782 * Math.sin(toRadians(l));
  const cosDec = Math.cos(Math.asin(sinDec));
  const zenith = 90.8333;
  const cosH = (Math.cos(toRadians(zenith)) - sinDec * Math.sin(toRadians(latitude))) / 
    (cosDec * Math.cos(toRadians(latitude)));
  
  return cosH > 1 || cosH < -1 ? NaN : solarNoonApprox + (0.06571 * m) / 1440;
}

/**
 * Calculate sunrise and sunset times using NOAA solar algorithm
 * @param location Geographic coordinates
 * @param date Date for calculation (defaults to current date)
 * @returns Object with solar times and polar day/night flags
 */
export function getSunTimes(location: Location, date: Date = new Date()): SunTimes {
  validateLocation(location);
  const { latitude, longitude } = location;
  const julianDay = (date.getTime() / 86400000) + 2440587.5;
  
  const solarNoon = calculateSolarNoon(julianDay, longitude, latitude);
  if (isNaN(solarNoon)) {
    const isPolarDay = latitude > 0 ? date.getMonth() >= 3 : date.getMonth() <= 8;
    return {
      sunrise: null,
      sunset: null,
      solarNoon: date,
      isPolarDay,
      isPolarNight: !isPolarDay
    };
  }

  const baseDate = new Date(date);
  baseDate.setHours(0, 0, 0, 0);
  const sunriseMinutes = solarNoon * MINUTES_PER_DAY - (longitude * 4);
  const sunsetMinutes = solarNoon * MINUTES_PER_DAY + (longitude * 4);
  
  return {
    sunrise: new Date(baseDate.getTime() + sunriseMinutes * 60000),
    sunset: new Date(baseDate.getTime() + sunsetMinutes * 60000),
    solarNoon: new Date(baseDate.getTime() + solarNoon * MINUTES_PER_DAY * 60000),
    isPolarDay: false,
    isPolarNight: false
  };
}

function formatTime(date: Date | null, fallback: string): string {
  if (!date) return fallback;
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${hours}:${minutes}`;
}

function applyTimeMargin(baseTime: Date | null, marginMinutes: number): Date | null {
  if (!baseTime) return null;
  const adjusted = new Date(baseTime.getTime() + marginMinutes * 60000);
  return adjusted.getDate() === baseTime.getDate() ? adjusted : null;
}

/**
 * Calculate door schedule based on solar times and safety margins
 * @param config Door configuration with location and time offsets
 * @returns Door schedule with formatted open/close times
 * @throws {RangeError} For invalid latitude/longitude values
 */
export function getDoorSchedule(config: DoorConfig): DoorSchedule {
  const sunTimes = getSunTimes(config.location);
  
  const openTime = applyTimeMargin(sunTimes.sunrise, -config.sunriseMargin);
  const closeTime = applyTimeMargin(sunTimes.sunset, config.sunsetMargin);

  return {
    openTime: formatTime(openTime, DEFAULT_OPEN_TIME),
    closeTime: formatTime(closeTime, DEFAULT_CLOSE_TIME),
    sunriseMargin: config.sunriseMargin,
    sunsetMargin: config.sunsetMargin
  };
}