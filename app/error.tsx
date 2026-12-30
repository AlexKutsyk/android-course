"use client";

import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-16">
      <p className="text-sm text-muted-foreground">Не удалось открыть страницу</p>
      <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight">
        Что-то пошло не так
      </h1>
      <p className="mt-4 leading-7 text-muted-foreground">
        Попробуйте обновить страницу или вернуться на карту курса. Если глава
        только что появилась в репозитории, перезапустите сайт.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button type="button" onClick={reset}>
          Попробовать снова
        </Button>
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
          На карту курса
        </Link>
      </div>
    </main>
  );
}
