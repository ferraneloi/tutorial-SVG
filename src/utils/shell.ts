/**
 * Adapter between the common BaseLayout and this course's storage
 * (language, theme, progress, student name and teacher mode).
 */
import { CHAPTERS } from '../data/chapters';
import { getProgress, saveProgress } from './progress';

export type Lang = 'ca' | 'es';
export const LANG_STORAGE = 'svg_lang';
export const THEME_STORAGE = { key: 'svg_theme', field: null as string | null };
export const PROGRESS_EVENTS = ['progressupdate'];
const TEACHER_KEY = 'svg_teacher_mode';
const STUDENT_KEY = 'svg_student_name';
const TEACHER_PASSWORD = 'master123';

export function readLang(): Lang {
  try {
    const v = localStorage.getItem(LANG_STORAGE);
    if (v === 'ca' || v === 'es') return v;
  } catch { /* ignore */ }
  return 'ca'; // default language of the courses
}
export function writeLang(lang: Lang) {
  try { localStorage.setItem(LANG_STORAGE, lang); } catch { /* ignore */ }
}
export function writeTheme(theme: 'light' | 'dark') {
  try { localStorage.setItem('svg_theme', theme); } catch { /* ignore */ }
  const p = getProgress();
  p.theme = theme;
  saveProgress(p);
}

export function getStats() {
  const p = getProgress();
  let exDone = 0;
  Object.values(p.chapters).forEach((c) => {
    exDone += Object.values(c.exercises || {}).filter((e) => e.completed).length;
  });
  return {
    points: p.totalPoints || 0,
    exDone,
    exTotal: CHAPTERS.reduce((n, c) => n + c.exerciseCount, 0),
    chDone: Object.values(p.chapters).filter((c) => c.completed).length,
    chTotal: CHAPTERS.length,
  };
}

export function isTeacher(): boolean {
  try { return localStorage.getItem(TEACHER_KEY) === 'true'; } catch { return false; }
}
export function setTeacher(on: boolean) {
  try { on ? localStorage.setItem(TEACHER_KEY, 'true') : localStorage.removeItem(TEACHER_KEY); } catch { /* ignore */ }
}
export async function checkTeacherPassword(pwd: string): Promise<boolean> {
  return pwd === TEACHER_PASSWORD;
}

export function getStudent(): string {
  try { return localStorage.getItem(STUDENT_KEY) || ''; } catch { return ''; }
}
export function setStudent(name: string) {
  try { name.trim() ? localStorage.setItem(STUDENT_KEY, name.trim()) : localStorage.removeItem(STUDENT_KEY); } catch { /* ignore */ }
}
