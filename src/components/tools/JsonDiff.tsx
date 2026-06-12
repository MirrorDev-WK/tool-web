"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { diffJsonValues, extractErrorLine, JsonParseError, type DiffPart } from "@/lib/converters/text-diff";
import { DiffInputPanel, DiffResultView } from "./DiffViewer";

const EXAMPLE_ORIGINAL = `{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "active": true
}`;

const EXAMPLE_MODIFIED = `{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "active": true,
  "id": 1,
  "role": "admin"
}`;

export default function JsonDiff() {
  const [original, setOriginal] = useState(EXAMPLE_ORIGINAL);
  const [modified, setModified] = useState(EXAMPLE_MODIFIED);
  const [parts, setParts] = useState<DiffPart[] | null>(null);
  const [error, setError] = useState("");
  const [originalErrorLine, setOriginalErrorLine] = useState<number | null>(null);
  const [modifiedErrorLine, setModifiedErrorLine] = useState<number | null>(null);

  function handleCompare() {
    try {
      setParts(diffJsonValues(original, modified));
      setError("");
      setOriginalErrorLine(null);
      setModifiedErrorLine(null);
    } catch (e) {
      if (e instanceof JsonParseError) {
        setError(e.message);
        const line = extractErrorLine(e.message);
        setOriginalErrorLine(e.side === "original" ? line : null);
        setModifiedErrorLine(e.side === "modified" ? line : null);
      } else {
        setError((e as Error).message);
        setOriginalErrorLine(null);
        setModifiedErrorLine(null);
      }
      setParts(null);
    }
  }

  function formatJson(side: "original" | "modified") {
    const value = side === "original" ? original : modified;
    const setValue = side === "original" ? setOriginal : setModified;
    const setErrorLine = side === "original" ? setOriginalErrorLine : setModifiedErrorLine;
    const label = side === "original" ? "Original" : "Modified";
    try {
      setValue(JSON.stringify(JSON.parse(value), null, 2));
      setError("");
      setErrorLine(null);
      setParts(null);
    } catch (e) {
      const message = (e as Error).message;
      setError(`Invalid JSON (${label}): ${message}`);
      setErrorLine(extractErrorLine(message));
    }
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
          onChange={(value) => { setOriginal(value); setOriginalErrorLine(null); }}
          language="json"
          placeholder="Paste the original JSON here..."
          onFormat={() => formatJson("original")}
          errorLine={originalErrorLine ?? undefined}
        />
        <DiffInputPanel
          label="Modified"
          value={modified}
          onChange={(value) => { setModified(value); setModifiedErrorLine(null); }}
          language="json"
          placeholder="Paste the modified JSON here..."
          onFormat={() => formatJson("modified")}
          errorLine={modifiedErrorLine ?? undefined}
        />
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-950/20 px-4 py-2.5 text-xs font-mono text-red-400 flex items-start gap-2">
          <span className="shrink-0 mt-0.5">⚠</span>
          <span>{error}</span>
        </div>
      )}

      <DiffResultView parts={parts} />
    </div>
  );
}
