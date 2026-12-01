"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { nav } from "@/content/site";
import { Wordmark } from "./Wordmark";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const links = nav.map((item) => (
    <li key={item.href}>
      <Link href={item.href} onClick={() => setOpen(false)} className="block py-3 font-semibold hover:underline md:py-0">
        {item.label}
      </Link>
    </li>
  ));

  return (
    <header className="page relative z-20">
      <div className="flex items-center justify-between gap-6 border-b border-line py-5">
        <Link href="/" className="shrink-0">
          <Wordmark className="h-8 w-auto" />
        </Link>
        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex gap-8">{links}</ul>
        </nav>
        <button
          ref={buttonRef}
          type="button"
          className="font-semibold underline decoration-sky underline-offset-4 md:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      <nav id={menuId} aria-label="Primary" hidden={!open} className="absolute inset-x-0 top-full border-b border-line bg-canvas px-4 min-[641px]:px-10 md:hidden">
        <ul className="py-2 text-lg">{links}</ul>
      </nav>
    </header>
  );
}
