import type { ReactNode } from "react";

type SectionProps = {
  id: string;
  title: ReactNode;
  intro?: ReactNode;
  surface?: boolean;
  children: ReactNode;
};

/** A full-width band: heading and intro side by side from `lg` up, content across the page below. */
export function Section({ id, title, intro, surface, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={`scroll-mt-6 py-16 sm:py-20 ${surface ? "bg-surface" : ""}`}>
      <div className="page">
        <div className="grid gap-x-24 gap-y-5 lg:grid-cols-2">
          <h2 id={`${id}-heading`} className="max-w-[16em] text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-5xl">
            {title}
          </h2>
          {intro ? <div className="max-w-[34em] text-pretty lg:pt-2">{intro}</div> : null}
        </div>
        <div className="mt-12 sm:mt-16">{children}</div>
      </div>
    </section>
  );
}
