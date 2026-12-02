import type { ReactNode } from "react";

type SectionProps = {
  id: string;
  title: ReactNode;
  /** A line or two on the placard under the name. */
  intro?: ReactNode;
  /** Pinned beside the placard from `lg` up, below it on smaller screens. */
  beside?: ReactNode;
  tilt?: string;
  children: ReactNode;
};

/** A stretch of the board: the section's name on a navy placard, and its paper pinned below. */
export function Section({ id, title, intro, beside, tilt, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="page scroll-mt-6 pt-24 sm:pt-32">
      <div className={beside ? "grid items-start gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)]" : undefined}>
        <header className="sign" style={tilt ? ({ "--tilt": tilt } as React.CSSProperties) : undefined}>
          <h2 id={`${id}-heading`}>{title}</h2>
          {intro ? <div className="about">{intro}</div> : null}
        </header>
        {beside}
      </div>
      <div className="mt-14 sm:mt-16">{children}</div>
    </section>
  );
}
