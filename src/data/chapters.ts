export interface Chapter {
  id: string;
  number: number;
  titleKey: string;
  descriptionKey: string;
  objectiveKey: string;
  icon: string;
  color: string;
  exerciseCount: number;
  unlockedByDefault: boolean;
}

export const CHAPTERS: Chapter[] = [
  {
    id: 'ch1',
    number: 1,
    titleKey: 'ch1.title',
    descriptionKey: 'ch1.description',
    objectiveKey: 'ch1.objective',
    icon: '📐',
    color: '#6366f1',
    exerciseCount: 4,
    unlockedByDefault: true,
  },
  {
    id: 'ch2',
    number: 2,
    titleKey: 'ch2.title',
    descriptionKey: 'ch2.description',
    objectiveKey: 'ch2.objective',
    icon: '⬛',
    color: '#8b5cf6',
    exerciseCount: 4,
    unlockedByDefault: false,
  },
  {
    id: 'ch3',
    number: 3,
    titleKey: 'ch3.title',
    descriptionKey: 'ch3.description',
    objectiveKey: 'ch3.objective',
    icon: '⚪',
    color: '#a855f7',
    exerciseCount: 4,
    unlockedByDefault: false,
  },
  {
    id: 'ch4',
    number: 4,
    titleKey: 'ch4.title',
    descriptionKey: 'ch4.description',
    objectiveKey: 'ch4.objective',
    icon: '📏',
    color: '#06b6d4',
    exerciseCount: 4,
    unlockedByDefault: false,
  },
  {
    id: 'ch5',
    number: 5,
    titleKey: 'ch5.title',
    descriptionKey: 'ch5.description',
    objectiveKey: 'ch5.objective',
    icon: '⭐',
    color: '#10b981',
    exerciseCount: 4,
    unlockedByDefault: false,
  },
  {
    id: 'ch6',
    number: 6,
    titleKey: 'ch6.title',
    descriptionKey: 'ch6.description',
    objectiveKey: 'ch6.objective',
    icon: '🎨',
    color: '#f59e0b',
    exerciseCount: 4,
    unlockedByDefault: false,
  },
  {
    id: 'ch7',
    number: 7,
    titleKey: 'ch7.title',
    descriptionKey: 'ch7.description',
    objectiveKey: 'ch7.objective',
    icon: '🔤',
    color: '#ef4444',
    exerciseCount: 4,
    unlockedByDefault: false,
  },
  {
    id: 'ch8',
    number: 8,
    titleKey: 'ch8.title',
    descriptionKey: 'ch8.description',
    objectiveKey: 'ch8.objective',
    icon: '⚡',
    color: '#ec4899',
    exerciseCount: 4,
    unlockedByDefault: false,
  },
  {
    id: 'ch9',
    number: 9,
    titleKey: 'ch9.title',
    descriptionKey: 'ch9.description',
    objectiveKey: 'ch9.objective',
    icon: '〰️',
    color: '#14b8a6',
    exerciseCount: 4,
    unlockedByDefault: false,
  },
  {
    id: 'ch10',
    number: 10,
    titleKey: 'ch10.title',
    descriptionKey: 'ch10.description',
    objectiveKey: 'ch10.objective',
    icon: '📦',
    color: '#f97316',
    exerciseCount: 4,
    unlockedByDefault: false,
  },
  {
    id: 'ch11',
    number: 11,
    titleKey: 'ch11.title',
    descriptionKey: 'ch11.description',
    objectiveKey: 'ch11.objective',
    icon: '🌈',
    color: '#84cc16',
    exerciseCount: 4,
    unlockedByDefault: false,
  },
  {
    id: 'ch12',
    number: 12,
    titleKey: 'ch12.title',
    descriptionKey: 'ch12.description',
    objectiveKey: 'ch12.objective',
    icon: '🚀',
    color: '#fbbf24',
    exerciseCount: 3,
    unlockedByDefault: false,
  },
];

export function getChapter(id: string): Chapter | undefined {
  return CHAPTERS.find((c) => c.id === id);
}

export function getNextChapter(id: string): Chapter | undefined {
  const idx = CHAPTERS.findIndex((c) => c.id === id);
  return idx >= 0 && idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : undefined;
}

export function getPrevChapter(id: string): Chapter | undefined {
  const idx = CHAPTERS.findIndex((c) => c.id === id);
  return idx > 0 ? CHAPTERS[idx - 1] : undefined;
}
