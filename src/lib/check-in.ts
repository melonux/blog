export const TOTAL_DAYS = 10_000;
export const STORAGE_KEY = 'bianye.check-in.v1';
export const EARLIEST_START = '1900-01-01';

export const HABITS = [
  { id: 'exercise', label: '运动' },
  { id: 'sleep', label: '早睡' },
  { id: 'math', label: '数学' },
  { id: 'writing', label: '写作' },
  { id: 'family', label: '家人' },
] as const;

export type Habit = typeof HABITS[number]['id'];

export interface CheckIn {
  version: 1;
  start: string;
  timeZone: string;
  days: Record<string, Habit[]>;
}

const DAY_MS = 86_400_000;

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

export function todayIn(timeZone: string) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = Object.fromEntries(formatter.formatToParts().map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function lastDay(start: string) {
  return plusDays(start, TOTAL_DAYS - 1);
}

export function canCheckIn(date: string, start: string, today: string) {
  return date >= start && date <= today && date <= lastDay(start);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseCheckIn(text: string): CheckIn {
  const value: unknown = JSON.parse(text);
  if (!isRecord(value) || value.version !== 1 || !isDate(value.start)
    || value.start < EARLIEST_START || typeof value.timeZone !== 'string' || !isRecord(value.days)) {
    throw new Error('备份格式不正确。');
  }
  const { start, timeZone } = value;
  if (start > todayIn(timeZone)) throw new Error('备份中的起始日还未到达。');
  const end = lastDay(start);
  const days: CheckIn['days'] = {};

  for (const [date, habits] of Object.entries(value.days)) {
    if (!isDate(date) || date < start || date > end || !Array.isArray(habits)) {
      throw new Error('备份中有无效的签到日期或项目。');
    }
    const checked = HABITS.filter(({ id }) => habits.includes(id)).map(({ id }) => id);
    if (checked.length !== habits.length) throw new Error('备份中有无效的签到项目。');
    days[date] = checked;
  }

  return { version: 1, start, timeZone, days };
}

export function readCheckIn() {
  const text = localStorage.getItem(STORAGE_KEY);
  return text === null ? null : parseCheckIn(text);
}

export function writeCheckIn(state: CheckIn) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
