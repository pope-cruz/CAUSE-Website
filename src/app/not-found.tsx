import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="page pt-24">
      <h1 className="text-5xl font-semibold tracking-tight">This page doesn’t exist.</h1>
      <p className="mt-4 max-w-[34em] text-lg text-muted">
        The link may be out of date. Everything about CAUSE Philippines starts on the home page.
      </p>
      <p className="mt-8 flex gap-10">
        <Link href="/" className="more">
          Home page
        </Link>
        <Link href="/mentors" className="more">
          Mentor directory
        </Link>
      </p>
    </div>
  );
}
