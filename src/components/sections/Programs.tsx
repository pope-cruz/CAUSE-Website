import { journey, programs } from "@/content/site";
import { Section } from "../Section";

export function Programs() {
  return (
    <Section
      id="programs"
      title="One-on-one mentors, open webinars, outreach outside Metro Manila."
      intro={<p className="text-muted">Individual mentorship, paired with open sessions anyone can learn from.</p>}
    >
      <ul className="grid gap-x-12 gap-y-10 md:grid-cols-3">
        {programs.map((program) => (
          <li key={program.id} id={program.id} className="scroll-mt-6 border-t-2 border-sky pt-5">
            <h3 className="text-2xl font-semibold">{program.title}</h3>
            <p className="mt-3 text-muted text-pretty">{program.summary}</p>
            {program.topics ? (
              <p className="mt-3 text-muted text-pretty">
                Past sessions covered {program.topics.slice(0, -1).join(", ")}, and {program.topics.at(-1)}.
              </p>
            ) : null}
          </li>
        ))}
      </ul>

      <div id="how-it-works" className="mt-20 scroll-mt-6">
        <h3 className="text-2xl font-semibold">How mentorship works</h3>
        <ol className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-x-12 lg:grid-cols-4">
          {journey.map((item, index) => (
            <li key={item.step} className="border-t border-line pt-5">
              <span className="block font-serif text-5xl leading-none text-sky sm:text-6xl" aria-hidden="true">
                {index + 1}
              </span>
              <h4 className="mt-4 text-xl font-semibold">{item.step}</h4>
              <p className="mt-2 text-muted text-pretty">{item.detail}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-sm text-muted">Steps and timelines are set each cycle and shared through official CAUSE channels.</p>
      </div>
    </Section>
  );
}
