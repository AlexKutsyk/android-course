import { isValidElement, type ReactNode } from "react";
import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";

import { MermaidDiagram } from "@/components/course/mermaid-diagram";

const components: Components = {
  a: ({ href, children }) => {
    const external = href?.startsWith("http://") || href?.startsWith("https://");
    return (
      <a
        href={href}
        {...(external
          ? { target: "_blank", rel: "noreferrer noopener" }
          : undefined)}
      >
        {children}
      </a>
    );
  },
  pre: ({ children }) => {
    const chart = mermaidChart(children);
    if (chart) return <MermaidDiagram chart={chart} />;
    return (
      <pre className="overflow-x-auto rounded-lg border border-border bg-muted/60 p-3 text-[0.85rem] leading-relaxed">
        {children}
      </pre>
    );
  },
  code: ({ className, children }) => {
    const isBlock = Boolean(className);
    if (isBlock) {
      return <code className={className}>{children}</code>;
    }
    return (
      <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]">
        {children}
      </code>
    );
  },
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
};

export function Markdown({ source }: { source: string }) {
  if (!source.trim()) return null;

  return (
    <div className="course-markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug]}
        components={components}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}

function mermaidChart(children: ReactNode): string | null {
  const child = Array.isArray(children) ? children[0] : children;
  if (!isValidElement(child)) return null;

  const props = child.props as { className?: string; children?: ReactNode };
  if (!props.className?.split(/\s+/).includes("language-mermaid")) return null;

  const chart = flattenText(props.children).replace(/\n$/, "");
  return chart.trim() ? chart : null;
}

function flattenText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(flattenText).join("");
  if (isValidElement(node)) {
    return flattenText((node.props as { children?: ReactNode }).children);
  }
  return "";
}
