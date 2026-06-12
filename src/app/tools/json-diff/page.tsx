import type { Metadata } from "next";
import JsonDiff from "@/components/tools/JsonDiff";

export const metadata: Metadata = {
  title: "JSON Diff Checker Online — DevKit",
  description:
    "Free online JSON diff checker — compare two JSON objects structurally with sorted keys, added/removed/changed values highlighted. No upload, runs in your browser.",
  openGraph: {
    title: "JSON Diff Checker Online",
    description:
      "Compare two JSON objects structurally — sorted keys, added/removed/changed values highlighted.",
  },
};

export default function JsonDiffPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          JSON Diff <span className="text-violet-400">Checker</span>
        </h1>
        <p className="text-zinc-400">
          Compare two JSON objects structurally. Keys are sorted before comparison, so
          reordering alone won&apos;t show as a change — only real additions, removals, and value changes.
        </p>
      </div>
      <JsonDiff />
    </div>
  );
}
