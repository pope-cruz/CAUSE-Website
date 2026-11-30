"use client";

import { useEffect } from "react";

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

/** Search, scroll arrival, and the shared-element profile view for the static roster. */
export function Directory() {
  useEffect(() => {
    const $ = (id: string) => document.getElementById(id) as HTMLElement;
    const q = $("q") as HTMLInputElement;
    const pick = $("school") as HTMLInputElement;
    const schools = [...document.querySelectorAll<HTMLOptionElement>("#schools option")].map((o) => o.value);
    const sections = [...document.querySelectorAll<HTMLElement>(".directory section")];
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const off = new AbortController();
    const listen = (target: EventTarget, type: string, fn: (e: Event) => void) =>
      target.addEventListener(type, fn, { signal: off.signal });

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
      const params = new URLSearchParams();
      if (s) params.set("school", exact || pick.value.trim());
      if (text) params.set("q", text);
      const query = params.toString();
      history.replaceState(history.state, "", (query ? "?" + query : location.pathname) + location.hash);
    }

    // Rows below the fold settle into place together as they scroll in.
    let arrival: IntersectionObserver | undefined;
    function arrive() {
      const waiting = people.map((p) => p.el).filter((m) => m.getBoundingClientRect().top > innerHeight);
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
      document.querySelectorAll(".mentor.wait").forEach((m) => m.classList.remove("wait"));
    }

    // One profile open at a time; its portrait and name carry into the open view.
    let returnY: number | null = null;
    function show(target: HTMLDetailsElement | null, after: () => void) {
      const lead = target || people.find((p) => p.el.open)?.el;
      const update = () => {
        people.forEach((p) => (p.el.open = p.el === target));
        after();
      };
      if (!lead || !motion.matches || !document.startViewTransition) return update();
      lead.classList.add("moving");
      document.startViewTransition(update).finished.finally(() => lead.classList.remove("moving"));
    }
    function reveal(el: HTMLElement) {
      const top = el.getBoundingClientRect().top;
      if (top < 0 || top > innerHeight * 0.2) scrollTo(0, scrollY + top - 24);
    }
    function restore(el: HTMLElement) {
      if (returnY === null) reveal(el);
      else scrollTo(0, returnY);
      returnY = null;
      el.querySelector("summary")!.focus({ preventScroll: true });
    }
    const linked = () => {
      const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      return el?.classList.contains("mentor") ? (el as HTMLDetailsElement) : null;
    };

    people.forEach(({ el }) =>
      listen(el.querySelector("summary")!, "click", (e) => {
        e.preventDefault();
        settle();
        if (el.open) {
          if (history.state?.profile) return history.back();
          history.replaceState(null, "", location.pathname + location.search);
          return show(null, () => restore(el));
        }
        if (!people.some((p) => p.el.open)) returnY = scrollY;
        const url = location.pathname + location.search + "#" + el.id;
        history[history.state?.profile ? "replaceState" : "pushState"]({ profile: el.id }, "", url);
        show(el, () => reveal(el));
      }),
    );
    listen(window, "popstate", () => {
      const target = linked();
      const open = people.find((p) => p.el.open)?.el;
      if (target === open) return;
      show(target, () => (target ? reveal(target) : restore(open!)));
    });

    const typed = () => {
      settle();
      apply();
    };
    listen(q, "input", typed);
    listen(pick, "input", typed);
    listen($("clear"), "click", () => {
      q.value = pick.value = "";
      apply();
      q.focus();
    });
    listen($("clear-q"), "click", () => {
      q.value = "";
      apply();
      q.focus();
    });
    listen($("all-schools"), "click", () => {
      pick.value = "";
      apply();
      pick.focus();
    });

    const start = new URLSearchParams(location.search);
    q.value = start.get("q") || "";
    pick.value = start.get("school") || "";
    apply();
    const first = linked();
    if (first) {
      first.open = true;
      first.scrollIntoView();
    } else if (!location.search && motion.matches && matchMedia("(min-width: 641px)").matches) {
      arrive();
    }
    return () => {
      off.abort();
      settle();
    };
  }, []);

  return null;
}
