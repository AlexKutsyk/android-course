import GithubSlugger from "github-slugger";

import type { SelfCheckQuestion, TocItem } from "./types";

const SELF_CHECK_HEADING = /^##\s+Самопроверка\s*$/;
const QUESTION_HEADING = /^###\s+Вопрос\s+(\d+)\s*$/;
const ANSWER_MARKER = /^\*\*Ответ:\*\*\s*(.*)$/;
const ATX_HEADING = /^(#{2,3})\s+(.+?)\s*$/;
const FENCE = /^```/;

export function splitSelfCheck(markdown: string): {
  body: string;
  selfCheck: SelfCheckQuestion[];
} {
  const lines = markdown.replace(/^\uFEFF/, "").split(/\r?\n/);
  const start = findSelfCheckStart(lines);
  if (start === -1) {
    return { body: markdown, selfCheck: [] };
  }

  const body = lines.slice(0, start).join("\n").trimEnd();
  const section = lines.slice(start + 1);
  return { body, selfCheck: parseQuestions(section) };
}

export function extractToc(markdown: string): TocItem[] {
  const slugger = new GithubSlugger();
  const items: TocItem[] = [];
  let inFence = false;

  for (const line of markdown.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    if (FENCE.test(line.trim())) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = ATX_HEADING.exec(line);
    if (!match) continue;

    const level = match[1].length === 2 ? 2 : 3;
    const text = stripInlineMarkdown(match[2]);
    if (!text) continue;
    items.push({ id: slugger.slug(text), text, level });
  }

  return items;
}

function findSelfCheckStart(lines: string[]): number {
  let inFence = false;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (FENCE.test(line.trim())) {
      inFence = !inFence;
      continue;
    }
    if (!inFence && SELF_CHECK_HEADING.test(line)) {
      return i;
    }
  }
  return -1;
}

function parseQuestions(lines: string[]): SelfCheckQuestion[] {
  const questions: SelfCheckQuestion[] = [];
  let current: { number: number; lines: string[] } | null = null;
  let inFence = false;

  const flush = () => {
    if (!current) return;
    questions.push(splitQuestion(current.number, current.lines));
    current = null;
  };

  for (const line of lines) {
    if (FENCE.test(line.trim())) {
      inFence = !inFence;
      if (current) current.lines.push(line);
      continue;
    }

    const heading = !inFence ? QUESTION_HEADING.exec(line) : null;
    if (heading) {
      flush();
      current = { number: Number(heading[1]), lines: [] };
      continue;
    }

    if (current) current.lines.push(line);
  }

  flush();
  return questions;
}

function splitQuestion(number: number, lines: string[]): SelfCheckQuestion {
  let answerIndex = -1;
  let inlineAnswer = "";
  let inFence = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (FENCE.test(line.trim())) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = ANSWER_MARKER.exec(line);
    if (match) {
      answerIndex = i;
      inlineAnswer = match[1] ?? "";
      break;
    }
  }

  if (answerIndex === -1) {
    return {
      number,
      question: lines.join("\n").trim(),
      answer: null,
    };
  }

  const question = lines.slice(0, answerIndex).join("\n").trim();
  const rest = [inlineAnswer, ...lines.slice(answerIndex + 1)].join("\n").trim();
  return {
    number,
    question,
    answer: rest.length > 0 ? rest : null,
  };
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .trim();
}

const LEADING_H1 = /^#\s+(.+?)\s*$/;

export function stripLeadingTitleHeading(markdown: string, title: string): string {
  const lines = markdown.replace(/^\uFEFF/, "").split(/\r?\n/);
  let index = 0;
  while (index < lines.length && lines[index].trim() === "") index += 1;

  const match = LEADING_H1.exec(lines[index] ?? "");
  if (!match) return markdown;

  const heading = stripInlineMarkdown(match[1]);
  if (normalizeHeading(heading) !== normalizeHeading(title)) return markdown;

  index += 1;
  while (index < lines.length && lines[index].trim() === "") index += 1;
  return lines.slice(index).join("\n");
}

function normalizeHeading(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}
