import type { Metadata } from "next";
import TextDiff from "@/components/tools/TextDiff";

export const metadata: Metadata = {
  title: "Text Diff Checker — DevKit",
  description:
    "Free text diff checker — compare two blocks of text or code line-by-line. Additions and deletions highlighted instantly, right in your browser.",
  openGraph: {
    title: "Text Diff Checker",
    description:
      "Compare two blocks of text or code line-by-line. Additions and deletions highlighted instantly.",
  },
};

export default function TextDiffPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          Text Diff <span className="text-violet-400">Checker</span>
        </h1>
        <p className="text-zinc-400">
          Compare two blocks of text or code line-by-line. Additions and deletions are
          highlighted instantly, all in your browser.
        </p>
      </div>
      <TextDiff />
    </div>
  );
}
