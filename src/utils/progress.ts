import { CHAPTERS, getNextChapter } from '../data/chapters';

export interface ExerciseProgress {
  completed: boolean;
  score: number;
  hintsUsed: number;
  solutionViewed: boolean;
  attempts: number;
}

export interface ChapterProgress {
  unlocked: boolean;
  completed: boolean;
  exercises: Record<string, ExerciseProgress>;
}

export interface UserProgress {
  chapters: Record<string, ChapterProgress>;
  totalPoints: number;
  streak: number;
  bestStreak: number;
  totalExercises: number;
  correctExercises: number;
  lastPosition: { chapterId: string; exerciseId: string } | null;
  badges: string[];
  theme: 'dark' | 'light';
  lang: 'ca' | 'es';
}

const DEFAULT_PROGRESS: UserProgress = {
  chapters: {},
  totalPoints: 0,
  streak: 0,
  bestStreak: 0,
  totalExercises: 0,
  correctExercises: 0,
  lastPosition: null,
  badges: [],
  theme: 'light',
  lang: 'ca',
};

const STORAGE_KEY = 'svg_progress';
const TEACHER_KEY = 'svg_teacher_mode';
const STUDENT_KEY = 'svg_student_name';

export function getProgress(): UserProgress {
  if (typeof window === 'undefined') return { ...DEFAULT_PROGRESS };
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(stored) as Partial<UserProgress>;
    return { ...DEFAULT_PROGRESS, ...parsed };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    window.dispatchEvent(new CustomEvent('progressupdate'));
  } catch {
    // localStorage may fail if quota exceeded
  }
}

export function isTeacherMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(TEACHER_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setTeacherMode(active: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (active) {
      localStorage.setItem(TEACHER_KEY, 'true');
    } else {
      localStorage.removeItem(TEACHER_KEY);
    }
    window.dispatchEvent(new CustomEvent('teacher-mode-changed', { detail: { active } }));
  } catch {
    // localStorage unavailable
  }
}

export function getStudentName(): string {
  if (typeof window === 'undefined') return '';
  try {
    return localStorage.getItem(STUDENT_KEY) || '';
  } catch {
    return '';
  }
}

export function setStudentName(name: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (name.trim()) {
      localStorage.setItem(STUDENT_KEY, name.trim());
    } else {
      localStorage.removeItem(STUDENT_KEY);
    }
    window.dispatchEvent(new CustomEvent('student-name-changed', { detail: { name: name.trim() } }));
  } catch {
    // localStorage unavailable
  }
}

export function isChapterAccessible(chapterId: string): boolean {
  if (chapterId === 'ch1') return true;
  if (isTeacherMode()) return true;

  const progress = getProgress();
  const ch = CHAPTERS.find((c) => c.id === chapterId);
  if (!ch) return false;

  // If chapter is already completed, it's accessible
  if (progress.chapters[chapterId]?.completed) return true;

  // Strictly sequential: previous chapter must be completed
  const prevChapter = CHAPTERS.find((c) => c.number === ch.number - 1);
  if (!prevChapter) return false;
  return progress.chapters[prevChapter.id]?.completed === true;
}

export function getChapterProgress(chapterId: string): ChapterProgress {
  const progress = getProgress();
  const accessible = isChapterAccessible(chapterId);
  const chData = progress.chapters[chapterId];
  return (
    chData ?? {
      unlocked: accessible,
      completed: false,
      exercises: {},
    }
  );
}

export function getExerciseProgress(chapterId: string, exerciseId: string): ExerciseProgress {
  const chapterProg = getChapterProgress(chapterId);
  return (
    chapterProg.exercises[exerciseId] ?? {
      completed: false,
      score: 0,
      hintsUsed: 0,
      solutionViewed: false,
      attempts: 0,
    }
  );
}

