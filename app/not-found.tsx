import Link from "next/link";
import { Suspense } from "react";

import { SiteHeader } from "@/components/course/site-header";
import { buttonVariants } from "@/components/ui/button";
import { listChapters } from "@/lib/course/load";
import { cn } from "cn";

export default function NotFound() {
  return (
    <Suspense fallback={<NotFoundFallback />}>
      <NotFoundContent />
    </Suspense>
  );
}

async function NotFoundContent() {
  const chapters = await listChapters();
  const first = chapters[0];

  return (
    <>
      <SiteHeader chapters={chapters} />
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-16">
        <p className="text-sm text-muted-foreground">Ошибка 404</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight">
          Такой страницы нет
        </h1>
        <p className="mt-4 text-muted-foreground leading-7">
          Глава не найдена или адрес указан неверно. Вернитесь на карту курса
          или откройте первую доступную главу.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className={cn(buttonVariants())}>
            На карту курса
          </Link>
          {first ? (
            <Link
              href={`/chapters/${first.slug}`}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              К первой главе
            </Link>
          ) : null}
        </div>
      </main>
    </>
  );
}

function NotFoundFallback() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-16">
      <h1 className="font-heading text-3xl font-semibold">Такой страницы нет</h1>
    </main>
  );
}
