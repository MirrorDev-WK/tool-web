"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { codeToHtml } from "shiki";
import { intellijDarcula } from "@/lib/shiki-theme";

// Keep in sync with --editor-line-height / --editor-padding-y in globals.css
const LINE_HEIGHT_EM = 1.6;
const PADDING_Y_REM = 0.75;
// Above this size, skip live re-highlighting on every keystroke (full re-tokenization
// of large documents on each input would be too costly) and show plain text instead.
const LARGE_DOC_THRESHOLD = 8000;

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: "kotlin" | "json" | "plaintext" | "yaml" | "properties" | "xml";
  placeholder?: string;
  height?: string;
  errorLine?: number;
}

export default function CodeEditor({
  value,
  onChange,
  language,
  placeholder,
  height = "460px",
  errorLine,
}: CodeEditorProps) {
  const [html, setHtml] = useState("");
  const [highlightedValue, setHighlightedValue] = useState("");
  const highlightRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!value || language === "plaintext" || value.length > LARGE_DOC_THRESHOLD) {
      // Don't reset html/highlightedValue here: highlightedValue will simply no
      // longer match value, so the render falls back to the plain <pre> below.
      return;
    }
    let cancelled = false;
    codeToHtml(value, { lang: language, theme: intellijDarcula }).then((h) => {
      if (cancelled) return;
      setHtml(h);
      setHighlightedValue(value);
    });
    return () => {
      cancelled = true;
    };
  }, [value, language]);

  function syncScroll() {
    if (highlightRef.current && textareaRef.current) {
      highlightRef.current.scrollTop = textareaRef.current.scrollTop;
      highlightRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  }

  return (
    <div className="relative flex-1 min-w-0" style={{ height }}>
      <div
        ref={highlightRef}
        className="code-editor-highlight"
        style={{
          "--editor-line-height": LINE_HEIGHT_EM,
          "--editor-padding-y": `${PADDING_Y_REM}rem`,
        } as CSSProperties}
        aria-hidden
      >
        {errorLine && errorLine > 0 && (
          <div
            className="code-editor-error-line"
            style={{ top: `calc(${PADDING_Y_REM}rem + ${(errorLine - 1) * LINE_HEIGHT_EM}em)` }}
          />
        )}
        {html && value && language !== "plaintext" && highlightedValue === value ? (
          <div className="code-editor-highlight-fade" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <pre className="code-editor-fallback">{value}</pre>
        )}
      </div>
      {!value && placeholder && (
        <div className="code-editor-placeholder" aria-hidden>
          {placeholder}
        </div>
      )}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={syncScroll}
        spellCheck={false}
        className="code-editor-textarea"
      />
    </div>
  );
}
