export const PART_IDS = [0, 1, 2, 3, 4] as const;

export type PartId = (typeof PART_IDS)[number];

export type ChapterMeta = {
  title: string;
  slug: string;
  part: PartId;
  order: number;
  filePath: string;
};

export type TocItem = {
  id: string;
  text: string;
  level: 2 | 3;
};

export type SelfCheckQuestion = {
  number: number;
  question: string;
  answer: string | null;
};

export type Chapter = ChapterMeta & {
  body: string;
  toc: TocItem[];
  selfCheck: SelfCheckQuestion[];
};

export type CoursePart = {
  id: PartId;
  label: string;
  description: string;
  chapters: ChapterMeta[];
};

export const PARTS: Record<
  PartId,
  { label: string; shortLabel: string; description: string }
> = {
  0: {
    label: "Введение",
    shortLabel: "Введение",
    description:
      "Как устроено собеседование и в каком порядке читать главы курса.",
  },
  1: {
    label: "Часть 1. Операционная система и место приложения",
    shortLabel: "Часть 1",
    description:
      "Процесс, песочница, исполнение кода, память, Binder, компоненты, жизненный цикл, targetSdk и правила версий Android.",
  },
  2: {
    label: "Часть 2. Архитектура приложения",
    shortLabel: "Часть 2",
    description:
      "Слои, состояние, корутины, Compose, навигация, данные, модули, тесты и требования к работе агента.",
  },
  3: {
    label: "Часть 3. Работа с агентами",
    shortLabel: "Часть 3",
    description:
      "Постановка задач, автономность, проверка результата и типичные срывы.",
  },
  4: {
    label: "Часть 4. Практика",
    shortLabel: "Часть 4",
    description:
      "30-минутное задание, критерии приёмки и тренировочные вопросы.",
  },
};

export const PLACEHOLDER_SLUG = "__placeholder__";

export function chapterCountLabel(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} глава`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} главы`;
  }
  return `${count} глав`;
}
