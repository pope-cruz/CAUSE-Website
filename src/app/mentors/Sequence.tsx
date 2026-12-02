"use client";

import { useEffect } from "react";

// How long one turn takes, and the share of it spent putting the front print away before the next one rises.
const TURN = 1100;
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
 * Turns the prints in the box with the ledge's buttons: the print in front, its red thread to a campus pin,
 * the campus snapshot and the count all follow one position, so turning back undoes a turn.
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
    const [back, ahead] = board.querySelectorAll<HTMLButtonElement>(".turn button");
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const off = new AbortController();
    const n = prints.length;
    const school = (i: number) => prints[i % n].dataset.school;

    let at = 0; // the position, in prints
    let target = 0;
    let front = 0;
    let tied = -1;
    function frame() {
      const s = at;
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
      back.disabled = target === 0;
      ahead.disabled = target === n - 1;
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

    // Each frame moves the position toward the target at one print per turn.
    let queued = 0;
    let last = 0;
    function step(t: number) {
      const by = (last ? t - last : 16) / TURN;
      last = t;
      at = Math.abs(target - at) <= by ? target : at + Math.sign(target - at) * by;
      frame();
      queued = at === target ? 0 : requestAnimationFrame(step);
      if (!queued) last = 0;
    }
    function turn(by: number) {
      target = Math.min(Math.max(target + by, 0), n - 1);
      if (motion.matches) queued ||= requestAnimationFrame(step);
      else {
        at = target;
        frame();
      }
    }
    addEventListener("resize", () => (frame(), place()), { signal: off.signal });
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
