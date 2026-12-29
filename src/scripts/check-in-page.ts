import {
  canCheckIn, dayNumber, EARLIEST_START, HABITS, isDate, lastDay,
  parseCheckIn, plusDays, readCheckIn, todayIn, TOTAL_DAYS, writeCheckIn,
  type CheckIn, type Habit,
} from '../lib/check-in';

function element<T extends HTMLElement = HTMLElement>(id: string) {
  return document.getElementById(id) as T;
}

const startForm = element<HTMLFormElement>('start-form');
const startInput = element<HTMLInputElement>('start-date');
const checkInForm = element<HTMLFormElement>('check-in-form');
const checkInStatus = element('check-in-status');
const checkInFeedback = element('check-in-feedback');
const calendarDays = element('calendar-days');
const previousMonth = element<HTMLButtonElement>('previous-month');
const currentMonth = element<HTMLButtonElement>('current-month');
const nextMonth = element<HTMLButtonElement>('next-month');
const exportButton = element<HTMLButtonElement>('export-check-in');
const importInput = element<HTMLInputElement>('import-check-in');
const backupFeedback = element('backup-feedback');
const deviceTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const drafts = new Map<string, Habit[]>();
const requestedDate = new URLSearchParams(location.search).get('date');

let state: CheckIn | null = null;
let today = todayIn(deviceTimeZone);
let selected = today;
let month = firstOfMonth(today);

function firstOfMonth(date: string) {
  return `${date.slice(0, 7)}-01`;
}

function moveMonth(date: string, months: number) {
  const utcDate = new Date(`${date}T00:00:00Z`);
  utcDate.setUTCMonth(utcDate.getUTCMonth() + months);
  return utcDate.toISOString().slice(0, 10);
}

function defaultSelection() {
  if (!state) return today;
  const end = lastDay(state.start);
  return today > end ? end : today;
}

function checkedHabits() {
  const values = new FormData(checkInForm).getAll('habit');
  return HABITS.filter(({ id }) => values.includes(id)).map(({ id }) => id);
}

function renderDay() {
  startForm.hidden = state !== null;
  checkInForm.hidden = state === null;
  exportButton.disabled = state === null;
  if (!state) return;

  const elapsed = dayNumber(today) - dayNumber(state.start);
  const remaining = Math.min(TOTAL_DAYS, Math.max(0, TOTAL_DAYS - elapsed));
  element('remaining-days').textContent = remaining.toLocaleString('zh-CN');
  currentMonth.textContent = remaining === 0 ? '最后一天' : '今天';
  const position = remaining === 0 ? '一万天已结束' : `第 ${Math.max(1, elapsed + 1).toLocaleString('zh-CN')} 天`;
  element('day-position').textContent = `${position} · 起始于 ${state.start}`;
  element('check-in-title').textContent = selected === today ? '今日签到' : '补填签到';
  const date = element<HTMLTimeElement>('selected-date');
  date.dateTime = selected;
  date.textContent = selected.replaceAll('-', '.');

  const saved = state.days[selected];
  const values = drafts.get(selected) ?? saved ?? [];
  for (const input of checkInForm.querySelectorAll<HTMLInputElement>('input[type=checkbox]')) {
    input.checked = values.some((habit) => habit === input.value);
  }
  checkInStatus.textContent = drafts.has(selected)
    ? '待保存'
    : saved ? `已记录 ${saved.length}/${HABITS.length}` : '未记录';
}

function renderMonth() {
  const [year, monthNumber] = month.split('-');
  element('calendar-month').textContent = `${year} 年 ${Number(monthNumber)} 月`;
  const first = new Date(`${month}T00:00:00Z`);
  const following = moveMonth(month, 1);
  const leading = (first.getUTCDay() + 6) % 7;
  const count = dayNumber(following) - dayNumber(month);
  previousMonth.disabled = !state || month <= firstOfMonth(state.start);
  nextMonth.disabled = !state || month >= firstOfMonth(lastDay(state.start));

  const cells = document.createDocumentFragment();
  for (let index = 0; index < leading; index++) {
    const blank = document.createElement('span');
    blank.setAttribute('aria-hidden', 'true');
    cells.append(blank);
  }

  for (let index = 0; index < count; index++) {
    const date = plusDays(month, index);
    const recorded = state !== null && Object.hasOwn(state.days, date);
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = String(index + 1);
    button.dataset.date = date;
    button.setAttribute('aria-label', `${date}${recorded ? '，已记录' : ''}`);
    button.setAttribute('aria-pressed', String(state !== null && date === selected));
    if (date === today) button.setAttribute('aria-current', 'date');
    if (recorded) button.classList.add('recorded');
    button.disabled = state === null || !canCheckIn(date, state.start, today);
    cells.append(button);
  }
  calendarDays.replaceChildren(cells);
}

