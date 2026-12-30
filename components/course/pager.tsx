import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import type { ChapterMeta } from "@/lib/course/types";
import { cn } from "cn";

export function ChapterPager({
  prev,
  next,
}: {
  prev: ChapterMeta | null;
  next: ChapterMeta | null;
}) {
  if (!prev && !next) return null;

  return (
    <nav
      aria-label="Соседние главы"
      className="mt-10 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between"
    >
      {prev ? (
        <Link
          href={`/chapters/${prev.slug}`}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-auto min-w-0 max-w-full shrink justify-start py-3 whitespace-normal sm:max-w-[calc(50%-0.375rem)]",
          )}
        >
          <span className="flex flex-col items-start gap-0.5 text-left">
            <span className="text-xs text-muted-foreground">Предыдущая глава</span>
            <span>{prev.title}</span>
          </span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link
          href={`/chapters/${next.slug}`}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-auto min-w-0 max-w-full shrink justify-end py-3 whitespace-normal sm:ml-auto sm:max-w-[calc(50%-0.375rem)]",
          )}
        >
          <span className="flex flex-col items-end gap-0.5 text-right">
            <span className="text-xs text-muted-foreground">Следующая глава</span>
            <span>{next.title}</span>
          </span>
        </Link>
      ) : null}
    </nav>
  );
}
