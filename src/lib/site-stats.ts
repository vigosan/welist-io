export type StatsDay = { date: string; lists: number };

export type StatsWeek = { week: string; lists: number };

const DAY_MS = 86_400_000;

const dateOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);

const shift = (date: string, days: number) =>
  dateOf(Date.parse(date) + days * DAY_MS);

const mondayOf = (date: string) =>
  shift(date, -((new Date(date).getUTCDay() + 6) % 7));

export const today = () => dateOf(Date.now());

const sumAfter = (days: StatsDay[], date: string) =>
  days.filter((d) => d.date > date).reduce((sum, d) => sum + d.lists, 0);

export function createdInLast(days: StatsDay[], n: number, now: string) {
  return sumAfter(days, shift(now, -n)) - sumAfter(days, now);
}

export function growth(
  days: StatsDay[],
  total: number,
  n: number,
  now: string
) {
  return Array.from(
    { length: n },
    (_, i) => total - sumAfter(days, shift(now, i - n + 1))
  );
}

export const partialWeek = (week: string, first: string, last: string) =>
  week < first || shift(week, 6) > last;

export function weekly(days: StatsDay[], now: string): StatsWeek[] {
  if (days.length === 0) return [];
  const weeks: StatsWeek[] = [];
  for (let week = mondayOf(days[0].date); week <= now; week = shift(week, 7)) {
    const end = shift(week, 7);
    const lists = days
      .filter((d) => d.date >= week && d.date < end)
      .reduce((sum, d) => sum + d.lists, 0);
    weeks.push({ week, lists });
  }
  return weeks;
}
