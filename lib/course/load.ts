import "server-only";

import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

import matter from "gray-matter";

import { extractToc, splitSelfCheck, stripLeadingTitleHeading } from "./parse";
import {
  PART_IDS,
  PARTS,
  type Chapter,
  type ChapterMeta,
  type CoursePart,
  type PartId,
} from "./types";

const CONTENT_DIR = path.join(process.cwd(), "content");
const INTRO_FILE = "00-vvedenie.md";
const PART_DIRS: Record<Exclude<PartId, 0>, string> = {
  1: "01-os",
  2: "02-arch",
  3: "03-agents",
  4: "04-practice",
};
const SLUG_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

export async function listChapters(): Promise<ChapterMeta[]> {
  return readChapterIndex();
}

export async function getChapter(slug: string): Promise<Chapter | null> {
  if (!SLUG_RE.test(slug)) return null;

  const chapters = await readChapterIndex();
  const meta = chapters.find((chapter) => chapter.slug === slug);
  if (!meta) return null;

  const raw = await readTextFile(meta.filePath);
  if (raw === null) return null;

  const parsed = parseChapterFile(raw, meta.filePath);
  if (!parsed) return null;

  const { body, selfCheck } = splitSelfCheck(parsed.markdown);
  const displayBody = stripLeadingTitleHeading(body, parsed.meta.title);
  const tocSource = selfCheck.length
    ? `${displayBody}\n\n## Самопроверка\n${selfCheck
        .map((item) => `### Вопрос ${item.number}`)
        .join("\n")}`
    : displayBody;

  return {
    ...meta,
    title: parsed.meta.title,
    body: displayBody,
    toc: extractToc(tocSource),
    selfCheck,
  };
}

export async function getCourseMap(): Promise<CoursePart[]> {
  const chapters = await readChapterIndex();
  return PART_IDS.map((id) => ({
    id,
    label: PARTS[id].label,
    description: PARTS[id].description,
    chapters: chapters.filter((chapter) => chapter.part === id),
  }));
}

export async function getNeighbors(slug: string): Promise<{
  prev: ChapterMeta | null;
  next: ChapterMeta | null;
}> {
  const chapters = await listChapters();
  const index = chapters.findIndex((chapter) => chapter.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: chapters[index - 1] ?? null,
    next: chapters[index + 1] ?? null,
  };
}

async function readChapterIndex(): Promise<ChapterMeta[]> {
  const files = await discoverChapterFiles();
  const bySlug = new Map<string, ChapterMeta>();

  for (const filePath of files) {
    const raw = await readTextFile(filePath);
    if (raw === null) continue;
    const parsed = parseChapterFile(raw, filePath);
    if (!parsed) continue;
    if (bySlug.has(parsed.meta.slug)) continue;
    bySlug.set(parsed.meta.slug, { ...parsed.meta, filePath });
  }

  return [...bySlug.values()].sort(compareChapters);
}

async function discoverChapterFiles(): Promise<string[]> {
  const files: string[] = [];

  const introPath = path.join(CONTENT_DIR, INTRO_FILE);
  if (await isReadableFile(introPath)) {
    files.push(introPath);
  }

  for (const dirName of Object.values(PART_DIRS)) {
    const dirPath = path.join(CONTENT_DIR, dirName);
    const entries = await readDirSafe(dirPath);
    const markdown = entries
      .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
      .map((entry) => path.join(dirPath, entry.name))
      .sort((a, b) => a.localeCompare(b, "en"));
    files.push(...markdown);
  }

  return files;
}

function parseChapterFile(
  raw: string,
  filePath: string,
): { meta: Omit<ChapterMeta, "filePath">; markdown: string } | null {
  try {
    const parsed = matter(raw);
    const data = parsed.data as Record<string, unknown>;
    const title = asNonEmptyString(data.title);
    const slug = asNonEmptyString(data.slug);
    const part = asPart(data.part);
    const order = asOrder(data.order);

    if (!title || !slug || part === null || order === null) return null;
    if (!SLUG_RE.test(slug)) return null;

    return {
      meta: { title, slug, part, order },
      markdown: parsed.content,
    };
  } catch {
    console.warn(`Пропущен файл с некорректным Markdown: ${filePath}`);
    return null;
  }
}

function compareChapters(a: ChapterMeta, b: ChapterMeta): number {
  if (a.part !== b.part) return a.part - b.part;
  if (a.order !== b.order) return a.order - b.order;
  return a.slug.localeCompare(b.slug, "en");
}

function asNonEmptyString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function asPart(value: unknown): PartId | null {
  const numeric =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : NaN;
  if (numeric === 0 || numeric === 1 || numeric === 2 || numeric === 3 || numeric === 4) {
    return numeric;
  }
  return null;
}

function asOrder(value: unknown): number | null {
  const numeric =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : NaN;
  return Number.isFinite(numeric) ? numeric : null;
}

async function readTextFile(filePath: string): Promise<string | null> {
  try {
    return await readFile(filePath, "utf8");
  } catch {
    return null;
  }
}

async function isReadableFile(filePath: string): Promise<boolean> {
  try {
    const info = await stat(filePath);
    return info.isFile();
  } catch {
    return false;
  }
}

async function readDirSafe(dirPath: string) {
  try {
    return await readdir(dirPath, { withFileTypes: true });
  } catch {
    return [];
  }
}
