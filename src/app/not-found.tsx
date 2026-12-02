import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
};

/** An empty spot on the board: a placard saying so, and the two ways back. */
export default function NotFound() {
  return (
    <div className="page pt-16 pb-8 sm:pt-24">
      <div className="max-w-[34rem]">
        <div className="placard">
          <h1>This page doesn’t exist.</h1>
          <p className="lede">The link may be out of date. Everything about CAUSE Philippines starts on the home page.</p>
        </div>
        <p className="go">
          <Link href="/" className="seek">
            Home page
          </Link>
          <Link href="/mentors" className="roam">
            Mentor directory
          </Link>
        </p>
      </div>
    </div>
  );
}