function openDate(date: string, focus = false) {
  selected = date;
  month = firstOfMonth(date);
  checkInFeedback.textContent = '';
  renderDay();
  renderMonth();
  if (focus) calendarDays.querySelector<HTMLButtonElement>(`[data-date="${date}"]`)?.focus();
}

function load() {
  try {
    state = readCheckIn();
    today = todayIn(state?.timeZone ?? deviceTimeZone);
    startInput.max = today;
    startInput.value = today;
    const date = state && isDate(requestedDate) && canCheckIn(requestedDate, state.start, today)
      ? requestedDate
      : defaultSelection();
    openDate(date);
  } catch {
    renderMonth();
    checkInFeedback.textContent = '无法读取浏览器中的签到记录。请检查浏览器的存储权限。';
  }
}

startForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const start = startInput.value;
  if (!isDate(start) || start < EARLIEST_START || start > today) return;
  try {
    const existing = readCheckIn();
    const next: CheckIn = existing ?? { version: 1, start, timeZone: deviceTimeZone, days: {} };
    if (!existing) writeCheckIn(next);
    state = next;
    openDate(defaultSelection());
    checkInForm.querySelector('input')?.focus();
  } catch {
    checkInFeedback.textContent = '无法保存起始日。请检查浏览器的存储权限。';
  }
});

checkInForm.addEventListener('change', () => {
  drafts.set(selected, checkedHabits());
  checkInStatus.textContent = '待保存';
  checkInFeedback.textContent = '';
});

checkInForm.addEventListener('submit', (event) => {
  event.preventDefault();
  try {
    const latest = readCheckIn();
    if (!latest || !canCheckIn(selected, latest.start, todayIn(latest.timeZone))) return;
    const next = { ...latest, days: { ...latest.days, [selected]: checkedHabits() } };
    writeCheckIn(next);
    state = next;
    drafts.delete(selected);
    renderDay();
    renderMonth();
    checkInFeedback.textContent = '签到已保存。';
  } catch {
    checkInFeedback.textContent = '签到未保存。请检查浏览器的存储权限后重试。';
  }
});

calendarDays.addEventListener('click', (event) => {
  if (!(event.target instanceof HTMLButtonElement) || event.target.disabled) return;
  const date = event.target.dataset.date;
  if (date) openDate(date, true);
});

previousMonth.addEventListener('click', () => {
  month = moveMonth(month, -1);
  renderMonth();
});

nextMonth.addEventListener('click', () => {
  month = moveMonth(month, 1);
  renderMonth();
});

currentMonth.addEventListener('click', () => {
  openDate(defaultSelection());
});

exportButton.addEventListener('click', () => {
  try {
    const latest = readCheckIn();
    if (!latest) return;
    const blob = new Blob([JSON.stringify(latest, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bianye-calendar-${today}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    backupFeedback.textContent = '已生成备份。';
  } catch {
    backupFeedback.textContent = '无法下载备份。请检查浏览器的存储权限。';
  }
});

importInput.addEventListener('change', async () => {
  const file = importInput.files?.[0];
  if (!file) return;
  importInput.value = '';

  try {
    if (file.size > 4_000_000) throw new Error('文件过大。');
    const backup = parseCheckIn(await file.text());
    const latest = readCheckIn();
    if (latest && (latest.start !== backup.start || latest.timeZone !== backup.timeZone)) {
      backupFeedback.textContent = '这份备份的起始日或时区与当前日历不同。可在一个新的浏览器配置中恢复。';
      return;
    }
    const next = { ...backup, days: { ...backup.days, ...latest?.days } };
    writeCheckIn(next);
    state = next;
    today = todayIn(next.timeZone);
    openDate(defaultSelection());
    const added = Object.keys(next.days).length - Object.keys(latest?.days ?? {}).length;
    backupFeedback.textContent = `已恢复 ${added} 天的记录。同日期已有的记录已保留。`;
  } catch {
    backupFeedback.textContent = '恢复失败。请选择有效的「一万天」JSON 备份，并检查浏览器的存储权限。';
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  const current = todayIn(state?.timeZone ?? deviceTimeZone);
  if (current === today) return;
  today = current;
  startInput.max = today;
  if (!state) startInput.value = today;
  openDate(defaultSelection());
});

load();