export function completeExercise(
  chapterId: string,
  exerciseId: string,
  score: number,
  hintsUsed: number,
  solutionViewed: boolean
): void {
  const progress = getProgress();
  const accessible = isChapterAccessible(chapterId);

  if (!progress.chapters[chapterId]) {
    progress.chapters[chapterId] = {
      unlocked: accessible,
      completed: false,
      exercises: {},
    };
  }

  const prevExercise = progress.chapters[chapterId].exercises[exerciseId];
  const wasCompleted = prevExercise?.completed ?? false;

  progress.chapters[chapterId].exercises[exerciseId] = {
    completed: true,
    score: Math.max(score, prevExercise?.score ?? 0),
    hintsUsed,
    solutionViewed,
    attempts: prevExercise?.attempts ?? 1,
  };

  if (!wasCompleted) {
    progress.totalPoints += score;
    progress.streak++;
    if (progress.streak > progress.bestStreak) {
      progress.bestStreak = progress.streak;
    }
  }

  // Check if all exercises of this chapter are completed
  const ch = CHAPTERS.find((c) => c.id === chapterId);
  if (ch) {
    const completedCount = Object.values(progress.chapters[chapterId].exercises).filter(
      (e) => e.completed
    ).length;
    if (completedCount >= ch.exerciseCount) {
      progress.chapters[chapterId].completed = true;
      const nextCh = getNextChapter(chapterId);
      if (nextCh) {
        if (!progress.chapters[nextCh.id]) {
          progress.chapters[nextCh.id] = {
            unlocked: true,
            completed: false,
            exercises: {},
          };
        } else {
          progress.chapters[nextCh.id].unlocked = true;
        }
      }
    }
  }

  progress.lastPosition = { chapterId, exerciseId };
  saveProgress(progress);
  checkBadges(progress);
}

/**
 * Records one "check" of an exercise. Accuracy = correct checks / total checks;
 * a wrong answer resets the streak.
 */
export function recordAttempt(chapterId: string, exerciseId: string, correct = false): void {
  const progress = getProgress();
  const accessible = isChapterAccessible(chapterId);

  if (!progress.chapters[chapterId]) {
    progress.chapters[chapterId] = { unlocked: accessible, completed: false, exercises: {} };
  }

  if (!progress.chapters[chapterId].exercises[exerciseId]) {
    progress.chapters[chapterId].exercises[exerciseId] = {
      completed: false,
      score: 0,
      hintsUsed: 0,
      solutionViewed: false,
      attempts: 0,
    };
  }

  progress.chapters[chapterId].exercises[exerciseId].attempts++;
  progress.totalExercises = (progress.totalExercises || 0) + 1;
  if (correct) {
    progress.correctExercises = (progress.correctExercises || 0) + 1;
  } else {
    progress.streak = 0;
  }
  saveProgress(progress);
}

export function setTheme(theme: 'dark' | 'light'): void {
  if (typeof window === 'undefined') return;
  const progress = getProgress();
  progress.theme = theme;
  saveProgress(progress);
}

export function resetProgress(): void {
  if (typeof window === 'undefined') return;
  const progress = getProgress();
  const theme = progress.theme;
  const lang = progress.lang;
  const reset: UserProgress = { ...DEFAULT_PROGRESS, theme, lang };
  saveProgress(reset);
}

function checkBadges(progress: UserProgress): void {
  const badges = new Set(progress.badges);

  if (progress.totalExercises >= 1) badges.add('vector_novice');
  if (progress.chapters['ch2']?.completed) badges.add('rect_master');
  if (progress.chapters['ch3']?.completed) badges.add('circle_expert');
  if (progress.chapters['ch5']?.completed) badges.add('polygon_pro');
  if (progress.chapters['ch8']?.completed) badges.add('path_wizard');
  if (progress.chapters['ch9']?.completed) badges.add('curve_artist');
  if (progress.chapters['ch11']?.completed) badges.add('gradient_guru');

  const completedChaptersCount = Object.values(progress.chapters).filter((c) => c.completed).length;
  if (completedChaptersCount >= 6) badges.add('svg_ninja');
  if (completedChaptersCount >= 12) badges.add('svg_grandmaster');

  if (progress.streak >= 3) badges.add('streak_3');
  if (progress.streak >= 7) badges.add('streak_7');

  progress.badges = Array.from(badges);
  saveProgress(progress);
}
