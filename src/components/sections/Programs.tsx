import { scatter } from "@/app/mentors/scatter";
import { journey, programs } from "@/content/site";
import { Section } from "../Section";

const lean = (id: string) => ({ "--tilt": scatter(id).between(-1.2, 1.2, "deg") }) as React.CSSProperties;

export function Programs() {
  return (
    <Section
      id="programs"
      tilt="1.2deg"
      title="One-on-one mentors, open webinars, outreach outside Metro Manila."
      intro={<p>Individual mentorship, paired with open sessions anyone can learn from.</p>}
    >
      <ul className="grid items-start gap-x-10 gap-y-12 md:grid-cols-3">
        {programs.map((program) => (
          <li key={program.id} id={program.id} className="index paper scroll-mt-6 px-6 pt-5 pb-6" style={lean(program.id)}>
            <h3>{program.title}</h3>
            <p className="text-pretty">{program.summary}</p>
            {program.topics ? (
              <p className="text-pretty">
                Past sessions covered {program.topics.slice(0, -1).join(", ")}, and {program.topics.at(-1)}.
              </p>
            ) : null}
          </li>
        ))}
      </ul>

      <div id="how-it-works" className="mt-24 scroll-mt-6">
        <h3 className="jot paper" data-hold="tape">
          How mentorship works
        </h3>
        <ol className="mt-12 grid grid-cols-2 items-start gap-x-6 gap-y-12 sm:gap-x-10 lg:grid-cols-4">
          {journey.map((item, index) => (
            <li key={item.step} className="step paper" style={lean(item.step)}>
              <span className="numeral" aria-hidden="true">
                {index + 1}
              </span>
              <h4 className="text-xl font-bold text-ink">{item.step}</h4>
              <p className="mt-2 text-pretty">{item.detail}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10 text-sm">Steps and timelines are set each cycle and shared through official CAUSE channels.</p>
      </div>
    </Section>
  );
}
