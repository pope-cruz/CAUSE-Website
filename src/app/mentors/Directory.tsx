"use client";

import { useEffect } from "react";
import type { Globe, Pin } from "./globe";

type Person = {
  el: HTMLDetailsElement;
  shown: HTMLElement[];
  plain: Map<HTMLElement, string>;
  intro: string[];
  help: string[];
  tokens: string[];
  why: HTMLElement;
  quote: HTMLElement | null;
};

const split = (s: string) => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const hits = (text: string, w: string) => split(text).some((t) => t.startsWith(w));
const plural = (n: number) => `${n} mentor${n === 1 ? "" : "s"}`;

// Underline every word that starts with a search term.
function paint(node: HTMLElement, text: string, words: string[]) {
  node.textContent = "";
  if (!words.length) return node.append(text);
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${words.join("|")})[\\p{L}\\p{N}]*`, "giu");
  let last = 0;
  for (const m of text.matchAll(re)) {
    node.append(text.slice(last, m.index), Object.assign(document.createElement("mark"), { textContent: m[0] }));
    last = m.index + m[0].length;
  }
  node.append(text.slice(last));
}

function clip(s: string, w: string) {
  if (s.length <= 220) return s;
  const i = Math.max(0, s.toLowerCase().search(new RegExp(`(?<![\\p{L}\\p{N}])${w}`, "u")) - 80);
  const a = i ? s.indexOf(" ", i) + 1 : 0;
  const b = s.lastIndexOf(" ", a + 200);
  return (a ? "…" : "") + s.slice(a, b) + "…";
}

// When a term is only in the mentor's intro or mentoring areas, show where.
function explain(p: Person, words: string[]) {
  const visible = [...p.plain.values(), p.el.dataset.search].join(" ");
  const missing = words.filter((w) => !hits(visible, w));
  const said = missing.length ? p.intro.find((s) => missing.some((w) => hits(s, w))) : undefined;
  const areas = missing.length ? p.help.filter((x) => missing.some((w) => hits(x, w))) : [];
  const line = said
    ? `“${clip(said, missing.find((w) => hits(said, w))!)}”`
    : areas.length
      ? `Mentors on ${areas.join(", ")}`
      : "";
  p.why.hidden = !line;
  p.why.classList.toggle("help", !said);
  if (line) paint(p.why, line, words);
  if (p.quote) p.quote.hidden = !!line;
}

const tag = (el: Element | null | undefined, name: string) => {
  if (el) (el as HTMLElement).style.viewTransitionName = name;
};

// A campus stack: the print in front sits square, the ones behind fan up and to the right.
const rear = (j: number) => {
  const d = Math.min(j, 3);
  return j ? `translate(${d * 7}px, ${d * -9}px) rotate(${d * 2.4}deg)` : "none";
};

/**
 * Search, the two views of the same directory (the mentor list and the campus map),
 * the campus stacks of prints, and opening a mentor's profile from anywhere on the page.
 */
export function Directory() {
  useEffect(() => {
    const $ = (id: string) => document.getElementById(id) as HTMLElement;
    const directory = document.querySelector<HTMLElement>(".directory")!;
    const q = $("q") as HTMLInputElement;
    const pick = $("school") as HTMLInputElement;
    const where = $("where") as HTMLInputElement;
    const schools = [...document.querySelectorAll<HTMLOptionElement>("#schools option")].map((o) => o.value);
    const sections = [...document.querySelectorAll<HTMLElement>(".directory .group")];
    const views = [...document.querySelectorAll<HTMLButtonElement>(".views button")];
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const off = new AbortController();
    const listen = <E extends Event>(target: EventTarget, type: string, fn: (e: E) => void) =>
      target.addEventListener(type, fn as EventListener, { signal: off.signal });

    const people: Person[] = [...document.querySelectorAll<HTMLDetailsElement>(".mentor")].map((el) => {
      const shown = [".who", ".school", ".field", ".words"]
        .map((s) => el.querySelector<HTMLElement>(s))
        .filter((n): n is HTMLElement => !!n);
      const plain = new Map(shown.map((n) => [n, n.textContent ?? ""]));
      const intro = [...el.querySelectorAll(".intro")].flatMap((p) => (p.textContent ?? "").split(/(?<=[.!?])\s+/));
      const help = el.dataset.help ? el.dataset.help.split("|") : [];
      const tokens = split([...plain.values(), ...intro, ...help, el.dataset.search].join(" "));
      return { el, shown, plain, intro, help, tokens, why: el.querySelector(".why")!, quote: el.querySelector(".words") };
    });
    const byId = new Map(people.map((p) => [p.el.id, p.el]));

    // The campus map. The globe's canvas module loads on idle or on first use; the stacks and the list work without it.
    const world = document.querySelector<HTMLElement>(".world")!;
    const stage = world.querySelector<HTMLElement>(".stage")!;
    const sky = stage.querySelector<HTMLElement>(".sky")!;
    const canvas = sky.querySelector("canvas")!;
    const panel = world.querySelector<HTMLElement>(".stacks")!;
    const panels = [...world.querySelectorAll<HTMLElement>(".campus")];
    const flags = [...world.querySelectorAll<HTMLElement>(".stage .flag")];
    const snaps = [...world.querySelectorAll<HTMLImageElement>(".stage .snap")];
    const mast = $("find");
    // On a laptop the map takes the height the search card leaves (directory.css).
    const fit = matchMedia("(min-width: 1180px) and (min-height: 560px)");
    const measure = new ResizeObserver(() => directory.style.setProperty("--mast", `${mast.offsetHeight}px`));
    measure.observe(mast);
    const places = [...world.querySelectorAll<HTMLButtonElement>(".atlas [data-campus]")];
    const pins: Pin[] = places.map((b) => ({
      id: b.dataset.campus!,
      name: b.dataset.school!,
      at: b.dataset.at!.split(",").map(Number) as [number, number],
    }));
    let campus: string | null = null; // null: the mentor list; "": the campus map with nothing chosen
    let focused = false;
    let globe: Globe | undefined;
    let loading: Promise<Globe> | undefined;
    // A campus is named by its own words and its mentors' extra search terms, such as nyu or penn.
    const names = new Map(
      pins.map((p) => [p.id, split([p.name, ...people.filter((m) => m.el.dataset.school === p.name).map((m) => m.el.dataset.search)].join(" "))]),
    );
    let tally = new Map<string, number>();
    let guess: { id: string; named: boolean } | null = null;
    let follow = 0;
    let turn = 0;

    const load = () =>
      (loading ??= import("./globe").then(({ mountGlobe }) => {
        if (off.signal.aborted) throw new Error("unmounted");
        globe = mountGlobe(sky, canvas, pins, (id) => explore(id));
        globe.counts(tally, !!(q.value.trim() || pick.value.trim()));
        canvas.hidden = false;
        sky.querySelector(".earth")!.remove();
        return globe;
      }));

    // Stacks of prints, one per campus. Only the front print takes focus; a print behind can be clicked forward.
    const fronts = new Map<HTMLElement, number>();
    const stack = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>(".pile .print")].filter((p) => !p.hidden);
    function arrange(el: HTMLElement) {
      const live = stack(el);
      const f = Math.min(fronts.get(el) ?? 0, Math.max(0, live.length - 1));
      fronts.set(el, f);
      live.forEach((p, i) => {
        const j = (i - f + live.length) % live.length;
        p.style.transform = j ? rear(j) : "";
        p.style.zIndex = String(20 - j);
        p.toggleAttribute("aria-hidden", j > 0);
        p.querySelector<HTMLElement>(".meet")!.tabIndex = j ? -1 : 0;
      });
      el.querySelector<HTMLElement>(".turn")!.hidden = live.length < 2;
      el.querySelector(".count")!.textContent = `${f + 1} of ${live.length}`;
    }
    /** Bring print i to the front. Going forward, the old front slides out left and tucks in behind; otherwise print i slides out and lands on top. */
    function bring(el: HTMLElement, i: number, forward = false) {
      const live = stack(el);
      const f = fronts.get(el) ?? 0;
      if (live.length < 2 || i === f) return;
      live.forEach((p) => p.getAnimations().forEach((a) => a.finish()));
      const mover = forward ? live[f] : live[i];
      const [before, from] = [mover.style.transform || "none", forward ? "30" : mover.style.zIndex];
      fronts.set(el, i);
      arrange(el);
      if (!motion.matches) return;
      const [after, to] = [mover.style.transform || "none", forward ? mover.style.zIndex : "30"];
      // Clear of the stack at the turning point, the print changes layers.
      const out = forward ? "translate(-62%, 4%) rotate(-7deg)" : "translate(55%, -6%) rotate(5deg)";
      mover.animate(
        [
          { transform: before, zIndex: from },
          { transform: out, zIndex: from, offset: 0.45 },
          { transform: out, zIndex: to, offset: 0.5 },
          { transform: after, zIndex: to },
        ],
        { duration: 620, easing: "cubic-bezier(0.3, 0.7, 0.2, 1)" },
      );
    }
    function step(el: HTMLElement, by: number) {
      const n = stack(el).length;
      if (n < 2) return;
      bring(el, ((fronts.get(el) ?? 0) + by + n) % n, by > 0);
    }
    /** A campus's prints come forward once its pin is reached, back to front. */
    function deal(el: HTMLElement) {
      arrange(el);
      if (!motion.matches) return;
      const live = stack(el);
      const f = fronts.get(el) ?? 0;
      live.forEach((p, i) => {
        const j = (i - f + live.length) % live.length;
        p.animate(
          [{ transform: "translate(40%, 10%) rotate(8deg)", opacity: 0 }, { transform: rear(j), opacity: 1 }],
          { duration: 520, delay: (live.length - 1 - j) * 70, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "backwards" },
        );
      });
    }
    panels.forEach((el) => {
      if (!el.dataset.id) return;
      arrange(el);
      const [back, ahead] = el.querySelectorAll<HTMLButtonElement>(".turn button");
      listen(back, "click", () => step(el, -1));
      listen(ahead, "click", () => step(el, 1));
    });

    function show() {
      directory.dataset.view = campus === null ? "list" : "campuses";
      world.classList.toggle("exploring", campus !== null);
      views.forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.view === "list") === (campus === null))));
    }

    /** quiet: the search moved the globe, so the page stays put and focus stays in the search. */
    function explore(id: string, animate = true, quiet = false) {
      const mine = ++turn;
      // Opened with nothing chosen, the map turns to the search's likeliest campus, or the first time, to the mentor in front on the corkboard.
      if (!id) id = guess?.id ?? (focused ? "" : (document.querySelector<HTMLElement>(".board .print:not([inert])")?.dataset.campus ?? ""));
      focused = true;
      if (!panels.some((el) => el.dataset.id === id)) id = "";
      campus = id;
      show();
      panel.setAttribute("aria-live", quiet ? "off" : "polite");
      for (const el of panels) {
        el.hidden = el.dataset.id !== id;
        el.classList.remove("ready");
      }
      flags.forEach((f) => (f.hidden = f.dataset.id !== id));
      snaps.forEach((s) => (s.hidden = true));
      places.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.campus === id)));
      sync();
      const shown = panels.find((el) => !el.hidden)!;
      const snap = snaps.find((s) => s.dataset.id === id);
      if (snap) snap.loading = "eager";
      const photo = Promise.race([snap?.decode().catch(() => {}), new Promise((r) => setTimeout(r, 900))]);
      const moved = load()
        .then((g) => g.select(id || null, animate))
        .catch(() => true);
      Promise.all([photo, moved]).then(([, done]) => {
        if (mine !== turn || !done) return;
        shown.classList.add("ready");
        if (snap) snap.hidden = false;
        // A link straight to a campus opens on its stack already dealt.
        if (id && animate) deal(shown);
      });
      if (quiet) return;
      const behavior = motion.matches ? "smooth" : "auto";
      // On a laptop the search card and the whole map fill the window; side by side on a tablet, the map comes into view
      // under the switch back to the list; stacked on a phone, the campus's prints do.
      if (fit.matches) {
        if (Math.abs(mast.getBoundingClientRect().top - 12) > 2) mast.scrollIntoView({ behavior });
        return;
      }
      const wide = matchMedia("(min-width: 780px)").matches;
      const box = (wide ? views[0].parentElement! : panel).getBoundingClientRect();
      if (box.top < 0 || box.top > innerHeight * (wide ? 0.4 : 0.75)) {
        scrollTo({ top: scrollY + box.top - (wide ? 16 : innerHeight * 0.3), behavior });
      }
    }
    function leave() {
      ++turn;
      campus = null;
      show();
      panels.forEach((el) => (el.hidden = true));
      flags.forEach((f) => (f.hidden = true));
      snaps.forEach((s) => (s.hidden = true));
      places.forEach((b) => b.setAttribute("aria-pressed", "false"));
      sync();
      globe?.select(null, false);
    }

    function sync() {
      const params = new URLSearchParams();
      const s = pick.value.trim();
      if (s) params.set("school", schools.find((x) => x.toLowerCase() === s.toLowerCase()) || s);
      if (q.value.trim()) params.set("q", q.value.trim());
      if (campus) params.set("campus", campus);
      const query = params.toString();
      history.replaceState(history.state, "", (query ? "?" + query : location.pathname) + location.hash);
    }

    function apply() {
      const text = q.value.trim();
      const words = split(text);
      const s = pick.value.trim().toLowerCase();
      for (const p of people) {
        const hit = p.el.dataset.school!.toLowerCase().includes(s) && words.every((w) => p.tokens.some((t) => t.startsWith(w)));
        p.el.hidden = !hit;
        if (!hit) continue;
        p.shown.forEach((n) => paint(n, p.plain.get(n)!, n.classList.contains("school") ? [...words, ...split(s)] : words));
        explain(p, words);
      }
      let shown = 0;
      sections.forEach((sec) => {
        const n = sec.querySelectorAll(".mentor:not([hidden])").length;
        sec.hidden = !n;
        sec.querySelector("h2 span")!.textContent = String(n);
        shown += n;
      });
      const exact = schools.find((x) => x.toLowerCase() === s);
      const at = s ? ` at ${exact || "“" + pick.value.trim() + "”"}` : "";
      const what = text ? ` matching “${text}”` : "";
      $("count").textContent =
        s || text ? `${shown} of ${people.length} mentors${at}${what}` : `${people.length} mentors at ${schools.length} universities`;
      $("clear").hidden = !(s || text);
      $("none").hidden = shown > 0;
      $("none-text").textContent = `No mentors${at}${what}.`;
      $("all-schools").hidden = !s;
      $("clear-q").hidden = !text;

      // Campus counts and stacks follow the same filters as the list.
      const bySchool = new Map<string, number>();
      for (const p of people) if (!p.el.hidden && p.el.dataset.school) bySchool.set(p.el.dataset.school, (bySchool.get(p.el.dataset.school) ?? 0) + 1);
      const searching = !!(s || text);
      for (const b of places) {
        const n = bySchool.get(b.dataset.school!) ?? 0;
        b.querySelector(".n")!.textContent = String(n);
        b.classList.toggle("empty", !n);
        b.parentElement!.hidden = !b.dataset.school!.toLowerCase().includes(s) || (searching && !n);
      }
      world.querySelector(".atlas h2 span")!.textContent = String(places.filter((b) => !b.parentElement!.hidden).length);
      for (const el of panels) {
        const prints = [...el.querySelectorAll<HTMLElement>(".pile .print")];
        if (!prints.length) continue;
        prints.forEach((p) => (p.hidden = !!byId.get(p.dataset.id!)?.hidden));
        const n = prints.filter((p) => !p.hidden).length;
        el.querySelector(".tally")!.textContent = searching
          ? `${n} of ${plural(prints.length)} ${n === 1 ? "matches" : "match"} your search`
          : plural(prints.length);
        arrange(el);
      }
      tally = new Map(pins.map((p) => [p.id, bySchool.get(p.name) ?? 0]));
      globe?.counts(tally, searching);

      // The most likely campus: the chosen university, then one the search names, then the most matches.
      const live = pins.filter((p) => tally.get(p.id));
      const named = live.filter((p) => words.length && words.every((w) => names.get(p.id)!.some((t) => t.startsWith(w))));
      const pool = exact ? live.filter((p) => p.name === exact) : named.length && named.length <= 3 ? named : live;
      const top = searching
        ? pool.sort((a, b) => tally.get(b.id)! - tally.get(a.id)! || +(b.id === campus) - +(a.id === campus) || a.name.localeCompare(b.name))[0]
        : undefined;
      guess = top ? { id: top.id, named: pool !== live } : null;
      const best = $("best");
      best.hidden = !top;
      if (top) {
        const go = best.querySelector("button")!;
        go.dataset.campus = top.id;
        go.textContent = top.name;
        best.querySelector("span")!.textContent = `, ${plural(tally.get(top.id)!)}`;
      }
      sync();
    }

    // On the campus map, the globe follows the search to its most likely campus once typing pauses.
    function track(wait: number) {
      clearTimeout(follow);
      if (campus === null) return;
      follow = window.setTimeout(() => {
        if (!guess || campus === guess.id) return;
        if (campus === "" || guess.named || !tally.get(campus!)) explore(guess.id, wait > 0, true);
      }, wait);
    }

    // Rows and section headings below the fold settle into place once, a row at a time.
    let arrival: IntersectionObserver | undefined;
    function arrive() {
      const waiting = [...sections.map((s) => s.querySelector<HTMLElement>(".tag")!), ...people.map((p) => p.el)].filter((m) => m.getBoundingClientRect().top > innerHeight);
      waiting.forEach((m) => m.classList.add("wait"));
      arrival = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            const row = (e.target as HTMLElement).offsetTop;
            waiting
              .filter((m) => m.offsetTop === row)
              .forEach((m) => {
                m.classList.remove("wait");
                arrival!.unobserve(m);
              });
          }),
        { threshold: 0.15 },
      );
      waiting.forEach((m) => arrival!.observe(m));
    }
    function settle() {
      arrival?.disconnect();
      document.querySelectorAll(".wait").forEach((m) => m.classList.remove("wait"));
    }

    // One profile open at a time. Opened from a print, the profile is the print turned over;
    // opened in the list, the portrait and name carry into the open profile and back.
    let returnY: number | null = null;
    let origin: HTMLElement | null = null;
    function morph(el: HTMLDetailsElement, update: () => void) {
      const parts = [el.querySelector(".frame"), el.querySelector(".who")];
      if (!motion.matches || !document.startViewTransition) return update();
      parts.forEach((p, i) => tag(p, ["portrait", "who"][i]));
      document.startViewTransition(update).finished.finally(() => parts.forEach((p) => tag(p, "")));
    }

    function open(el: HTMLDetailsElement, from: HTMLElement | null, push = true) {
      settle();
      if (el.hidden) {
        q.value = pick.value = where.value = "";
        apply();
        track(0);
      }
      if (!people.some((p) => p.el.open)) {
        returnY = scrollY;
        origin = from;
      }
      if (push) {
        const url = location.pathname + location.search + "#" + el.id;
        history[history.state?.profile ? "replaceState" : "pushState"]({ profile: el.id }, "", url);
      }
      const update = () => {
        people.forEach((p) => (p.el.open = p.el === el));
        reveal(el);
      };
      if (!from?.closest(".print")) return morph(el, update);
      update();
      if (!motion.matches) return;
      el.classList.remove("turned");
      void el.offsetWidth;
      el.classList.add("turned");
    }
    function close(el: HTMLDetailsElement) {
      const back = origin?.isConnected ? origin : null;
      origin = null;
      const print = back?.closest<HTMLElement>(".print");
      const update = () => {
        el.open = false;
        el.classList.remove("turned");
        if (returnY === null) reveal(el);
        else scrollTo(0, returnY);
        returnY = null;
        (print?.querySelector<HTMLElement>(".meet") ?? back ?? el.querySelector("summary")!).focus({ preventScroll: true });
        const mark = print ?? el;
        mark.classList.remove("returned");
        void mark.offsetWidth;
        mark.classList.add("returned");
      };
      if (print) update();
      else morph(el, update);
    }
    function reveal(el: HTMLElement) {
      const top = el.getBoundingClientRect().top;
      if (top < 0 || top > innerHeight * 0.2) scrollTo(0, scrollY + top - 24);
    }
    const linked = () => byId.get(decodeURIComponent(location.hash.slice(1))) ?? null;

    function shut(el: HTMLDetailsElement) {
      if (history.state?.profile) return history.back();
      history.replaceState(null, "", location.pathname + location.search);
      close(el);
    }
    people.forEach(({ el }) => {
      listen(el.querySelector("summary")!, "click", (e) => {
        e.preventDefault();
        if (el.open) shut(el);
        else open(el, el.querySelector("summary"));
      });
      listen(el.querySelector(".x")!, "click", () => shut(el));
      listen(el, "animationend", () => el.classList.remove("turned"));
    });
    listen<MouseEvent>(document, "click", (e) => {
      const target = e.target as Element;
      // A print showing behind the front one comes forward instead of opening.
      const behind = target.closest<HTMLElement>(".pile .print[aria-hidden]");
      if (behind) {
        e.preventDefault();
        const el = behind.closest<HTMLElement>(".campus")!;
        return bring(el, stack(el).indexOf(behind));
      }
      const opener = target.closest<HTMLAnchorElement>("a[data-open]");
      const el = opener && byId.get(opener.hash.slice(1));
      if (el && !(e.metaKey || e.ctrlKey || e.shiftKey || e.button)) {
        e.preventDefault();
        if (el.open) reveal(el);
        else open(el, opener);
        return;
      }
      const chooser = target.closest<HTMLElement>("button[data-campus]");
      if (chooser) explore(chooser.dataset.campus!);
      if (target.closest('.views [data-view="list"]')) leave();
      // Find a mentor jumps straight past the corkboard to the search.
      if (target.closest('a[href="#find"]')) {
        e.preventDefault();
        $("find").scrollIntoView();
        q.focus({ preventScroll: true });
      }
      const zoom = target.closest<HTMLElement>("[data-zoom]");
      if (zoom) load().then((g) => g.zoom(+zoom.dataset.zoom!), () => {});
    });
    places.forEach((b) => {
      const on = () => globe?.hover(b.dataset.campus!);
      const out = () => globe?.hover(null);
      listen(b, "pointerenter", on);
      listen(b, "focus", on);
      listen(b, "pointerleave", out);
      listen(b, "blur", out);
    });
    listen(window, "popstate", () => {
      const target = linked();
      const current = people.find((p) => p.el.open)?.el;
      if (target === current) return;
      if (target) open(target, null, false);
      else if (current) close(current);
    });

    const typed = () => {
      settle();
      apply();
      track(350);
    };
    listen(q, "input", typed);
    // The university box above the list and the filter beside the globe are one filter.
    listen(pick, "input", () => {
      where.value = pick.value;
      typed();
    });
    listen(where, "input", () => {
      pick.value = where.value;
      typed();
    });
    const reset = (field: HTMLInputElement, clearQ: boolean, clearSchool: boolean) => {
      if (clearQ) q.value = "";
      if (clearSchool) pick.value = where.value = "";
      apply();
      track(0);
      field.focus();
    };
    listen($("clear"), "click", () => reset(q, true, true));
    listen($("clear-q"), "click", () => reset(q, true, false));
    listen($("all-schools"), "click", () => reset(pick, false, true));

    const start = new URLSearchParams(location.search);
    q.value = start.get("q") || "";
    pick.value = where.value = start.get("school") || "";
    apply();
    if (start.has("campus")) {
      focused = true;
      explore(start.get("campus")!, false, true);
    }
    const first = linked();
    if (first) {
      if (first.hidden) {
        q.value = pick.value = where.value = "";
        apply();
      }
      first.open = true;
      first.scrollIntoView();
    } else if (location.search || location.hash === "#find") {
      // Arriving with a search or a campus, such as a university link from the home page, or at the search itself, skips the corkboard.
      // The #find is dropped so the profiles' own hashes are all the history holds.
      if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);
      $("find").scrollIntoView();
    } else if (motion.matches && matchMedia("(min-width: 641px)").matches) {
      arrive();
    }
    const idle = window.requestIdleCallback ?? ((fn: () => void) => setTimeout(fn, 1200));
    idle(() => load().catch(() => {}));
    return () => {
      off.abort();
      measure.disconnect();
      clearTimeout(follow);
      settle();
      globe?.destroy();
    };
  }, []);

  return null;
}
