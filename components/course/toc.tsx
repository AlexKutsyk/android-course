import type { TocItem } from "@/lib/course/types";
import { cn } from "cn";

export function TableOfContents({
  items,
  className,
}: {
  items: TocItem[];
  className?: string;
}) {
  if (items.length === 0) {
    return (
      <p className={cn("text-sm text-muted-foreground", className)}>
        В этой главе пока нет разделов для оглавления.
      </p>
    );
  }

  return (
    <nav aria-label="Оглавление главы" className={className}>
      <p className="mb-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        Оглавление
      </p>
      <ol className="space-y-1.5">
        {items.map((item) => (
          <li key={item.id} className={item.level === 3 ? "pl-3" : undefined}>
            <a
              href={`#${item.id}`}
              className="block text-sm leading-snug text-muted-foreground hover:text-foreground"
            >
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
