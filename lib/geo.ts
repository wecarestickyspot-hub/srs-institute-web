export const DEFAULT_CAMPUS_LAT = 27.610538;
export const DEFAULT_CAMPUS_LNG = 75.139902;
export const DEFAULT_CAMPUS_RADIUS_METERS = 120;
export const DEFAULT_OPEN_HOUR_IST = 9;
export const DEFAULT_CLOSE_HOUR_IST = 19;

export interface CampusScheduleConfig {
  isEnabled: boolean;
  openHourIST: number;
  closeHourIST: number;
  allowSunday: boolean;
}

/**
 * Computes great-circle distance in meters using the Haversine formula.
 */
export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000; // Earth mean radius in meters
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatHour12IST(hour24: number): string {
  const h = ((hour24 % 24) + 24) % 24;
  if (h === 0) return "12:00 AM";
  if (h < 12) return `${h}:00 AM`;
  if (h === 12) return "12:00 PM";
  return `${h - 12}:00 PM`;
}

export function getCampusScheduleStatusIST(
  config: CampusScheduleConfig,
  now = new Date()
): { open: boolean; reason: string } {
  if (!config.isEnabled) {
    return {
      open: false,
      reason: "Campus GPS attendance is currently paused by Institute Admin.",
    };
  }

  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
  }).format(now);

  if (weekday === "Sun" && !config.allowSunday) {
    return {
      open: false,
      reason: "Institute is closed on Sundays. Attendance opens Monday at " + formatHour12IST(config.openHourIST) + " IST.",
    };
  }

  const hourStr = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    hour12: false,
  }).format(now);
  const currentHourIST = Number(hourStr) % 24;

  if (currentHourIST < config.openHourIST || currentHourIST >= config.closeHourIST) {
    return {
      open: false,
      reason: `Campus check-in is open ${formatHour12IST(config.openHourIST)} to ${formatHour12IST(config.closeHourIST)} IST (${config.allowSunday ? "Daily" : "Mon–Sat"}).`,
    };
  }

  return {
    open: true,
    reason: `Automatic Campus GPS Attendance Open (${formatHour12IST(config.openHourIST)} – ${formatHour12IST(config.closeHourIST)} IST)`,
  };
}
