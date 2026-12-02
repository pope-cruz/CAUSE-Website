import { useId } from "react";
import crests from "@/content/crests.json";

/**
 * Each university's common short name and the two colors its pennant and button are cut from: the felt, then the
 * letters. Both come from the school's colors in Wikipedia's Module:College color data, except Caltech's letters,
 * navy because white falls under 3:1 on its orange. Schools without listed colors get CAUSE navy and sun.
 */
const SCHOOLS: Record<string, [short: string, felt?: string, letters?: string]> = {
  "Amherst College": ["Amherst", "#3f1f69", "#ffffff"],
  "Arizona State University": ["Arizona State", "#7d2248", "#ffc72c"],
  "Ateneo de Manila University": ["Ateneo", "#003baf", "#ffffff"],
  "Brandeis University": ["Brandeis", "#002855", "#ffffff"],
  "Brown University": ["Brown", "#4e3629", "#ffffff"],
  "California Institute of Technology": ["Caltech", "#ff6c0c", "#13254f"],
  "Case Western Reserve University": ["Case Western", "#003071", "#ffffff"],
  "Claflin University": ["Claflin", "#000000", "#ffffff"],
  "Colby College": ["Colby", "#002878", "#ffffff"],
  "Columbia University": ["Columbia", "#b9d9eb", "#1d4f91"],
  "Dartmouth College": ["Dartmouth", "#00693e", "#ffffff"],
  "DePauw University": ["DePauw", "#111c24", "#ffcf01"],
  "Duke Kunshan University": ["Duke Kunshan"],
  "Duke University": ["Duke", "#013088", "#ffffff"],
  "Georgia Institute of Technology": ["Georgia Tech", "#b39051", "#003057"],
  "Harvard University": ["Harvard", "#a31f36", "#ffffff"],
  "Illinois Institute of Technology": ["Illinois Tech", "#de2626", "#ffffff"],
  "Illinois Wesleyan University": ["Illinois Wesleyan", "#006747", "#ffffff"],
  "Kyoto University": ["Kyoto"],
  "Massachusetts Institute of Technology": ["MIT", "#a31f34", "#ffffff"],
  "Nagoya University": ["Nagoya"],
  "National Sun Yat-sen University": ["NSYSU"],
  "National Taiwan University": ["NTU"],
  "New Jersey Institute of Technology": ["NJIT", "#cc0000", "#ffffff"],
  "New York University": ["NYU", "#57068c", "#ffffff"],
  "New York University Abu Dhabi": ["NYU Abu Dhabi", "#57068c", "#ffffff"],
  "New York University Shanghai": ["NYU Shanghai", "#57068c", "#ffffff"],
  "North Dakota State University": ["NDSU", "#005643", "#ffc82e"],
  "Pamantasan ng Lungsod ng Maynila": ["PLM"],
  "Pitzer College": ["Pitzer", "#f7941d", "#20438f"],
  "Princeton University": ["Princeton", "#000000", "#ff6000"],
  "Simmons University": ["Simmons", "#0a416a", "#ffffff"],
  "Stanford University": ["Stanford", "#8c1515", "#ffffff"],
  "The University of Hong Kong": ["HKU"],
  "Trinity College": ["Trinity", "#00305c", "#f7d117"],
  "University of California San Diego": ["UC San Diego", "#182b49", "#ffcd00"],
  "University of Notre Dame": ["Notre Dame", "#0c2340", "#c99700"],
  "University of Pennsylvania": ["Penn", "#011f5b", "#ffffff"],
  "University of Santo Tomas": ["UST", "#fcbf15", "#000000"],
  "University of Sydney": ["Sydney"],
  "University of Texas at Austin": ["Texas", "#bf5700", "#ffffff"],
  "University of Toronto Scarborough": ["UTSC", "#00204e", "#ffffff"],
  "University of the Philippines Diliman": ["UP Diliman", "#8b0038", "#ffffff"],
  "University of the Philippines Manila": ["UP Manila", "#8b0038", "#ffffff"],
  "Vanderbilt University": ["Vanderbilt", "#000000", "#cfae70"],
  "Wesleyan University": ["Wesleyan", "#d72121", "#000000"],
  "West Visayas State University": ["WVSU"],
  "Williams College": ["Williams", "#512698", "#fdcc09"],
  "Xavier University - Ateneo de Cagayan": ["Xavier"],
  "Yale University": ["Yale", "#0a2240", "#ffffff"],
  "Yale-NUS College": ["Yale-NUS"],
};

