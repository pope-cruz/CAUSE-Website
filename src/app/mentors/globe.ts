import { geoDistance, geoGraticule10, geoInterpolate, geoPath, type GeoProjection } from "d3-geo";
import { HOME, LIGHT, SHADE, land, orthographic, outline, type Land, type Place } from "./earth";

export type Pin = { id: string; name: string; at: Place };
export type Globe = ReturnType<typeof mountGlobe>;

/** Center, zoom, and the globe's position and radius as fractions of the stage. */
type View = { center: Place; k: number; x: number; y: number; r: number };
type Mark = { x: number; y: number; pins: Pin[] };

const INK = "#13254f";
const RED = "#d8232a"; // the selected or hovered campus, as in the stack and the index
const PAPER = "#f6eed8";
const MERGE = 18; // pins closer than this many pixels draw as one cluster
// Zoom levels as the globe's radius on screen, so a phone and a desktop frame a campus alike.
const ZOOM = { campus: 1400, labels: 2600, max: 8000 };

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function mountGlobe(stage: HTMLElement, canvas: HTMLCanvasElement, pins: Pin[], pick: (id: string) => void) {
  const ctx = canvas.getContext("2d")!;
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const font = getComputedStyle(stage).fontFamily;
  const layout = () => {
    const s = getComputedStyle(stage);
    return { x: +s.getPropertyValue("--gx"), y: +s.getPropertyValue("--gy"), r: +s.getPropertyValue("--gr") };
  };

  let view: View = { center: HOME, k: 1, ...layout() };
  let selected: string | null = null;
  let hovered: string | null = null;
  let counts = new Map<string, number>();
  let filtering = false;
  let reach = 1; // how much of the line from the Philippines to the chosen campus is drawn
  let tracing = false;
  let fine: Land | null = null;
  let loadingFine = false;
  let marks: Mark[] = [];
  let frame = 0;
  let moving = false;
  let settle: ((done: boolean) => void) | null = null;

  const exploring = () => !!stage.closest(".exploring");
  const radius = () => view.r * stage.clientWidth * view.k;
  const most = () => ZOOM.max / (layout().r * stage.clientWidth);

  function draw() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const r = view.r * w * view.k;
    const x = view.x * w;
    const y = view.y * h;
    const projection = orthographic(view.center, r, x, y)
      .precision(moving ? 1.5 : 0.3)
      .clipExtent([[-2, -2], [w + 2, h + 2]]);
    const path = geoPath(projection, ctx);
    const lit = ([from, to]: readonly [string, string]) => {
      const g = ctx.createRadialGradient(x + LIGHT.x * r, y + LIGHT.y * r, 0, x + LIGHT.x * r, y + LIGHT.y * r, LIGHT.reach * r);
      g.addColorStop(0, from);
      g.addColorStop(1, to);
      return g;
    };

    ctx.beginPath();
    path({ type: "Sphere" });
    ctx.fillStyle = lit(SHADE.ocean);
    ctx.fill();
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    path(geoGraticule10());
    ctx.strokeStyle = SHADE.grid;
    ctx.stroke();
    // The detailed coastline loads after the camera has rested close in and the campus photo has faded in.
    if (view.k > 1.6 && !fine && !loadingFine && !moving) {
      loadingFine = true;
      setTimeout(
        () =>
          import("world-atlas/land-50m.json").then((m) => {
            fine = outline(m.default);
            draw();
          }),
        700,
      );
    }
    ctx.beginPath();
    path(view.k > 1.6 && fine ? fine : land);
    ctx.fillStyle = lit(SHADE.land);
    ctx.fill();
    ctx.strokeStyle = SHADE.coast;
    ctx.stroke();

    // The brass meridian ring the globe turns in.
    const brass = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
    SHADE.ring.forEach((c, i) => brass.addColorStop(i / 2, c));
    ctx.beginPath();
    ctx.arc(x, y, r * 1.045, 0, 2 * Math.PI);
    ctx.lineWidth = Math.max(4, r * 0.04);
    ctx.strokeStyle = brass;
    ctx.stroke();
    ctx.lineWidth = 0.6;

    // The way from the Philippines to the chosen campus, drawn as the camera travels.
    const pin = exploring() && pins.find((p) => p.id === selected);
    if (pin && geoDistance(HOME, pin.at) > 0.05) {
      ctx.beginPath();
      path({ type: "LineString", coordinates: [HOME, geoInterpolate(HOME, pin.at)(reach)] });
      ctx.strokeStyle = "rgba(216, 35, 42, 0.85)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    marks = exploring() ? drawPins(projection) : [];
  }

  function drawPins(projection: GeoProjection) {
    const shown: Mark[] = [];
    let chosen: Mark | null = null;
    const spread = radius() >= ZOOM.max - 1;
    for (const pin of pins) {
      if (geoDistance(pin.at, view.center) > 1.5) continue;
      const [px, py] = projection(pin.at)!;
      // While a search is on, campuses without a match stay as faint dots that cannot be picked.
      if (filtering && !counts.get(pin.id) && pin.id !== selected) {
        ctx.beginPath();
        ctx.arc(px, py, 2, 0, 2 * Math.PI);
        ctx.fillStyle = "rgba(19, 37, 79, 0.25)";
        ctx.fill();
        continue;
      }
      if (pin.id === selected && !spread) {
        chosen = { x: px, y: py, pins: [pin] };
        continue;
      }
      const near = shown.find((m) => Math.hypot(m.x - px, m.y - py) < MERGE);
      if (near) near.pins.push(pin);
      else shown.push({ x: px, y: py, pins: [pin] });
    }
    // Campuses too close to separate even at full zoom stack into a short column.
    if (spread) {
      for (const m of shown.splice(0)) {
        m.pins.forEach((pin, i) => shown.push({ x: m.x, y: m.y + (i - (m.pins.length - 1) / 2) * 22, pins: [pin] }));
      }
      const i = shown.findIndex((m) => m.pins[0].id === selected);
      if (i >= 0) chosen = shown.splice(i, 1)[0];
    }

    ctx.textBaseline = "middle";
    const labels: [text: string, x: number, y: number, strong: boolean][] = [];
    for (const m of shown) {
      if (m.pins.length > 1) {
        ctx.beginPath();
        ctx.arc(m.x, m.y, 11, 0, 2 * Math.PI);
        ctx.fillStyle = PAPER;
        ctx.fill();
        ctx.strokeStyle = m.pins.some((p) => p.id === hovered) ? RED : INK;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.font = `700 15px ${font}`;
        ctx.textAlign = "center";
        ctx.fillText(String(m.pins.length), m.x, m.y + 0.5);
        continue;
      }
      const pin = m.pins[0];
      const on = pin.id === hovered;
      // Matches grow with the number of mentors who match.
      const size = filtering ? 3 + Math.min(4, 1.5 * Math.sqrt((counts.get(pin.id) ?? 1) - 1)) : 3;
      ctx.beginPath();
      ctx.arc(m.x, m.y, on ? size + 1.5 : size, 0, 2 * Math.PI);
      ctx.fillStyle = on ? RED : counts.get(pin.id) ? INK : "rgba(19, 37, 79, 0.35)";
      ctx.fill();
      if (on) labels.unshift([pin.name, m.x, m.y, true]);
      else if (radius() >= ZOOM.labels) labels.push([pin.name, m.x, m.y, false]);
    }
    if (chosen) {
      ctx.beginPath();
      ctx.arc(chosen.x, chosen.y, 9, 0, 2 * Math.PI);
      ctx.strokeStyle = RED;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(chosen.x, chosen.y, 4.5, 0, 2 * Math.PI);
      ctx.fillStyle = RED;
      ctx.fill();
      labels.unshift([chosen.pins[0].name, chosen.x + 4, chosen.y, true]);
      shown.push(chosen);
    }

    // Selected and hovered names first; any other name that would overlap a cluster or a name already drawn is left out.
    // Names sit right of their dot, or left of it near the right edge.
    const [w, h] = [stage.clientWidth, stage.clientHeight];
    const taken = shown.filter((m) => m.pins.length > 1).map((m) => [m.x - 12, m.y - 12, m.x + 12, m.y + 12]);
    ctx.lineJoin = "round";
    ctx.lineWidth = 4;
    for (const [text, x, y, strong] of labels) {
      if (x < 0 || x > w || y < 0 || y > h) continue;
      ctx.font = `${strong ? 700 : 500} 17px ${font}`;
      const width = ctx.measureText(text).width;
      const left = x + 12 + width > w - 4;
      const box = left ? [x - 12 - width, y - 9, x - 8, y + 9] : [x + 8, y - 9, x + 12 + width, y + 9];
      if (!strong && taken.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) continue;
      taken.push(box);
      ctx.textAlign = left ? "right" : "left";
      const at = left ? x - 10 : x + 10;
      ctx.strokeStyle = PAPER;
      ctx.strokeText(text, at, y);
      ctx.fillStyle = strong ? INK : "rgba(19, 37, 79, 0.85)";
      ctx.fillText(text, at, y);
    }
    return shown;
  }

  /** Move from wherever the globe is now; a later call takes over mid-flight. */
  function go(target: { center?: Place; k?: number }) {
    cancelAnimationFrame(frame);
    settle?.(true);
    const from = view;
    const to: View = { center: target.center ?? from.center, k: target.k ?? from.k, ...layout() };
    const turn = geoInterpolate(from.center, to.center);
    const angle = geoDistance(from.center, to.center);
    const ms = motion.matches ? 650 + 700 * (angle / Math.PI) : 0;
    return new Promise<boolean>((resolve) => {
      settle = resolve;
      moving = true;
      const start = performance.now();
      const step = (now: number) => {
        const t = ms ? Math.min(1, (now - start) / ms) : 1;
        const e = ease(t);
        const dip = 1 - 0.35 * Math.sin(Math.PI * e) * Math.min(1, angle);
        if (tracing) reach = e;
        view = {
          center: turn(e),
          k: mix(from.k, to.k, e) * dip,
          x: mix(from.x, to.x, e),
          y: mix(from.y, to.y, e),
          r: mix(from.r, to.r, e),
        };
        draw();
        if (t < 1) frame = requestAnimationFrame(step);
        else {
          settle = null;
          moving = false;
          tracing = false;
          reach = 1;
          draw();
          resolve(true);
        }
      };
      if (ms) frame = requestAnimationFrame(step);
      else step(start);
    });
  }

  function hit(e: MouseEvent) {
    const box = canvas.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    let best: Mark | null = null;
    let gap = 16;
    for (const m of marks) {
      const d = Math.hypot(m.x - x, m.y - y);
      if (d < gap) [best, gap] = [m, d];
    }
    return best;
  }

  /** Stop any flight where it is, so the hand takes over. */
  function halt() {
    cancelAnimationFrame(frame);
    settle?.(true);
    settle = null;
    tracing = false;
    reach = 1;
  }
  const scale = (k: number) => {
    view = { ...view, k: Math.max(1, Math.min(most(), k)) };
    draw();
  };

  // Drag to turn the globe; a tap picks a campus or opens a cluster; two fingers pinch to zoom.
  let drag: { x: number; y: number; center: Place; moved: boolean } | null = null;
  const touches = new Map<number, [number, number]>();
  let pinch: { gap: number; k: number } | null = null;
  const gap = () => {
    const [a, b] = [...touches.values()];
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  };
  const down = (e: PointerEvent) => {
    if (!exploring()) return;
    touches.set(e.pointerId, [e.clientX, e.clientY]);
    canvas.setPointerCapture(e.pointerId);
    if (touches.size === 2) {
      halt();
      drag = null;
      moving = true;
      pinch = { gap: gap(), k: view.k };
      return;
    }
    drag = { x: e.clientX, y: e.clientY, center: view.center, moved: false };
  };
  const move = (e: PointerEvent) => {
    if (touches.has(e.pointerId)) touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && touches.size === 2) return scale((pinch.k * gap()) / pinch.gap);
    if (!drag) {
      const m = exploring() ? hit(e) : null;
      const id = m?.pins.length === 1 ? m.pins[0].id : null;
      canvas.style.cursor = m ? "pointer" : exploring() ? "grab" : "";
      if (id !== hovered) {
        hovered = id;
        draw();
      }
      return;
    }
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    if (!drag.moved) {
      halt();
      moving = true;
      drag.moved = true;
    }
    const deg = 180 / Math.PI / (view.r * stage.clientWidth * view.k);
    view = { ...view, center: [drag.center[0] - dx * deg, Math.max(-80, Math.min(80, drag.center[1] + dy * deg))] };
    draw();
  };
  const up = (e: PointerEvent) => {
    touches.delete(e.pointerId);
    const tap = drag && !drag.moved && !pinch;
    if (drag?.moved || (pinch && !touches.size)) {
      pinch = null;
      moving = false;
      draw();
    }
    drag = null;
    if (!tap) return;
    const m = hit(e);
    if (!m) return;
    if (m.pins.length === 1) pick(m.pins[0].id);
    else go({ center: projectionAt().invert!([m.x, m.y])!, k: Math.min(most(), view.k * 2.4) });
  };
  const projectionAt = () =>
    orthographic(view.center, view.r * stage.clientWidth * view.k, view.x * stage.clientWidth, view.y * stage.clientHeight);

  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  // The browser took the gesture over, usually to scroll the page.
  const cancel = (e: PointerEvent) => {
    touches.delete(e.pointerId);
    drag = pinch = null;
    moving = false;
    draw();
  };
  canvas.addEventListener("pointercancel", cancel);
  // A trackpad pinch arrives as a wheel event with ctrlKey; a plain wheel still scrolls the page.
  const wheel = (e: WheelEvent) => {
    if (!exploring() || !e.ctrlKey) return;
    e.preventDefault();
    halt();
    scale(view.k * Math.exp(-e.deltaY * 0.01));
  };
  canvas.addEventListener("wheel", wheel, { passive: false });
  const twice = (e: MouseEvent) => {
    if (!exploring() || hit(e)) return;
    const box = canvas.getBoundingClientRect();
    go({ center: projectionAt().invert!([e.clientX - box.left, e.clientY - box.top]) ?? view.center, k: Math.min(most(), view.k * 2) });
  };
  canvas.addEventListener("dblclick", twice);
  const resize = new ResizeObserver(() => {
    view = { ...view, ...layout() };
    draw();
  });
  resize.observe(stage);
  draw();

  return {
    /** Turn to a campus, or back to the Philippines when id is null. */
    /** Resolves when the camera rests, or when something else takes over. */
    select(id: string | null, animate = true) {
      const pin = pins.find((p) => p.id === id);
      if (id !== selected) [tracing, reach] = [animate && motion.matches, animate && motion.matches ? 0 : 1];
      selected = id;
      const close = Math.min(most(), ZOOM.campus / (layout().r * stage.clientWidth));
      const target = pin ? { center: pin.at, k: Math.max(view.k, close) } : { center: HOME, k: 1 };
      if (animate) return go(target);
      view = { ...view, ...target, ...layout() };
      draw();
      return Promise.resolve(true);
    },
    hover(id: string | null) {
      hovered = id;
      draw();
    },
    counts(next: Map<string, number>, searching: boolean) {
      counts = next;
      filtering = searching;
      draw();
    },
    zoom(factor: number) {
      halt();
      return go({ k: Math.max(1, Math.min(most(), view.k * factor)) });
    },
    destroy() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", cancel);
      canvas.removeEventListener("wheel", wheel);
      canvas.removeEventListener("dblclick", twice);
    },
  };
}
