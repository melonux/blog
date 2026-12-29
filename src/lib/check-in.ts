export const TOTAL_DAYS = 10_000;

export const HABITS = [
  { id: 'exercise', label: '运动' },
  { id: 'sleep', label: '早睡' },
  { id: 'math', label: '数学' },
  { id: 'writing', label: '写作' },
  { id: 'family', label: '家人' },
] as const;

export type Habit = typeof HABITS[number]['id'];

export interface CalendarRecords {
  start: string | null;
  days: Record<string, Habit[]>;
}

const DAY_MS = 86_400_000;
const beijingDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function dayNumber(date: string) {
  return Date.parse(`${date}T00:00:00Z`) / DAY_MS;
}

export function plusDays(date: string, days: number) {
  return new Date((dayNumber(date) + days) * DAY_MS).toISOString().slice(0, 10);
}

export function isDate(value: unknown): value is string {
  return typeof value === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && Number.isFinite(dayNumber(value))
    && plusDays(value, 0) === value;
}

export function beijingToday() {
  const parts = Object.fromEntries(beijingDate.formatToParts().map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function lastDay(start: string) {
  return plusDays(start, TOTAL_DAYS - 1);
}
