import type { ReactNode } from "react";

type SectionProps = {
  id: string;
  title: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
};

/** Heading on the left, content on the right from `lg` up. */
export function Section({ id, title, intro, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="page mt-24 scroll-mt-6">
      <div className="grid gap-x-24 gap-y-8 border-t border-ink pt-6 lg:grid-cols-2">
        <div>
          <h2 id={`${id}-heading`} className="max-w-[18em] text-3xl font-semibold leading-tight text-balance sm:text-4xl">
            {title}
          </h2>
          {intro ? <p className="mt-4 max-w-[34em] text-muted text-pretty">{intro}</p> : null}
        </div>
        <div>{children}</div>
      </div>
    </section>
  );
}
