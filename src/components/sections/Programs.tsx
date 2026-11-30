import { programs } from "@/content/site";
import { Section } from "../Section";

export function Programs() {
  return (
    <Section
      id="programs"
      title="Guidance at every step of applying abroad."
      intro="Individual mentorship, paired with open sessions anyone can learn from."
    >
      <ul>
        {programs.map((program) => (
          <li key={program.id} id={program.id} className="border-t border-line py-7 first:border-t-0 first:pt-0">
            <h3 className="text-2xl font-semibold">{program.title}</h3>
            <p className="mt-2 max-w-[34em] text-muted text-pretty">{program.summary}</p>
            {program.topics ? (
              <ul className="mt-4 columns-1 gap-x-8 sm:columns-2">
                {program.topics.map((topic) => (
                  <li key={topic} className="break-inside-avoid py-1">
                    {topic}
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
    </Section>
  );
}
