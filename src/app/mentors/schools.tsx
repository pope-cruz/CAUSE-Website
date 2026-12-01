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
  "University of Toronto Scarborough": ["U of T Scarborough", "#00204e", "#ffffff"],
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

/** A felt pennant: the sleeve on the left, the school's short name stitched along the taper. */
export function Pennant({ name, className }: { name: string; className?: string }) {
  const { short, felt, letters } = school(name);
  const size = Math.min(40, 180 / (short.length * 0.68));
  return (
    <svg className={`pennant ${className ?? ""}`} viewBox="0 0 320 100" aria-hidden="true">
      <path d="M26 2 318 50 26 98Z" fill={felt} />
      <path d="M34 9 296 50 34 91" fill="none" stroke={letters} strokeOpacity="0.55" strokeWidth="1.6" strokeDasharray="5 4" />
      <rect x="2" y="2" width="26" height="96" fill={letters} />
      <rect x="2" y="2" width="26" height="96" fill="#000" opacity="0.12" />
      <text x="44" y="50" dy="0.36em" fill={letters} fontSize={size} textLength={Math.min(180, short.length * 0.68 * size)} lengthAdjust="spacingAndGlyphs">
        {short}
      </text>
      {[16, 84].map((y) => (
        <g key={y}>
          <circle cx="15" cy={y} r="6.5" fill="#d8232a" />
          <circle cx="13" cy={y - 2} r="2.2" fill="#ff9b92" />
        </g>
      ))}
    </svg>
  );
}

/** A pinback button in the school's colors. */
export function Badge({ name }: { name: string }) {
  const { short, felt, letters } = school(name);
  const longest = Math.max(...short.split(" ").map((w) => w.length));
  const size = `${Math.min(17, Math.round(50 / (longest * 0.55)))}px`;
  return (
    <span className="badge" style={{ "--felt": felt, "--letters": letters, "--size": size } as React.CSSProperties} aria-hidden="true">
      <span>{short}</span>
    </span>
  );
}
