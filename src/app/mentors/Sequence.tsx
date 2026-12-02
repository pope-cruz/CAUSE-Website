"use client";

import { useEffect } from "react";

// Scrolling past the board, in screen heights: a still stretch on each print and a change between them.
const EDGE = 0.35;
const STILL = 0.6;
const CHANGE = 0.8;
// The share of a change spent putting the front print away before the next one rises.
const AWAY = 0.5;

type Pose = { x: number; y: number; s: number; r: number; d: number };
const ease = (t: number) => t * t * (3 - 2 * t);
const blend = (a: Pose, b: Pose, t: number): Pose => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  s: a.s + (b.s - a.s) * t,
  r: a.r + (b.r - a.r) * t,
  d: a.d + (b.d - a.d) * t,
});

/**
 * Ties the corkboard to scrolling: the print in front, its red thread to a campus pin,
 * and the previous and next buttons all follow one position, so scrolling back undoes it.
 */
export function Sequence() {
  useEffect(() => {
    const board = document.querySelector<HTMLElement>(".board")!;
    const stage = board.querySelector<HTMLElement>(".stage")!;
    const prints = [...board.querySelectorAll<HTMLElement>(".print")];
    const pins = [...board.querySelectorAll<HTMLElement>(".pin, .label")];
    const shown = [...board.querySelectorAll<HTMLElement>(".snap, .credit span")];
    const roam = board.querySelector<HTMLElement>(".roam")!;
    const brass = board.querySelector<HTMLElement>(".brass")!;
    const thread = board.querySelector<SVGPathElement>(".thread path")!;
    const count = board.querySelector<HTMLElement>(".count")!;
    const ledge = board.querySelector<HTMLElement>(".ledge")!;
    const [back, ahead] = board.querySelectorAll<HTMLButtonElement>(".turn button");
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const off = new AbortController();
    const n = prints.length;
    const school = (i: number) => prints[i % n].dataset.school;

    // Each stretch carries the position from one print to another; a still stretch stays on one.
    const stretches: [len: number, from: number, to: number][] = [[EDGE, 0, 0]];
    for (let i = 1; i < n; i++) stretches.push([CHANGE, i - 1, i], [i < n - 1 ? STILL : EDGE, i, i]);
    const total = stretches.reduce((t, [len]) => t + len, 0);
    const top = () => parseFloat(getComputedStyle(stage).top) || 0;
    const run = () => board.offsetHeight - stage.offsetHeight;

    /** How far the page has scrolled through the board, in screen heights of the stretches. */
    const travel = () => Math.min(Math.max((top() - board.getBoundingClientRect().top) / run(), 0), 1) * total;
    function position(x: number) {
      for (const [len, from, to] of stretches) {
        if (x <= len) return from + (to - from) * (x / len);
        x -= len;
      }
      return n - 1;
    }
    /** Where the page rests on print i: halfway through its still stretch. */
    function rest(i: number) {
      let x = 0;
      for (const [len, from, to] of stretches) {
        if (from === i && to === i) {
          x += len / 2;
          break;
        }
        x += len;
      }
      return board.getBoundingClientRect().top + scrollY - top() + (x / total) * run();
    }

    let front = 0;
    let tied = -1;
    function frame() {
      const x = travel();
      const raw = position(x);
      const s = motion.matches ? raw : Math.round(raw);
      const k = Math.min(Math.floor(s), n - 2);
      const u = s - k;
      const w = prints[0].offsetWidth;
      const slot = (j: number): Pose => ({ x: 0.035 * w * j, y: -0.055 * w * j, s: 1 - 0.03 * j, r: 3 * j, d: 0.16 * j });
      // Put away: tipped back and down behind the front of the box, out of sight.
      const away: Pose = { x: 0, y: prints[0].offsetHeight, s: 0.97, r: 28, d: 0.2 };
      const now = (u < AWAY ? k : k + 1) % n;
      prints.forEach((el, i) => {
        const j = (i - k + n) % n;
        let p: Pose;
        let z: number;
        if (u < AWAY) {
          p = j ? slot(j) : blend(slot(0), away, ease(u / AWAY));
          z = n - j;
        } else {
          const t = ease((u - AWAY) / (1 - AWAY));
          const to = (j + n - 1) % n;
          p = j ? blend(slot(j), slot(to), t) : blend(away, slot(n - 1), t);
          // The next print lifts clear and tips toward the viewer on its way to the front.
          if (j === 1) {
            const arc = Math.sin(Math.PI * t);
            p.y -= 0.14 * w * arc;
            p.r -= 9 * arc;
          }
          z = n - to;
        }
        const still = !p.x && !p.y && !p.r && p.s === 1;
        el.style.transform = still ? "" : `translate(${p.x}px, ${p.y}px) perspective(1400px) rotateX(${p.r}deg) scale(${p.s})`;
        el.style.zIndex = String(3 + z);
        el.style.setProperty("--shade", p.d.toFixed(3));
        el.inert = i !== now;
      });

      if (now !== front) {
        front = now;
        count.textContent = `${now + 1} of ${n}`;
        roam.dataset.campus = prints[now].dataset.campus;
      }
      for (const el of shown) el.classList.toggle("on", el.dataset.school === school(now));
      back.disabled = now === 0;
      ahead.disabled = now === n - 1;
      // Past the rest on the last print, the ledge slides down out of the board (fades, with reduced motion) before the board scrolls away.
      const gone = ease(Math.min(Math.max((x - total + EDGE * 0.4) / (EDGE * 0.4), 0), 1));
      ledge.style.transform = gone && motion.matches ? `translateY(${(gone * 100).toFixed(1)}%)` : "";
      ledge.style.opacity = gone && !motion.matches ? (1 - gone).toFixed(3) : "";
      ledge.style.visibility = gone === 1 ? "hidden" : "";
      const settled = u === 0 || u === 1;
      // A campus pin stays put while consecutive prints share a university.
      const kept = school(k) === school(k + 1);
      for (const pin of pins) {
        const mine = pin.dataset.school === school(now);
        pin.classList.toggle("on", mine);
        pin.classList.toggle("named", mine && (settled || kept));
      }
      if ((settled ? now : -1) !== tied) {
        tied = settled ? now : -1;
        board.classList.remove("tied");
        if (tied >= 0) {
          place();
          void thread.getBoundingClientRect();
          board.classList.add("tied");
        }
      }
    }

    /**
     * Runs the thread from the front print's tack, around the brass pin on the open cork, to its campus pin on the map.
     * On a phone the map is left out, and a short length runs to a campus label beside the print instead.
     */
    function place() {
      if (tied < 0) return;
      const box = stage.getBoundingClientRect();
      const at = (el: Element) => {
        const r = el.getBoundingClientRect();
        return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top];
      };
      const tack = at(prints[tied].querySelector(".tack")!);
      const mine = pins.filter((p) => p.dataset.school === school(tied));
      const label = mine.find((p) => p.matches(".label"))!;
      let route: number[][];
      if (brass.offsetParent) route = [tack, at(brass), at(mine.find((p) => p.matches(".pin"))!.querySelector(".mark")!)];
      else {
        const edge = prints[tied].getBoundingClientRect().right - box.left;
        label.style.left = `${edge + 12}px`;
        label.style.top = `${tack[1] + 20}px`;
        label.style.maxWidth = `${box.width - edge - 24}px`;
        route = [tack, at(label.querySelector("i")!)];
      }
      let d = `M${tack[0].toFixed(1)} ${tack[1].toFixed(1)}`;
      for (let i = 1; i < route.length; i++) {
        const [[x1, y1], [x2, y2]] = [route[i - 1], route[i]];
        const sag = Math.hypot(x2 - x1, y2 - y1) * 0.1;
        d += `Q${((x1 + x2) / 2).toFixed(1)} ${((y1 + y2) / 2 + sag).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      }
      thread.setAttribute("d", d);
    }

    let queued = 0;
    const tick = () => {
      queued ||= requestAnimationFrame(() => {
        queued = 0;
        frame();
      });
    };
    const turn = (step: number) => scrollTo({ top: rest(Math.min(Math.max(front + step, 0), n - 1)), behavior: motion.matches ? "smooth" : "auto" });
    addEventListener("scroll", tick, { passive: true, signal: off.signal });
    addEventListener("resize", () => (frame(), place()), { signal: off.signal });
    motion.addEventListener("change", frame, { signal: off.signal });
    back.addEventListener("click", () => turn(-1), { signal: off.signal });
    ahead.addEventListener("click", () => turn(1), { signal: off.signal });
    document.fonts?.ready.then(() => !off.signal.aborted && place());
    frame();
    return () => {
      off.abort();
      cancelAnimationFrame(queued);
    };
  }, []);

  return null;
}
