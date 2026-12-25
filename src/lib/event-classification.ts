export type DateClassification = 'upcoming' | 'ongoing' | 'today' | 'past';

/**
 * Returns today's calendar date (YYYY-MM-DD) in Asia/Kolkata (IST).
 */
export function getTodayIstIso(referenceDate: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(referenceDate);
}

/**
 * Classifies an event dynamically using Asia/Kolkata (IST) date rules:
 * - No end date -> treated as single-day event (effectiveEnd = startDateIso)
 * - effectiveEnd < today -> 'past'
 * - startDateIso === today && effectiveEnd === today -> 'today' (Upcoming section)
 * - startDateIso <= today <= effectiveEnd -> 'ongoing' (Upcoming section)
 * - startDateIso > today -> 'upcoming'
 */
export function classifyEventByDate(
  startDateIso: string,
  endDateIso?: string | null,
  referenceDate: Date = new Date()
): DateClassification {
  const todayIst = getTodayIstIso(referenceDate);
  const effectiveEnd =
    endDateIso && endDateIso.trim().length > 0 ? endDateIso.trim() : startDateIso;

  if (effectiveEnd < todayIst) {
    return 'past';
  }
  if (startDateIso <= todayIst && todayIst <= effectiveEnd) {
    return startDateIso === effectiveEnd ? 'today' : 'ongoing';
  }
  return 'upcoming';
}

export function isUpcomingOrOngoing(classification: DateClassification): boolean {
  return (
    classification === 'upcoming' ||
    classification === 'today' ||
    classification === 'ongoing'
  );
}
