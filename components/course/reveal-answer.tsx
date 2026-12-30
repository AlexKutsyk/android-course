"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

export function RevealAnswer({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <div className="mt-4">
        <Button type="button" variant="outline" onClick={() => setOpen(true)}>
          Я ответил — показать ответ
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-lg border border-border bg-muted/40 p-4">
      <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        Ответ
      </p>
      {children}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="mt-3"
        onClick={() => setOpen(false)}
      >
        Скрыть ответ
      </Button>
    </div>
  );
}
