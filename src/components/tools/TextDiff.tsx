"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { diffInlineText, type InlineDiffSegment } from "@/lib/converters/text-diff";
import { DiffInputPanel, InlineDiffResultView } from "./DiffViewer";

const EXAMPLE_ORIGINAL = `The quick brown fox jumps over the lazy dog.
This sentence stays exactly the same.
We will remove this whole line next.
Spring Boot makes building Java apps fast.`;

const EXAMPLE_MODIFIED = `The quick brown fox leaps over the lazy dog.
This sentence stays exactly the same.
Spring Boot makes building Java and Kotlin apps fast.
Kotlin is now the preferred language for Spring.`;

export default function TextDiff() {
  const [original, setOriginal] = useState(EXAMPLE_ORIGINAL);
  const [modified, setModified] = useState(EXAMPLE_MODIFIED);
  const [segments, setSegments] = useState<InlineDiffSegment[] | null>(null);

  function handleCompare() {
    setSegments(diffInlineText(original, modified));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <Button onClick={handleCompare} className="bg-violet-600 hover:bg-violet-500 text-white">
          Compare →
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <DiffInputPanel
          label="Original"
          value={original}
          onChange={setOriginal}
          language="plaintext"
          placeholder="Paste the original text here..."
        />
        <DiffInputPanel
          label="Modified"
          value={modified}
          onChange={setModified}
          language="plaintext"
          placeholder="Paste the modified text here..."
        />
      </div>

      <InlineDiffResultView segments={segments} />
    </div>
  );
}
