import { getCollection } from 'astro:content';

export function sitePath(path = '') {
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;
}

export function formatDate(date: Date | string) {
  const day = date instanceof Date ? date.toISOString().slice(0, 10) : date;
  return day.replaceAll('-', '.');
}

export function articlePath(id: string) {
  return sitePath(`article/${id}/`);
}

export function tagPath(tag: string) {
  return sitePath(`article/tag/${encodeURIComponent(tag)}/`);
}

export async function listArticles() {
  const entries = await getCollection('article', ({ data }) => !data.draft);
  return entries.sort((first, second) => second.data.date.getTime() - first.data.date.getTime());
}

export async function listDiary() {
  const entries = await getCollection('diary', ({ data }) => !data.draft);
  return entries.sort((first, second) => second.id.localeCompare(first.id));
}
