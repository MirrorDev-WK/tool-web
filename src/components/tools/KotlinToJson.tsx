"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { convertKotlinToJson } from "@/lib/converters/kotlin-to-json";
import CodeBlock from "@/components/ui/CodeBlock";
import CodeEditor from "@/components/ui/CodeEditor";

const EXAMPLE_KOTLIN = `data class User(
    @JsonProperty("user_id") val userId: Int,
    val fullName: String,
    val email: String?,
    val isActive: Boolean,
    val score: Double,
    val tags: List<String>,
    val address: Address,
    val metadata: Map<String, String>
)

data class Address(
    val street: String,
    val city: String
)`;

function LineNumbers({ text, className }: { text: string; className?: string }) {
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

export default function KotlinToJson() {
  const [kotlin, setKotlin] = useState(EXAMPLE_KOTLIN);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  function handleConvert() {
    try {
      const result = convertKotlinToJson(kotlin);
      setOutput(result);
      setError("");
    } catch (e) {
      setError((e as Error).message);
      setOutput("");
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="space-y-6">
      {/* Config row */}
      <div className="flex flex-wrap items-end gap-4">
        <Button onClick={handleConvert} className="bg-violet-600 hover:bg-violet-500 text-white">
          Convert →
        </Button>
      </div>

      {/* Side-by-side panels */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Input */}
        <div className="space-y-2">
          <div className="flex items-center justify-between h-8">
            <Label className="text-zinc-400 text-xs uppercase tracking-wide">Kotlin input</Label>
          </div>

          <div className="rounded-lg border overflow-hidden bg-[#2b2b2b] transition-colors border-zinc-700">
            <div className="flex">
              <LineNumbers text={kotlin} />
              <CodeEditor
                value={kotlin}
                onChange={setKotlin}
                language="kotlin"
                height="460px"
                placeholder="Paste your Kotlin data class(es) here..."
              />
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-950/20 px-4 py-2.5 text-xs font-mono text-red-400 flex items-start gap-2">
              <span className="shrink-0 mt-0.5">⚠</span>
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Output */}
        <div className="space-y-2">
          <div className="flex items-center justify-between h-8">
            <Label className="text-zinc-400 text-xs uppercase tracking-wide">JSON output</Label>
            <Button
              size="sm"
              variant="outline"
              onClick={handleCopy}
              disabled={!output}
              className={`border-zinc-700 text-zinc-300 hover:text-white hover:border-violet-500 transition-opacity ${!output ? "invisible" : ""}`}
            >
              {copied ? "Copied!" : "Copy"}
            </Button>
          </div>

          <CodeBlock
            code={output}
            language="json"
            minHeight="460px"
            placeholder="Output will appear here after you click Convert →"
          />
        </div>
      </div>
    </div>
  );
}
