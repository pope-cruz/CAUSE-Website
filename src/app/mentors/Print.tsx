import mentors from "@/content/mentors.json";

type Mentor = (typeof mentors)[number];

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^\p{Lu}/u.test(w))
    .map((w) => w[0])
    .filter((_, i, all) => i === 0 || i === all.length - 1)
    .join("");

/**
 * A mentor as a photographic print: portrait, name, and a caption with school and class.
 * The home page, the corkboard, and the campus stacks use the same print; all open the same profile.
 */
export function Print({ m, large, lead, to = `#${m.id}`, ...rest }: { m: Mentor; large?: boolean; lead?: boolean; to?: string } & React.HTMLAttributes<HTMLElement>) {
  return (
    <figure className="print" data-id={m.id} {...rest}>
      <a className="shot" href={to} data-open tabIndex={-1} aria-hidden="true">
        {m.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/mentors/${m.id}${large ? "-large" : ""}.jpg`}
            alt=""
            width={large ? 760 : 480}
            height={large ? 950 : 600}
            loading={lead ? undefined : "lazy"}
            fetchPriority={lead ? "high" : undefined}
          />
        ) : (
          <span className="blank">{initials(m.name)}</span>
        )}
      </a>
      <i className="tack" />
      <figcaption>
        <span className="name">{m.name}</span>
        <span className="where">{[m.school, m.class && `Class of ${m.class}`].filter(Boolean).join(", ")}</span>
        <a className="meet" href={to} data-open>
          Meet {m.name.split(" ")[0]}
        </a>
      </figcaption>
    </figure>
  );
}
