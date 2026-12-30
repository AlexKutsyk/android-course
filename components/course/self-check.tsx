import GithubSlugger from "github-slugger";

import { Markdown } from "@/components/course/markdown";
import { RevealAnswer } from "@/components/course/reveal-answer";
import type { SelfCheckQuestion } from "@/lib/course/types";

export function SelfCheck({ questions }: { questions: SelfCheckQuestion[] }) {
  if (questions.length === 0) return null;

  const slugger = new GithubSlugger();
  const sectionId = slugger.slug("Самопроверка");

  return (
    <section className="mt-12 border-t border-border pt-8" aria-labelledby={sectionId}>
      <h2 id={sectionId} className="font-heading text-2xl font-semibold tracking-tight">
        Самопроверка
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Сначала ответьте сами. Ответ откроется только после попытки.
      </p>
      <ol className="mt-6 space-y-6">
        {questions.map((item) => {
          const heading = `Вопрос ${item.number}`;
          const id = slugger.slug(heading);
          return (
            <li
              key={`${item.number}-${id}`}
              className="rounded-xl border border-border bg-card p-4 sm:p-5"
            >
              <h3 id={id} className="font-heading text-lg font-medium">
                {heading}
              </h3>
              <div className="mt-3">
                <Markdown source={item.question} />
              </div>
              {item.answer ? (
                <RevealAnswer>
                  <Markdown source={item.answer} />
                </RevealAnswer>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">
                  Для этого вопроса ответ в файле главы не указан.
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
