import Link from "next/link";

import { MobileNav } from "@/components/course/mobile-nav";
import type { ChapterMeta, TocItem } from "@/lib/course/types";

export function SiteHeader({
  chapters,
  currentSlug,
  toc,
}: {
  chapters: ChapterMeta[];
  currentSlug?: string;
  toc?: TocItem[];
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4">
        <Link href="/" className="min-w-0">
          <span className="block truncate font-heading text-sm font-semibold sm:text-base">
            Android-разработчик в 2027
          </span>
          <span className="hidden text-xs text-muted-foreground sm:block">
            Учебный курс к собеседованию
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="hidden text-sm text-muted-foreground hover:text-foreground sm:inline"
          >
            Карта курса
          </Link>
          <MobileNav chapters={chapters} currentSlug={currentSlug} toc={toc} />
        </div>
      </div>
    </header>
  );
}
