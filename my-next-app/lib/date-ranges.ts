/**
 * Consistent timezone-safe date range helpers using IST (Asia/Kolkata, UTC+05:30).
 * Ensures Today, Yesterday, This Week (Mon-Sun), and Last Week align consistently
 * in both local development and UTC cloud runtimes like Vercel.
 */
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface DateRange {
  start: Date;
  end: Date;
}

function getISTStartOfDay(reference: Date): Date {
  const shifted = new Date(reference.getTime() + IST_OFFSET_MS);
  const utcMidnight = Date.UTC(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate(),
    0,
    0,
    0,
    0
  );
  return new Date(utcMidnight - IST_OFFSET_MS);
}

export function getRevenueDateRanges(now: Date = new Date()): {
  today: DateRange;
  yesterday: DateRange;
  thisWeek: DateRange;
  lastWeek: DateRange;
  thisMonth: DateRange;
  last7DaysStart: Date;
} {
  const todayStart = getISTStartOfDay(now);
  const yesterdayStart = new Date(todayStart.getTime() - DAY_MS);

  const shiftedNow = new Date(now.getTime() + IST_OFFSET_MS);
  const dayOfWeek = shiftedNow.getUTCDay(); // 0 = Sun, 1 = Mon, ...
  const daysSinceMonday = (dayOfWeek + 6) % 7;

  const thisWeekStart = new Date(todayStart.getTime() - daysSinceMonday * DAY_MS);
  const lastWeekStart = new Date(thisWeekStart.getTime() - 7 * DAY_MS);

  const monthStartUtc = Date.UTC(
    shiftedNow.getUTCFullYear(),
    shiftedNow.getUTCMonth(),
    1,
    0,
    0,
    0,
    0
  );
  const thisMonthStart = new Date(monthStartUtc - IST_OFFSET_MS);
  const last7DaysStart = new Date(todayStart.getTime() - 6 * DAY_MS);

  return {
    today: { start: todayStart, end: now },
    yesterday: { start: yesterdayStart, end: todayStart },
    thisWeek: { start: thisWeekStart, end: now },
    lastWeek: { start: lastWeekStart, end: thisWeekStart },
    thisMonth: { start: thisMonthStart, end: now },
    last7DaysStart,
  };
}
