import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import source from '../../check-ins.md?raw';
import { HABITS, isDate, lastDay, type CalendarRecords, type Habit } from './check-in';

const tree = unified().use(remarkParse).use(remarkGfm).parse(source);
const days: CalendarRecords['days'] = {};
const dates = new Set<string>();
let currentDate: string | null = null;
let seenHabits = new Set<Habit>();
let configuredStart: string | null = null;
let hasStartLine = false;

function invalid(message: string): never {
  throw new Error(`check-ins.md: ${message}`);
}

for (const node of tree.children) {
  if (node.type === 'paragraph' && node.children[0]?.type === 'text') {
    const start = node.children[0].value.match(/^起始日\s*[:：]\s*(.*)$/);
    if (start) {
      if (hasStartLine) invalid('起始日只能填写一次。');
      if (node.children.length !== 1 || (start[1] !== '' && !isDate(start[1]))) {
        invalid('起始日请使用 YYYY-MM-DD。');
      }
      hasStartLine = true;
      configuredStart = start[1] || null;
    }
  }

  if (node.type === 'heading' && node.depth <= 2) {
    currentDate = null;
    const text = node.children[0];
    if (node.depth !== 2 || node.children.length !== 1 || text?.type !== 'text') continue;
    const date = text.value.trim();
    if (!/^\d{4}-/.test(date)) continue;
    if (!isDate(date)) invalid(`日期「${date}」无效，请使用 YYYY-MM-DD。`);
    if (dates.has(date)) invalid(`日期 ${date} 重复。`);
    dates.add(date);
    currentDate = date;
    seenHabits = new Set();
  }

  if (node.type !== 'list' || !currentDate) continue;
  for (const item of node.children) {
    if (typeof item.checked !== 'boolean') continue;
    const paragraph = item.children[0];
    const text = paragraph?.type === 'paragraph' ? paragraph.children[0] : null;
    const label = text?.type === 'text' ? text.value.trim() : '';
    const habit = HABITS.find(({ label: name }) => name === label);
    if (!habit) invalid(`${currentDate} 有未知的签到项目「${label}」。`);
    if (seenHabits.has(habit.id)) invalid(`${currentDate} 的签到项目「${label}」重复。`);
    seenHabits.add(habit.id);
    const completed = days[currentDate] ??= [];
    if (item.checked) completed.push(habit.id);
  }
}

const recorded = Object.keys(days).sort();
const start = configuredStart ?? recorded[0] ?? null;
if (start) {
  const end = lastDay(start);
  if (!isDate(end)) invalid('起始日太晚，无法生成一万天的日期范围。');
  for (const date of recorded) {
    if (date < start || date > end) invalid(`${date} 不在 ${start} 至 ${end} 的范围内。`);
  }
}

export const calendar: CalendarRecords = { start, days };