export function school(name: string) {
  const [short = name, felt = "#13254f", letters = "#f6c443"] = SCHOOLS[name] ?? [];
  return { short, felt, letters };
}

/**
 * The school's crest from Wikimedia Commons, if it has an openly licensed one (scripts/fetch_crests.py), and no wider
 * than `wide` to its height: a button can carry a short wordmark, the pennant's round patch only an emblem.
 */
export function crest(name: string, wide = 2.6) {
  const c = crests.find((x) => x.school === name);
  return c && c.width / c.height <= wide ? c : undefined;
}

/**
 * A felt pennant, sagging a little from its sleeve: the school's crest printed on a patch by the sleeve,
 * its short name stitched along the taper, and the felt's grain over both.
 */
export function Pennant({ name, className }: { name: string; className?: string }) {
  const { short, felt, letters } = school(name);
  const c = crest(name, 1.3);
  const grain = `felt${useId().replace(/[^\w-]/g, "")}`;
  const [x, room] = c ? [106, 150] : [44, 180];
  const size = Math.min(c ? 34 : 40, room / (short.length * 0.68));
  const fit = c && Math.min(46 / c.width, 46 / c.height);
  return (
    <svg className={`pennant ${className ?? ""}`} viewBox="0 0 320 104" aria-hidden="true">
      <filter id={grain}>
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" />
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.7 0 0 0 -0.22" />
        <feComposite in2="SourceGraphic" operator="in" />
        <feMerge>
          <feMergeNode in="SourceGraphic" />
          <feMergeNode />
        </feMerge>
      </filter>
      <g filter={`url(#${grain})`}>
        <path d="M26 2Q176 22 318 56Q176 82 26 98Z" fill={felt} />
        <path d="M34 9Q170 28 296 55Q170 76 34 91" fill="none" stroke={letters} strokeOpacity="0.55" strokeWidth="1.6" strokeDasharray="5 4" />
        <rect x="2" y="2" width="26" height="96" fill={letters} />
        <rect x="2" y="2" width="26" height="96" fill="#000" opacity="0.12" />
        {c ? <circle cx="70" cy="50" r="29" fill="#fbf8ee" stroke={letters} strokeWidth="2" /> : null}
        <text x={x} y="51" dy="0.36em" fill={letters} fontSize={size} textLength={Math.min(room, short.length * 0.68 * size)} lengthAdjust="spacingAndGlyphs" transform={`rotate(2 ${x} 51)`}>
          {short}
        </text>
      </g>
      {c && fit ? (
        <image href={`/crests/${c.id}.png`} x={70 - (c.width * fit) / 2} y={50 - (c.height * fit) / 2} width={c.width * fit} height={c.height * fit} />
      ) : null}
      {[16, 84].map((y) => (
        <g key={y}>
          <circle cx="15" cy={y} r="6.5" fill="#d8232a" />
          <circle cx="13" cy={y - 2} r="2.2" fill="#ff9b92" />
        </g>
      ))}
    </svg>
  );
}

/** A pinback button: the school's crest printed on a cream face inside a rim of its color, or its name where it has none. */
export function Badge({ name }: { name: string }) {
  const { short, felt, letters } = school(name);
  const c = crest(name);
  const longest = Math.max(...short.split(" ").map((w) => w.length));
  const size = `${Math.min(18, Math.round(52 / (longest * 0.5)))}px`;
  return (
    <span className="badge" data-crest={c ? "" : undefined} style={{ "--felt": felt, "--letters": letters, "--size": size } as React.CSSProperties} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {c ? <img src={`/crests/${c.id}.png`} alt="" loading="lazy" decoding="async" /> : <span>{short}</span>}
    </span>
  );
}
