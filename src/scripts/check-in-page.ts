import {
  beijingToday, dayNumber, isDate, lastDay, plusDays, TOTAL_DAYS, type CalendarRecords,
} from '../lib/check-in';

function element<T extends HTMLElement = HTMLElement>(id: string) {
  return document.getElementById(id) as T;
}

const page = document.querySelector<HTMLElement>('[data-calendar]');
const { start, days }: CalendarRecords = JSON.parse(page?.dataset.calendar ?? '{"start":null,"days":{}}');
const end = start ? lastDay(start) : null;
const requested = new URLSearchParams(location.search).get('date');
const calendarDays = element('calendar-days');
const previousMonth = element<HTMLButtonElement>('previous-month');
const currentMonth = element<HTMLButtonElement>('current-month');
const nextMonth = element<HTMLButtonElement>('next-month');
const habits = element('day-habits');
const dateElement = element<HTMLTimeElement>('selected-date');

let today = beijingToday();
let selected = isDate(requested) && available(requested) ? requested : defaultSelection();
let month = firstOfMonth(selected);

function available(date: string) {
  return start !== null && end !== null && date >= start && date <= end && date <= today;
}

function defaultSelection() {
  return end && end < today ? end : today;
}

function firstOfMonth(date: string) {
  return `${date.slice(0, 7)}-01`;
}

function moveMonth(date: string, months: number) {
  const utcDate = new Date(`${date}T00:00:00Z`);
  utcDate.setUTCMonth(utcDate.getUTCMonth() + months);
  return utcDate.toISOString().slice(0, 10);
}

function renderDay() {
  const elapsed = start ? dayNumber(today) - dayNumber(start) : 0;
  const remaining = Math.min(TOTAL_DAYS, Math.max(0, TOTAL_DAYS - elapsed));
  const position = elapsed < 0 ? '尚未开始' : remaining === 0 ? '一万天已结束' : `第 ${elapsed + 1} 天`;
  element('remaining-days').textContent = remaining.toLocaleString('zh-CN');
  element('day-position').textContent = start ? `${position} · 起始于 ${start}` : '记录开始后计算倒计时';
  currentMonth.textContent = remaining === 0 ? '最后一天' : '今天';

  element('check-in-title').textContent = selected === today ? '今日签到' : '签到记录';
  dateElement.dateTime = selected;
  dateElement.textContent = selected.replaceAll('-', '.');
  const completed = available(selected) ? days[selected] : undefined;
  element('check-in-status').textContent = completed ? `已记录 ${completed.length}/${habits.children.length}` : '';
  habits.hidden = !completed;
  const empty = element('no-check-in');
  empty.hidden = completed !== undefined;
  empty.textContent = !start
    ? '还没有发布签到记录。'
    : today < start ? `从 ${start} 开始记录。` : '这一天还没有签到记录。';

  if (!completed) return;
  for (const item of habits.querySelectorAll<HTMLElement>('[data-habit]')) {
    const checked = completed.some((habit) => habit === item.dataset.habit);
    item.classList.toggle('habit-done', checked);
    const status = item.querySelector('[data-habit-status]');
    if (status) status.textContent = checked ? '已完成' : '未勾选';
  }
}

function renderMonth() {
  const [year, monthNumber] = month.split('-');
  element('calendar-month').textContent = `${year} 年 ${Number(monthNumber)} 月`;
  const first = new Date(`${month}T00:00:00Z`);
  const following = moveMonth(month, 1);
  const leading = (first.getUTCDay() + 6) % 7;
  const count = dayNumber(following) - dayNumber(month);
  previousMonth.disabled = !start || month <= firstOfMonth(start);
  nextMonth.disabled = !end || month >= firstOfMonth(defaultSelection());

  const cells = document.createDocumentFragment();
  for (let index = 0; index < leading; index++) {
    const blank = document.createElement('span');
    blank.setAttribute('aria-hidden', 'true');
    cells.append(blank);
  }

  for (let index = 0; index < count; index++) {
    const date = plusDays(month, index);
    const enabled = available(date);
    const recorded = enabled && Object.hasOwn(days, date);
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = String(index + 1);
    button.dataset.date = date;
    button.setAttribute('aria-label', `${date}${recorded ? '，已记录' : ''}`);
    button.setAttribute('aria-pressed', String(enabled && date === selected));
    if (date === today) button.setAttribute('aria-current', 'date');
    if (recorded) button.classList.add('recorded');
    button.disabled = !enabled;
    cells.append(button);
  }
  calendarDays.replaceChildren(cells);
}

function openDate(date: string, focus = false) {
  selected = date;
  month = firstOfMonth(date);
  renderDay();
  renderMonth();
  if (focus) calendarDays.querySelector<HTMLButtonElement>(`[data-date="${date}"]`)?.focus();
}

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

currentMonth.addEventListener('click', () => openDate(defaultSelection()));

document.addEventListener('visibilitychange', () => {
  const current = beijingToday();
  if (document.visibilityState === 'visible' && current !== today) {
    today = current;
    openDate(defaultSelection());
  }
});

renderDay();
renderMonth();
