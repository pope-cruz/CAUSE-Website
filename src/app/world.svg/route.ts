import { land } from "@/app/mentors/earth";
import { frame, path, viewBox } from "@/components/reach";

export const dynamic = "force-static";

/** The land behind the home page's reach map, served as a file so it stays out of the page's HTML. */
export function GET() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${frame.w}" height="${frame.h}"><path fill="#13254f" d="${path(land)}"/></svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
}
