"use client";

import { useEffect, useRef, useState } from "react";
import { codeToHtml } from "shiki";
import { intellijDarcula } from "@/lib/shiki-theme";

interface CodeBlockProps {
  code: string;
  language?: "kotlin" | "bash" | "json" | "plaintext" | "yaml" | "properties" | "xml";
  minHeight?: string;
  placeholder?: string;
}

export default function CodeBlock({
  code,
  language = "kotlin",
  minHeight = "0px",
  placeholder,
}: CodeBlockProps) {
  const [html, setHtml] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!code) {
      setHtml("");
      return;
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      codeToHtml(code, {
        lang: language,
        theme: intellijDarcula,
        transformers: [{
          line(node, line) {
            node.properties["data-line"] = line;
          },
        }],
      }).then(setHtml);
    }, 120);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [code, language]);

  // Always render the same outer element so the border/rounded/minHeight never
  // re-mounts and causes a layout shift between placeholder → loading → highlighted states.
  if (code && html) {
    return (
      <div
        className="shiki-wrapper w-full rounded-lg border border-zinc-800 text-sm overflow-hidden"
        style={{ minHeight }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <div
      className="shiki-wrapper w-full rounded-lg border border-zinc-800 text-sm overflow-hidden"
      style={{ minHeight }}
    >
      <pre className={code ? "animate-pulse text-zinc-500" : "text-zinc-600"}>
        {code ? "Highlighting…" : (placeholder ?? "Output will appear here…")}
      </pre>
    </div>
  );
}
