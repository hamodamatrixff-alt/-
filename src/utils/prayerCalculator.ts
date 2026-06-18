/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LocationConfig {
  lat: number;
  lng: number;
  timezone: number;
  name: string;
}

export interface PrayerTimes {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

export enum CalculationMethod {
  UmmAlQura = 'UmmAlQura', // 18.5 deg Fajr, Isha = Maghrib + 90 mins
  Egyptian = 'Egyptian',   // 19.5 deg Fajr, 17.5 deg Isha
  MWL = 'MWL',             // 18 deg Fajr, 17 deg Isha (Muslim World League)
  ISNA = 'ISNA',           // 15 deg Fajr, 15 deg Isha
  Tehran = 'Tehran',       // 17.7 deg Fajr, 14 deg Isha
}

export const CITIES_REGISTRY: LocationConfig[] = [
  { name: 'مكة المكرمة', lat: 21.3891, lng: 39.8579, timezone: 3 },
  { name: 'المدينة المنورة', lat: 24.4686, lng: 39.6119, timezone: 3 },
  { name: 'الرياض', lat: 24.7136, lng: 46.6753, timezone: 3 },
  { name: 'القاهرة', lat: 30.0444, lng: 31.2357, timezone: 2 },
  { name: 'القدس الشريف', lat: 31.7683, lng: 35.2137, timezone: 3 },
  { name: 'عمان', lat: 31.9522, lng: 35.9106, timezone: 3 },
  { name: 'دمشق', lat: 33.5138, lng: 36.2765, timezone: 3 },
  { name: 'بغداد', lat: 33.3152, lng: 44.3661, timezone: 3 },
  { name: 'الكويت', lat: 29.3759, lng: 47.9774, timezone: 3 },
  { name: 'المنامة', lat: 26.2285, lng: 50.5860, timezone: 3 },
  { name: 'الدوحة', lat: 25.2854, lng: 51.5310, timezone: 3 },
  { name: 'أبوظبي', lat: 24.4539, lng: 54.3773, timezone: 4 },
  { name: 'مسقط', lat: 23.5859, lng: 58.4059, timezone: 4 },
  { name: 'صنعاء', lat: 15.3694, lng: 44.1910, timezone: 3 },
  { name: 'بيروت', lat: 33.8938, lng: 35.5018, timezone: 3 },
  { name: 'طرابلس', lat: 32.8872, lng: 13.1913, timezone: 2 },
  { name: 'تونس', lat: 36.8065, lng: 10.1815, timezone: 1 },
  { name: 'الجزائر', lat: 36.7538, lng: 3.0588, timezone: 1 },
  { name: 'الرباط', lat: 34.0209, lng: -6.8416, timezone: 1 },
  { name: 'الخرطوم', lat: 15.5007, lng: 32.5599, timezone: 2 },
  { name: 'نواكشوط', lat: 18.0735, lng: -15.9582, timezone: 0 },
  { name: 'جاكرتا', lat: -6.2088, lng: 106.8456, timezone: 7 },
  { name: 'كوالالمبور', lat: 3.1390, lng: 101.6869, timezone: 8 },
  { name: 'لندن', lat: 51.5074, lng: -0.1278, timezone: 1 },
  { name: 'باريس', lat: 48.8566, lng: 2.3522, timezone: 2 },
];

// Helper functions for astronomical calculations
function d2r(d: number) { return d * Math.PI / 180; }
function r2d(r: number) { return r * 180 / Math.PI; }

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

/**
 * Calculates solar parameters and returns the prayer times in "HH:MM" format
 */
export function calculatePrayerTimes(
  date: Date,
  lat: number,
  lng: number,
  timezone: number,
  method: CalculationMethod = CalculationMethod.UmmAlQura,
  asrMethod: 'shafi' | 'hanafi' = 'shafi'
): PrayerTimes {
  const day = getDayOfYear(date);

  // Simple, accurate solar calculation equations
  // Solar Declination & Equation of Time
  const g = 357.529 + 0.98560028 * day;
  const q = 280.459 + 0.98564736 * day;
  const L = q + 1.915 * Math.sin(d2r(g)) + 0.020 * Math.sin(d2r(2 * g));
  
  const epsilon = 23.439 - 0.00000036 * day;
  const delta = r2d(Math.asin(Math.sin(d2r(epsilon)) * Math.sin(d2r(L))));
  
  // Right ascension & Equation of Time (in hours)
  const RA = r2d(Math.atan2(Math.cos(d2r(epsilon)) * Math.sin(d2r(L)), Math.cos(d2r(L)))) / 15;
  const EqT = q / 15 - (RA < 0 ? RA + 24 : RA);

  // Solar Noon (Dhuhr)
  const noon = 12 + timezone - lng / 15 - EqT;

  // Hour Angle for custom Zenith altitude
  const getHourAngle = (sunsetAngle: number): number => {
    const latRad = d2r(lat);
    const deltaRad = d2r(delta);
    const cosH = (Math.sin(d2r(-sunsetAngle)) - Math.sin(latRad) * Math.sin(deltaRad)) / (Math.cos(latRad) * Math.cos(deltaRad));
    
    if (cosH < -1) return 180; // Always daylight
    if (cosH > 1) return 0;    // Always dark
    return r2d(Math.acos(cosH));
  };

  // 1. Shuruq/Sunrise & Sunset (Using standard 0.833 degrees zenith angle for atmospheric refraction)
  const sunriseAngle = 0.833;
  const hSunrise = getHourAngle(sunriseAngle);
  
  const timeSunrise = noon - hSunrise / 15;
  const timeSunset = noon + hSunrise / 15;

  // 2. Fajr (Twilight Angle dependent on Calculation Method)
  let fajrAngle = 18; // Default
  let ishaAngle = 17; // Default
  let customIshaAfterMaghrib = false;

  switch (method) {
    case CalculationMethod.UmmAlQura:
      fajrAngle = 18.5;
      customIshaAfterMaghrib = true; // Isha is exactly 90 mins after Maghrib (120 mins in Ramadan)
      break;
    case CalculationMethod.Egyptian:
      fajrAngle = 19.5;
      ishaAngle = 17.5;
      break;
    case CalculationMethod.MWL:
      fajrAngle = 18;
      ishaAngle = 17;
      break;
    case CalculationMethod.ISNA:
      fajrAngle = 15;
      ishaAngle = 15;
      break;
    case CalculationMethod.Tehran:
      fajrAngle = 17.7;
      ishaAngle = 14;
      break;
  }

  const hFajr = getHourAngle(fajrAngle);
  const timeFajr = noon - hFajr / 15;

  // 3. Asr (Shadow ratios)
  const sf = asrMethod === 'hanafi' ? 2 : 1;
  const latDeltaDiff = Math.abs(lat - delta);
  const acotAsr = sf + Math.tan(d2r(latDeltaDiff));
  const asrAltitude = r2d(Math.atan(1 / acotAsr));
  
  // Hour Angle for Asr
  const getAsrHourAngle = (): number => {
    const latRad = d2r(lat);
    const deltaRad = d2r(delta);
    const cosH = (Math.sin(d2r(asrAltitude)) - Math.sin(latRad) * Math.sin(deltaRad)) / (Math.cos(latRad) * Math.cos(deltaRad));
    if (cosH < -1) return 180;
    if (cosH > 1) return 0;
    return r2d(Math.acos(cosH));
  };
  const hAsr = getAsrHourAngle();
  const timeAsr = noon + hAsr / 15;

  // 4. Maghrib
  const timeMaghrib = timeSunset; // Standard Maghrib equals Solar Sunset

  // 5. Isha
  let timeIsha = 0;
  if (customIshaAfterMaghrib) {
    // Umm Al-Qura: 90 minutes after Maghrib
    timeIsha = timeMaghrib + (90 / 60);
  } else {
    const hIsha = getHourAngle(ishaAngle);
    timeIsha = noon + hIsha / 15;
  }

  // Format decimal hours to HH:MM format
  const formatTime = (hours: number): string => {
    // Normalize hours
    let h = hours % 24;
    if (h < 0) h += 24;
    
    const decimalMin = (h % 1) * 60;
    let mins = Math.round(decimalMin);
    let hr = Math.floor(h);
    
    if (mins >= 60) {
      mins -= 60;
      hr += 1;
    }
    
    const paddedHr = String(hr % 24).padStart(2, '0');
    const paddedMin = String(mins).padStart(2, '0');
    return `${paddedHr}:${paddedMin}`;
  };

  return {
    fajr: formatTime(timeFajr),
    sunrise: formatTime(timeSunrise),
    dhuhr: formatTime(noon),
    asr: formatTime(timeAsr),
    maghrib: formatTime(timeMaghrib),
    isha: formatTime(timeIsha),
  };
}

/**
 * Calculates direction of Qiblah (degrees from True North, clockwise)
 * Kaaba Coordinates: Lat: 21.4225, Lng: 39.8262
 */
export function calculateQiblaDirection(lat: number, lng: number): number {
  const kaabaLat = d2r(21.4225);
  const kaabaLng = d2r(39.8262);
  const latRad = d2r(lat);
  const lngRad = d2r(lng);

  const dLng = kaabaLng - lngRad;

  const y = Math.sin(dLng);
  const x = Math.cos(latRad) * Math.tan(kaabaLat) - Math.sin(latRad) * Math.cos(dLng);

  let qiblaDeg = r2d(Math.atan2(y, x));
  
  // Normalize to 0-360 degrees
  qiblaDeg = (qiblaDeg + 360) % 360;
  return Math.round(qiblaDeg);
}
