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

/** Search, the campus globe, and the shared-element profile view for the static roster. */
export function Directory() {
  useEffect(() => {
    const $ = (id: string) => document.getElementById(id) as HTMLElement;
    const q = $("q") as HTMLInputElement;
    const pick = $("school") as HTMLInputElement;
    const schools = [...document.querySelectorAll<HTMLOptionElement>("#schools option")].map((o) => o.value);
    const sections = [...document.querySelectorAll<HTMLElement>(".directory .group")];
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

    // The globe. Its canvas module loads on idle or on first use; the panel and list work without it.
    const world = document.querySelector<HTMLElement>(".world")!;
    const stage = world.querySelector<HTMLElement>(".stage")!;
    const sky = stage.querySelector<HTMLElement>(".sky")!;
    const canvas = sky.querySelector("canvas")!;
    const panel = world.querySelector<HTMLElement>(".panel")!;
    const panels = [...world.querySelectorAll<HTMLElement>(".campus")];
    const places = [...world.querySelectorAll<HTMLButtonElement>(".atlas [data-campus]")];
    const pins: Pin[] = places.map((b) => ({
      id: b.dataset.campus!,
      name: b.dataset.school!,
      at: b.dataset.at!.split(",").map(Number) as [number, number],
    }));
    let campus: string | null = null; // null: globe closed; "": open with nothing chosen
    let auto = false; // the search opened the globe, so clearing the search closes it
    let starter: HTMLElement | null = null;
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

    // The photo behind the opening changes to the campus the globe lands on, with its credit.
    const backdrop = document.querySelector<HTMLElement>(".backdrop")!;
    const home = backdrop.dataset.id!;
    function scene(id: string) {
      const cap = panels.find((el) => el.dataset.id === id)?.querySelector(".shot figcaption");
      if (backdrop.dataset.id === id || !cap || !places.some((b) => b.dataset.campus === id && "wide" in b.dataset)) return;
      backdrop.dataset.id = id;
      const img = new Image();
      img.alt = "";
      img.src = `/campuses/${id}-wide.jpg`;
      img.decode().then(() => {
        if (backdrop.dataset.id !== id) return;
        const old = [...backdrop.querySelectorAll("img")];
        old.forEach((o) => o.classList.remove("in"));
        setTimeout(() => old.forEach((o) => o.remove()), motion.matches ? 900 : 0);
        backdrop.append(img);
        img.getBoundingClientRect();
        img.classList.add("in");
        $("credit").replaceChildren(`${places.find((b) => b.dataset.campus === id)!.dataset.school}. `, ...[...cap.childNodes].map((n) => n.cloneNode(true)));
      }, () => {});
    }

    // The campus tour shows the stop whose step crosses the middle of the screen.
    const tour = document.querySelector<HTMLElement>(".tour")!;
    const skip = document.getElementById("skip")!;
    const stops = [...tour.querySelectorAll<HTMLElement>(".stop")];
    const shots = [...tour.querySelectorAll<HTMLElement>(".pin > img")];
    const steps = [...tour.querySelectorAll<HTMLElement>(".steps > div")];
    const show = (i: number) => [stops, shots].forEach((list) => list.forEach((el, j) => el.classList.toggle("on", i === j)));
    const stepper = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && show(steps.indexOf(e.target as HTMLElement))), {
      rootMargin: "-50% 0px",
    });
    steps.forEach((el) => stepper.observe(el));
    stops.forEach((el, i) =>
      listen(el, "focusin", () => {
        if (el.classList.contains("on")) return;
        show(i);
        steps[i].scrollIntoView({ block: "center" });
      }),
    );

    const load = () =>
      (loading ??= import("./globe").then(({ mountGlobe }) => {
        if (off.signal.aborted) throw new Error("unmounted");
        globe = mountGlobe(sky, canvas, pins, (id) => explore(id));
        globe.counts(tally, !!(q.value.trim() || pick.value.trim()));
        canvas.hidden = false;
        sky.querySelector(".earth")!.remove();
        return globe;
      }));

    /** quiet: the search moved the globe, so the page stays put and focus stays in the search. */
    function explore(id: string, animate = true, quiet = false) {
      const mine = ++turn;
      if (!panels.some((el) => el.dataset.id === id)) id = "";
      if (quiet && campus === null) starter = null;
      auto = quiet && (campus === null || auto);
      campus = id;
      panel.setAttribute("aria-live", auto ? "off" : "polite");
      world.classList.add("exploring");
      world.classList.toggle("auto", auto);
      for (const el of panels) {
        el.hidden = el.dataset.id !== id;
        el.classList.remove("ready");
      }
      places.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.campus === id)));
      sync();
      const shown = panels.find((el) => !el.hidden)!;
      // Wait for the campus photo only when it is on show; a lazy image that is not displayed never loads.
      const img = shown.querySelector<HTMLImageElement>(".shot img");
      const photo = img?.offsetParent ? img.decode().catch(() => {}) : undefined;
      const moved = load()
        .then((g) => g.select(id || null, animate))
        .catch(() => true);
      Promise.all([photo, moved]).then(([, done]) => {
        if (mine !== turn) return;
        if (done) shown.classList.add("ready");
        if (id) scene(id);
      });
      const top = stage.getBoundingClientRect().top;
      if (!quiet && (top < 0 || top > innerHeight * 0.6)) stage.scrollIntoView({ behavior: motion.matches ? "smooth" : "auto" });
    }
    function leave() {
      ++turn;
      campus = null;
      auto = false;
      world.classList.remove("exploring", "auto");
      panels.forEach((el) => (el.hidden = true));
      places.forEach((b) => b.setAttribute("aria-pressed", "false"));
      sync();
      globe?.select(null);
      scene(home);
      starter?.focus({ preventScroll: true });
    }

    function sync() {
      const params = new URLSearchParams();
      const s = pick.value.trim();
      if (s) params.set("school", schools.find((x) => x.toLowerCase() === s.toLowerCase()) || s);
      if (q.value.trim()) params.set("q", q.value.trim());
      if (campus !== null && !auto) params.set("campus", campus);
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
      const where = s ? ` at ${exact || "“" + pick.value.trim() + "”"}` : "";
      const what = text ? ` matching “${text}”` : "";
      $("count").textContent =
        s || text ? `${shown} of ${people.length} mentors${where}${what}` : `${people.length} mentors at ${schools.length} universities`;
      $("clear").hidden = !(s || text);
      $("none").hidden = shown > 0;
      $("none-text").textContent = `No mentors${where}${what}.`;
      $("all-schools").hidden = !s;
      $("clear-q").hidden = !text;

      // Campus counts follow the same filters as the roster.
      const bySchool = new Map<string, number>();
      for (const p of people) if (!p.el.hidden && p.el.dataset.school) bySchool.set(p.el.dataset.school, (bySchool.get(p.el.dataset.school) ?? 0) + 1);
      const searching = !!(s || text);
      tour.hidden = searching;
      skip.hidden = searching;
      for (const b of places) {
        const n = bySchool.get(b.dataset.school!) ?? 0;
        b.querySelector(".n")!.textContent = String(n);
        b.classList.toggle("empty", !n);
        b.parentElement!.hidden = !b.dataset.school!.toLowerCase().includes(s) || (searching && !n);
      }
      world.querySelector(".atlas h2 span")!.textContent = String(places.filter((b) => !b.parentElement!.hidden).length);
      for (const el of panels) {
        const items = [...el.querySelectorAll<HTMLElement>("li")];
        if (!items.length) continue;
        items.forEach((li) => (li.hidden = !!byId.get(li.dataset.id!)?.hidden));
        const n = items.filter((li) => !li.hidden).length;
        el.querySelector(".tally")!.textContent = s || text ? `${n} of ${plural(items.length)} ${n === 1 ? "matches" : "match"} your search` : plural(items.length);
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

    // The globe follows the search to its most likely campus once typing pauses.
    function track(wait: number) {
      clearTimeout(follow);
      follow = window.setTimeout(() => {
        if (!guess) return auto && leave();
        if (campus === guess.id) return;
        if (campus === null || campus === "" || auto || guess.named || !tally.get(campus)) explore(guess.id, wait > 0, true);
      }, guess ? wait : 0);
    }

    // Rows and section headings below the fold settle into place once, a row at a time.
    let arrival: IntersectionObserver | undefined;
    function arrive() {
      const waiting = [...sections, ...people.map((p) => p.el)].filter((m) => m.getBoundingClientRect().top > innerHeight);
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

    // One profile open at a time. The portrait that was clicked, in the roster, the
    // opening, or a campus panel, carries into the open profile and back.
    let returnY: number | null = null;
    let origin: HTMLElement | null = null;
    function morph(pairs: [Element | null | undefined, () => Element | null | undefined][], update: () => void) {
      const names = ["portrait", "who"];
      if (!pairs[0][0] || !motion.matches || !document.startViewTransition) return update();
      const after: (Element | null | undefined)[] = [];
      pairs.forEach(([before], i) => tag(before, names[i]));
      document
        .startViewTransition(() => {
          pairs.forEach(([before]) => tag(before, ""));
          update();
          pairs.forEach(([, next], i) => tag(after[i] = next(), names[i]));
        })
        .finished.finally(() => after.forEach((el) => tag(el, "")));
    }
    const portrait = (from: HTMLElement) => from.closest(".lead, li")?.querySelector("img");
    const own = (el: HTMLDetailsElement): [Element | null, () => Element | null][] => [
      [el.querySelector(".frame"), () => el.querySelector(".frame")],
      [el.querySelector(".who"), () => el.querySelector(".who")],
    ];

    function open(el: HTMLDetailsElement, from: HTMLElement | null, push = true) {
      settle();
      if (el.hidden) {
        q.value = pick.value = "";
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
      const pairs = from && !el.contains(from) ? [[portrait(from), () => el.querySelector(".frame")] as const] : own(el);
      morph([...pairs] as [Element | null, () => Element | null][], () => {
        people.forEach((p) => (p.el.open = p.el === el));
        reveal(el);
      });
    }
    function close(el: HTMLDetailsElement) {
      const back = origin?.isConnected ? origin : null;
      origin = null;
      const pairs = back && !el.contains(back) ? [[el.querySelector(".frame"), () => portrait(back)] as const] : own(el);
      morph([...pairs] as [Element | null, () => Element | null][], () => {
        el.open = false;
        if (returnY === null) reveal(el);
        else scrollTo(0, returnY);
        returnY = null;
        (back ?? el.querySelector("summary")!).focus({ preventScroll: true });
        const mark = back && !el.contains(back) ? back.closest(".lead, li") : el;
        mark?.classList.remove("returned");
        void (mark as HTMLElement | null)?.offsetWidth;
        mark?.classList.add("returned");
      });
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
    });
    listen<MouseEvent>(document, "click", (e) => {
      const target = e.target as Element;
      const opener = target.closest<HTMLAnchorElement>("a[data-open]");
      const el = opener && byId.get(opener.hash.slice(1));
      if (el && !(e.metaKey || e.ctrlKey || e.shiftKey || e.button)) {
        e.preventDefault();
        if (el.open) reveal(el);
        else open(el, opener);
        return;
      }
      const chooser = target.closest<HTMLElement>("[data-campus]");
      if (chooser) {
        if (campus === null) starter = chooser;
        explore(chooser.dataset.campus!);
      }
      const zoom = target.closest<HTMLElement>("[data-zoom]");
      if (zoom) load().then((g) => g.zoom(+zoom.dataset.zoom!), () => {});
      if (target.closest(".panel .close")) leave();
    });
    places.forEach((b) => {
      const show = () => globe?.hover(b.dataset.campus!);
      const hide = () => globe?.hover(null);
      listen(b, "pointerenter", show);
      listen(b, "focus", show);
      listen(b, "pointerleave", hide);
      listen(b, "blur", hide);
    });
    listen<KeyboardEvent>(document, "keydown", (e) => {
      if (e.key === "Escape" && campus !== null && !people.some((p) => p.el.open) && e.target !== q && e.target !== pick) leave();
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
    listen(pick, "input", typed);
    listen($("clear"), "click", () => {
      q.value = pick.value = "";
      apply();
      track(0);
      q.focus();
    });
    listen($("clear-q"), "click", () => {
      q.value = "";
      apply();
      track(0);
      q.focus();
    });
    listen($("all-schools"), "click", () => {
      pick.value = "";
      apply();
      track(0);
      pick.focus();
    });

    const start = new URLSearchParams(location.search);
    q.value = start.get("q") || "";
    pick.value = start.get("school") || "";
    if (start.has("campus")) explore(start.get("campus")!, false);
    apply();
    track(0);
    const first = linked();
    if (first) {
      if (first.hidden) {
        q.value = pick.value = "";
        apply();
        track(0);
      }
      first.open = true;
      first.scrollIntoView();
    } else if (!location.search && motion.matches && matchMedia("(min-width: 641px)").matches) {
      arrive();
    }
    const idle = window.requestIdleCallback ?? ((fn: () => void) => setTimeout(fn, 1200));
    idle(() => load().catch(() => {}));
    return () => {
      off.abort();
      clearTimeout(follow);
      stepper.disconnect();
      settle();
      globe?.destroy();
    };
  }, []);

  return null;
}
