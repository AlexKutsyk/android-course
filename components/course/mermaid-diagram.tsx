"use client";

import { useEffect, useId, useRef, useState } from "react";

export function MermaidDiagram({ chart }: { chart: string }) {
  const reactId = useId().replace(/:/g, "");
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    let mounted: { destroy: () => void } | null = null;

    setReady(false);
    setFailed(false);

    void (async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "neutral",
          fontFamily: "inherit",
          flowchart: {
            wrappingWidth: 280,
            padding: 12,
            nodeSpacing: 36,
            rankSpacing: 42,
            useMaxWidth: true,
          },
        });
        if (cancelled || !hostRef.current) return;

        const instance = mermaid.mount(hostRef.current, chart, {
          id: `diagram-${reactId}`,
          availableWidth: true,
        });
        mounted = instance;
        await instance.ready;
        if (!cancelled) {
          fitDiagram(hostRef.current);
          setReady(true);
        }
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      mounted?.destroy();
    };
  }, [chart, reactId]);

  if (failed) {
    return (
      <pre className="overflow-x-auto rounded-lg border border-border bg-muted/60 p-3 text-[0.85rem] leading-relaxed">
        <code>{chart}</code>
      </pre>
    );
  }

  return (
    <figure className="mermaid-diagram my-4 max-w-full overflow-x-auto rounded-lg border border-border bg-muted/30 p-3">
      {!ready ? (
        <pre className="mb-3 overflow-x-auto text-[0.85rem] leading-relaxed">
          <code>{chart}</code>
        </pre>
      ) : null}
      <div ref={hostRef} className="min-h-24 min-w-0 w-full" />
    </figure>
  );
}

function fitDiagram(host: HTMLElement | null) {
  const svg = host?.querySelector("svg");
  if (!svg) return;

  const box = svg.getBBox();
  if (!box.width || !box.height) return;

  const pad = 8;
  const width = box.width + pad * 2;
  const height = box.height + pad * 2;
  svg.setAttribute("viewBox", `${box.x - pad} ${box.y - pad} ${width} ${height}`);
  svg.setAttribute("width", String(width));
  svg.style.maxWidth = "100%";
  svg.style.height = "auto";
}
