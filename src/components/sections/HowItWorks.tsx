import { journey } from "@/content/site";
import { Section } from "../Section";

export function HowItWorks() {
  return (
    <Section
      id="how-it-works"
      title="How mentorship works"
      intro="Steps and timelines are set each cycle and shared through official CAUSE channels."
    >
      <ol className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
        {journey.map((item, index) => (
          <li key={item.step}>
            <h3 className="text-2xl font-semibold">
              <span className="mr-3 font-normal text-muted">{index + 1}</span>
              {item.step}
            </h3>
            <p className="mt-2 text-muted text-pretty">{item.detail}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
