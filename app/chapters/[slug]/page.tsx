import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ChapterList } from "@/components/course/chapter-list";
import { Markdown } from "@/components/course/markdown";
import { ChapterPager } from "@/components/course/pager";
import { SelfCheck } from "@/components/course/self-check";
import { SiteHeader } from "@/components/course/site-header";
import { TableOfContents } from "@/components/course/toc";
import { Badge } from "@/components/ui/badge";
import { getChapter, getNeighbors, listChapters } from "@/lib/course/load";
import { PARTS, PLACEHOLDER_SLUG } from "@/lib/course/types";

export async function generateStaticParams() {
  const chapters = await listChapters();
  if (chapters.length === 0) {
    return [{ slug: PLACEHOLDER_SLUG }];
  }
  return chapters.map((chapter) => ({ slug: chapter.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return chapterMetadata(slug);
}

async function chapterMetadata(slug: string) {
  if (slug === PLACEHOLDER_SLUG) {
    return { title: "Глава не найдена" };
  }
  const chapter = await getChapter(slug);
  if (!chapter) {
    return { title: "Глава не найдена" };
  }
  return { title: chapter.title };
}

export default function ChapterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ChapterFallback />}>
      <ChapterContent params={params} />
    </Suspense>
  );
}

async function ChapterContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === PLACEHOLDER_SLUG) notFound();

  const [chapter, chapters, neighbors] = await Promise.all([
    getChapter(slug),
    listChapters(),
    getNeighbors(slug),
  ]);

  if (!chapter) notFound();

  return (
    <>
      <SiteHeader
        chapters={chapters}
        currentSlug={chapter.slug}
        toc={chapter.toc}
      />
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-8 px-4 py-8">
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2">
            <ChapterList chapters={chapters} currentSlug={chapter.slug} />
          </div>
        </aside>
        <article className="min-w-0 flex-1">
          <Badge variant="secondary">{PARTS[chapter.part].shortLabel}</Badge>
          <h1 className="mt-3 font-heading text-3xl font-semibold tracking-tight">
            {chapter.title}
          </h1>
          <div className="mt-6 lg:hidden">
            <TableOfContents items={chapter.toc} />
          </div>
          <div className="mt-8">
            {chapter.body.trim() ? (
              <Markdown source={chapter.body} />
            ) : (
              <p className="text-muted-foreground">
                В этой главе пока нет текста, кроме заголовка.
              </p>
            )}
          </div>
          <SelfCheck questions={chapter.selfCheck} />
          <ChapterPager prev={neighbors.prev} next={neighbors.next} />
        </article>
        <aside className="hidden w-56 shrink-0 xl:block">
          <div className="sticky top-20">
            <TableOfContents items={chapter.toc} />
          </div>
        </aside>
      </div>
    </>
  );
}

function ChapterFallback() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-16">
      <p className="text-sm text-muted-foreground">Открываем главу…</p>
    </main>
  );
}
