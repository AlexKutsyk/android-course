import Link from "next/link";

import { PARTS, type ChapterMeta, type PartId } from "@/lib/course/types";
import { cn } from "cn";

export function ChapterList({
  chapters,
  currentSlug,
}: {
  chapters: ChapterMeta[];
  currentSlug?: string;
}) {
  if (chapters.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Главы появятся, когда в <code>content/</code> добавят Markdown.
      </p>
    );
  }

  const groups = new Map<PartId, ChapterMeta[]>();
  for (const chapter of chapters) {
    const list = groups.get(chapter.part) ?? [];
    list.push(chapter);
    groups.set(chapter.part, list);
  }

  return (
    <nav aria-label="Главы курса" className="space-y-5">
      {[...groups.entries()].map(([part, items]) => (
        <div key={part}>
          <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {PARTS[part].shortLabel}
          </p>
          <ul className="space-y-1">
            {items.map((chapter) => {
              const active = chapter.slug === currentSlug;
              return (
                <li key={chapter.slug}>
                  <Link
                    href={`/chapters/${chapter.slug}`}
                    className={cn(
                      "block rounded-md px-2 py-1.5 text-sm leading-snug hover:bg-muted",
                      active
                        ? "bg-muted font-medium text-foreground"
                        : "text-muted-foreground",
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    {chapter.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
