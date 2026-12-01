import { geoOrthographic } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import atlas from "world-atlas/land-110m.json";

export type Place = [lon: number, lat: number];
export type Land = ReturnType<typeof outline>;

/** Where the globe faces before a campus is chosen: the Philippines. */
export const HOME: Place = [122, 12];

/** An old varnished globe: each pair runs from the lit side to the limb. */
export const SHADE = {
  ocean: ["#cdd0a6", "#58613f"],
  land: ["#f4e9cc", "#a98d58"],
  coast: "rgba(92, 58, 24, 0.75)",
  grid: "rgba(92, 58, 24, 0.22)",
  ring: ["#f3dc95", "#9a7428", "#5e4314"],
} as const;

/** The light sits up and to the left; offsets and reach are in globe radii. */
export const LIGHT = { x: -0.3, y: -0.4, reach: 1.5 };

export function outline(topology: unknown) {
  const t = topology as Topology<{ land: GeometryCollection }>;
  return feature(t, t.objects.land);
}

export const land = outline(atlas);

export function orthographic(center: Place, radius: number, x: number, y: number) {
  return geoOrthographic()
    .rotate([-center[0], -center[1]])
    .scale(radius)
    .translate([x, y])
    .clipAngle(90);
}
