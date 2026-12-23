export const WEDDING_ISO_IST = '2027-01-27T09:56:00+05:30';
export const WEDDING_VENUE_QUERY =
  'Eternia Banquet Hall, Trimurti Nagar, Nagpur, Maharashtra, India';

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  isComplete: boolean;
}

export function getCountdownParts(
  nowMs: number,
  targetIso: string = WEDDING_ISO_IST,
): CountdownParts {
  const targetMs = Date.parse(targetIso);
  if (Number.isNaN(targetMs)) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMs: 0,
      isComplete: true,
    };
  }

  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMs: 0,
      isComplete: true,
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    totalMs: diff,
    isComplete: false,
  };
}

export function formatTwoDigits(value: number): string {
  const safe = Math.max(0, Math.floor(value));
  return safe < 10 ? `0${safe}` : String(safe);
}

export function formatCountdownDays(days: number): string {
  const safe = Math.max(0, Math.floor(days));
  return safe < 10 ? `0${safe}` : String(safe);
}

export function buildGoogleMapsEmbedUrl(query: string = WEDDING_VENUE_QUERY): string {
  const encoded = encodeURIComponent(query.trim());
  return `https://www.google.com/maps?q=${encoded}&output=embed`;
}

export function buildGoogleMapsDirectionsUrl(query: string = WEDDING_VENUE_QUERY): string {
  const encoded = encodeURIComponent(query.trim());
  return `https://www.google.com/maps/dir/?api=1&destination=${encoded}`;
}
