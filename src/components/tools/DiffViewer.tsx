"use client";

import { useEffect, useRef, useState } from "react";
import { codeToHtml } from "shiki";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import CodeEditor from "@/components/ui/CodeEditor";
import { intellijDarcula } from "@/lib/shiki-theme";
import type { DiffPart, InlineDiffSegment } from "@/lib/converters/text-diff";

export function LineNumbers({ text, className }: { text: string; className?: string }) {
  const count = text.split("\n").length;
  return (
    <div
      className={`select-none text-right text-zinc-600 font-mono text-sm leading-[1.6] py-3 pr-3 pl-3 ${className ?? ""}`}
      aria-hidden
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>{i + 1}</div>
      ))}
    </div>
  );
}

interface DiffInputPanelProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  language: "kotlin" | "json" | "plaintext" | "yaml" | "properties" | "xml";
  placeholder?: string;
  onFormat?: () => void;
  errorLine?: number;
}

export function DiffInputPanel({ label, value, onChange, language, placeholder, onFormat, errorLine }: DiffInputPanelProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between h-8">
        <Label className="text-zinc-400 text-xs uppercase tracking-wide">{label}</Label>
        {onFormat && (
          <Button
            size="sm"
            variant="outline"
            onClick={onFormat}
            className="border-zinc-700 text-zinc-300 hover:text-white hover:border-violet-500"
          >
            Format
          </Button>
        )}
      </div>

      <div className="rounded-lg border overflow-hidden bg-[#2b2b2b] transition-colors border-zinc-700">
        <div className="flex">
          <LineNumbers text={value} />
          <CodeEditor
            value={value}
            onChange={onChange}
            language={language}
            height="320px"
            placeholder={placeholder}
            errorLine={errorLine}
          />
        </div>
      </div>
    </div>
  );
}

interface DiffRow {
  type: "added" | "removed" | "unchanged";
  text: string;
  oldLineNo: number | null;
  newLineNo: number | null;
}

function buildRows(parts: DiffPart[]): DiffRow[] {
  const rows: DiffRow[] = [];
  let oldNo = 1;
  let newNo = 1;

  for (const part of parts) {
    for (const line of part.lines) {
      if (part.type === "added") {
        rows.push({ type: "added", text: line, oldLineNo: null, newLineNo: newNo++ });
      } else if (part.type === "removed") {
        rows.push({ type: "removed", text: line, oldLineNo: oldNo++, newLineNo: null });
      } else {
        rows.push({ type: "unchanged", text: line, oldLineNo: oldNo++, newLineNo: newNo++ });
      }
    }
  }

  return rows;
}

const ROW_STYLES: Record<DiffRow["type"], { row: string; marker: string; symbol: string }> = {
  added: { row: "bg-green-950/30 text-green-300", marker: "text-green-400", symbol: "+" },
  removed: { row: "bg-red-950/30 text-red-400", marker: "text-red-500", symbol: "-" },
  unchanged: { row: "text-zinc-400", marker: "text-zinc-700", symbol: " " },
};

function useHighlightedLines(text: string, language: "json" | "kotlin"): string[] | null {
  const [lines, setLines] = useState<string[] | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!text) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      codeToHtml(text, { lang: language, theme: intellijDarcula }).then((html) => {
        const doc = new DOMParser().parseFromString(html, "text/html");
        const lineEls = doc.querySelectorAll(".line");
        setLines(Array.from(lineEls, (el) => el.innerHTML));
      });
    }, 120);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [text, language]);

  return lines;
}

const NO_DIFF_MESSAGE = (
  <div className="rounded-lg border border-green-500/30 bg-green-950/20 px-4 py-3 text-sm text-green-400 flex items-center gap-2">
    <span>✓</span>
    <span>No differences found — the two inputs are identical.</span>
  </div>
);

export function DiffResultView({ parts, language = "json" }: { parts: DiffPart[] | null; language?: "json" | "kotlin" }) {
  const rows = parts ? buildRows(parts) : [];
  const highlightedLines = useHighlightedLines(rows.map((r) => r.text).join("\n"), language);

  if (!parts) {
    return (
      <div className="rounded-lg border border-zinc-800 bg-zinc-900 text-sm font-mono text-zinc-600 px-4 py-3">
        Diff will appear here after you click Compare →
      </div>
    );
  }

  if (!parts.some((p) => p.type !== "unchanged")) {
    return NO_DIFF_MESSAGE;
  }

  const additions = rows.filter((r) => r.type === "added").length;
  const deletions = rows.filter((r) => r.type === "removed").length;

  return (
    <div className="space-y-2">
      <div className="text-xs font-mono text-zinc-500">
        <span className="text-green-400">+{additions}</span>{" "}
        <span className="text-red-500">-{deletions}</span>
      </div>
      <div className="rounded-lg border border-zinc-800 bg-zinc-900 overflow-x-auto text-sm font-mono leading-[1.6]">
        {rows.map((row, i) => {
          const style = ROW_STYLES[row.type];
          return (
            <div key={i} className={`grid grid-cols-[3rem_3rem_1.25rem_1fr] ${style.row}`}>
              <span className="text-right pr-2 text-zinc-600 select-none">{row.oldLineNo ?? ""}</span>
              <span className="text-right pr-2 text-zinc-600 select-none">{row.newLineNo ?? ""}</span>
              <span className={`select-none ${style.marker}`}>{style.symbol}</span>
              {highlightedLines?.[i] !== undefined ? (
                <span className="whitespace-pre pr-4" dangerouslySetInnerHTML={{ __html: highlightedLines[i] }} />
              ) : (
                <span className="whitespace-pre pr-4">{row.text}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const INLINE_SEGMENT_STYLES: Record<InlineDiffSegment["type"], string> = {
  added: "bg-green-500/20 text-green-300 underline",
  removed: "bg-red-500/20 text-red-400 line-through",
  unchanged: "text-zinc-300",
};

export function InlineDiffResultView({ segments }: { segments: InlineDiffSegment[] | null }) {
  if (!segments) {
    return (
      <div className="rounded-lg border border-zinc-800 bg-zinc-900 text-sm font-mono text-zinc-600 px-4 py-3">
        Diff will appear here after you click Compare →
      </div>
    );
  }

  if (!segments.some((s) => s.type !== "unchanged")) {
    return NO_DIFF_MESSAGE;
  }

  const additions = segments
    .filter((s) => s.type === "added")
    .reduce((sum, s) => sum + s.text.length, 0);
  const deletions = segments
    .filter((s) => s.type === "removed")
    .reduce((sum, s) => sum + s.text.length, 0);

  return (
    <div className="space-y-2">
      <div className="text-xs font-mono text-zinc-500">
        <span className="text-green-400">+{additions} chars added</span>{" "}
        <span className="text-red-500">-{deletions} chars removed</span>
      </div>
      <pre className="rounded-lg border border-zinc-800 bg-zinc-900 overflow-x-auto text-sm font-mono leading-[1.6] whitespace-pre-wrap p-4">
        {segments.map((seg, i) => (
          <span key={i} className={INLINE_SEGMENT_STYLES[seg.type]}>
            {seg.text}
          </span>
        ))}
      </pre>
    </div>
  );
}
