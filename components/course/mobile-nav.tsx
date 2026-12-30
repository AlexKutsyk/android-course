"use client";

import { MenuIcon } from "lucide-react";
import { useState } from "react";

import { ChapterList } from "@/components/course/chapter-list";
import { TableOfContents } from "@/components/course/toc";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { ChapterMeta, TocItem } from "@/lib/course/types";

export function MobileNav({
  chapters,
  currentSlug,
  toc,
}: {
  chapters: ChapterMeta[];
  currentSlug?: string;
  toc?: TocItem[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="outline" size="sm" className="lg:hidden" />
        }
      >
        <MenuIcon />
        Содержание
      </SheetTrigger>
      <SheetContent side="left" className="w-[min(100%,20rem)] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Курс</SheetTitle>
        </SheetHeader>
        <div className="space-y-6 px-4 pb-6">
          <ChapterList chapters={chapters} currentSlug={currentSlug} />
          {toc && toc.length > 0 ? (
            <div onClick={() => setOpen(false)}>
              <TableOfContents items={toc} />
            </div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
