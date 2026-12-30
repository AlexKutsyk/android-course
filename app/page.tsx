import Link from "next/link";
import { Suspense } from "react";
import { cn } from "cn";

import { ChapterList } from "@/components/course/chapter-list";
import { SiteHeader } from "@/components/course/site-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCourseMap, listChapters } from "@/lib/course/load";
import { chapterCountLabel } from "@/lib/course/types";

export default function HomePage() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const [chapters, parts] = await Promise.all([listChapters(), getCourseMap()]);
  const first = chapters[0];

  return (
    <>
      <SiteHeader chapters={chapters} />
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-10 px-4 py-8 lg:flex-row lg:gap-12">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-20">
            <ChapterList chapters={chapters} />
          </div>
        </aside>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-foreground">Учебный курс</p>
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            Android-разработчик в 2027
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
            Курс простым языком о том, что обычно проверяют на собеседовании:
            устройство Android, архитектура приложения, постановка задач агентам
            и приёмка результата. Текст глав лежит в Markdown — его можно читать
            в репозитории или на этом сайте.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {first ? (
              <Link href={`/chapters/${first.slug}`} className={cn(buttonVariants())}>
                Начать с первой главы
              </Link>
            ) : null}
            <Link href="#poryadok" className={cn(buttonVariants({ variant: "outline" }))}>
              Порядок чтения
            </Link>
          </div>

          {chapters.length === 0 ? (
            <Card className="mt-10">
              <CardHeader>
                <CardTitle>Главы ещё не добавлены</CardTitle>
                <CardDescription>
                  Сайт уже умеет показывать курс. Когда в каталоге{" "}
                  <code>content/</code> появятся Markdown-файлы с нужным
                  frontmatter, они отобразятся на карте и в порядке чтения.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : null}

          <section className="mt-12" aria-labelledby="karta">
            <h2 id="karta" className="font-heading text-2xl font-semibold">
              Карта курса
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Четыре блока собеседования плюс введение. В каждой части — главы
              по порядку подготовки.
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {parts.map((part) => (
                <Card key={part.id}>
                  <CardHeader>
                    <Badge variant="secondary">
                      {chapterCountLabel(part.chapters.length)}
                    </Badge>
                    <CardTitle className="mt-2">{part.label}</CardTitle>
                    <CardDescription>{part.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {part.chapters.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        В этой части пока нет глав.
                      </p>
                    ) : (
                      <ol className="space-y-2">
                        {part.chapters.map((chapter) => (
                          <li key={chapter.slug}>
                            <Link
                              href={`/chapters/${chapter.slug}`}
                              className="text-sm hover:underline"
                            >
                              {chapter.title}
                            </Link>
                          </li>
                        ))}
                      </ol>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          <section className="mt-12" aria-labelledby="poryadok" id="poryadok">
            <h2 className="font-heading text-2xl font-semibold">Порядок чтения</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Читайте сверху вниз: сначала введение, затем части 1–4. Соседние
              главы на странице чтения ведут по этому же списку.
            </p>
            {chapters.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                Список появится после добавления глав.
              </p>
            ) : (
              <ol className="mt-6 space-y-3">
                {chapters.map((chapter, index) => (
                  <li key={chapter.slug} className="flex gap-3">
                    <span className="w-8 shrink-0 text-sm text-muted-foreground">
                      {index + 1}.
                    </span>
                    <div>
                      <Link
                        href={`/chapters/${chapter.slug}`}
                        className="font-medium hover:underline"
                      >
                        {chapter.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {parts.find((part) => part.id === chapter.part)?.label}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </main>
    </>
  );
}

function HomeFallback() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-16">
      <p className="text-sm text-muted-foreground">Загружаем карту курса…</p>
    </main>
  );
}
