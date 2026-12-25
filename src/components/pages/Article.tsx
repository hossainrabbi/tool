import React from "react";
import { T } from "@/components/shared/T";

type Pair = [en: React.ReactNode, bn: React.ReactNode];

/** Plain text page: title, then sections with one or more paragraphs. */
export function Article({ title, sections }: { title: Pair; sections: Array<{ heading?: Pair; body: Pair[] }> }) {
  return (
    <article>
      <header className="-mt-20 bg-hero text-white">
        <h1 className="mx-auto max-w-3xl px-4 pb-14 pt-36 font-display text-4xl font-extrabold sm:px-6 sm:text-5xl"><T en={title[0]} bn={title[1]} /></h1>
      </header>
      <div className="mx-auto max-w-3xl space-y-10 px-4 pb-24 pt-12 text-lg sm:px-6">
        {sections.map((s, i) => (
          <section key={i} className="space-y-3 leading-relaxed">
            {s.heading && <h2 className="font-display text-2xl font-bold"><T en={s.heading[0]} bn={s.heading[1]} /></h2>}
            {s.body.map((p, j) => <p key={j} className="text-foreground/85"><T en={p[0]} bn={p[1]} /></p>)}
          </section>
        ))}
      </div>
    </article>
  );
}
