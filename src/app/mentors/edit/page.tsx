import type { Metadata } from "next";
import campuses from "@/content/campuses.json";
import { Editor } from "./Editor";
import "./edit.css";

export const metadata: Metadata = {
  title: "Edit your mentor profile",
  description: "CAUSE mentors sign in with their roster email to update their directory profile.",
  robots: { index: false },
};

/** Where a mentor signs in with a code sent to their roster email and edits their own profile. */
export default function EditProfilePage() {
  const schools = campuses.map((c) => c.school).sort((a, b) => a.localeCompare(b));
  return (
    <div className="editor page pt-16 pb-16 sm:pt-24">
      <div className="placard">
        <p className="org">CAUSE Philippines</p>
        <h1>Your mentor profile</h1>
        <p className="lede">Sign in with the email you applied with to update your profile in the mentor directory, or hide it.</p>
      </div>
      <Editor schools={schools} />
    </div>
  );
}
