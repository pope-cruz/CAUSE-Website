import { geoNaturalEarth1, geoPath } from "d3-geo";

// Centered on the Pacific so the lines from Manila to the Americas do not break at the edge,
// then cropped to where the campuses and the lines to them are (the highest line peaks near 80 N).
export const projection = geoNaturalEarth1().rotate([-150, 0]).fitWidth(1200, { type: "Sphere" });
const [x0, y0] = [projection([30, 0])![0], projection([150, 82])![1]];
const [x1, y1] = [projection([-40, 0])![0], projection([150, -44])![1]];
projection.clipExtent([[x0, y0], [x1, y1]]);

/** The map's viewBox, shared by the page and the land outline it draws over. */
export const frame = { x: Math.round(x0), y: Math.round(y0), w: Math.round(x1 - x0), h: Math.round(y1 - y0) };
export const viewBox = `${frame.x} ${frame.y} ${frame.w} ${frame.h}`;
export const path = geoPath(projection).digits(0);
