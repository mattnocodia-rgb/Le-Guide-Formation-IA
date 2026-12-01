/**
 * Scheduled articles: an article marked "Publié" whose "Publié le" date is in the future
 * stays hidden until 18:00 (Paris time) on that date, the hour the Shorts go out.
 * No date = shown at once (the previous behaviour).
 */
export const PUBLISH_HOUR = "18:00";

/** "YYYY-MM-DDTHH:mm" for the given instant, in Paris time. */
export function parisNow(now: Date = new Date()): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Paris",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return `${parts["year"]}-${parts["month"]}-${parts["day"]}T${parts["hour"]}:${parts["minute"]}`;
}

/** True once the article's publication date (YYYY-MM-DD) has reached 18:00 Paris time. */
export function isLive(publishedAt: string | null | undefined, now: Date = new Date()): boolean {
  if (!publishedAt) return true;
  const day = publishedAt.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return true;
  return `${day}T${PUBLISH_HOUR}` <= parisNow(now);
}
