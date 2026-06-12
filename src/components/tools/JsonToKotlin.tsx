"use client";

import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  convertJsonToKotlin,
  parseJsonError,
  type SerializationMode,
  type JsonParseError,
} from "@/lib/converters/json-to-kotlin";
import CodeBlock from "@/components/ui/CodeBlock";
import CodeEditor from "@/components/ui/CodeEditor";

const EXAMPLE_JSON = `{
  "user_id": 1,
  "full_name": "John Doe",
  "email": "john@example.com",
  "is_active": true,
  "score": 9.5,
  "address": {
    "street": "123 Main St",
    "city": "Springfield"
  },
  "tags": ["kotlin", "spring"]
}`;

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

export default function JsonToKotlin() {
  const [json, setJson] = useState(EXAMPLE_JSON);
  const [className, setClassName] = useState("User");
  const [mode, setMode] = useState<SerializationMode>("jackson");
  const [output, setOutput] = useState("");
  const [converterError, setConverterError] = useState("");
  const [jsonError, setJsonError] = useState<JsonParseError | null>(null);
  const [copied, setCopied] = useState(false);

  function handleFormat() {
    try {
      const parsed = JSON.parse(json);
      setJson(JSON.stringify(parsed, null, 2));
      setJsonError(null);
    } catch (e) {
      setJsonError(parseJsonError(json, e as SyntaxError));
    }
  }

  function handleConvert() {
    try {
      const result = convertJsonToKotlin(json, className, mode);
      setOutput(result);
      setConverterError("");
      setJsonError(null);
    } catch (e) {
      if (e instanceof SyntaxError) {
        setJsonError(parseJsonError(json, e));
        setConverterError("");
      } else {
        setConverterError((e as Error).message);
        setJsonError(null);
      }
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
        <div className="space-y-1">
          <Label className="text-zinc-400 text-xs">Root class name</Label>
          <input
            type="text"
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            className="rounded-md border border-zinc-700 px-3 py-2 text-sm bg-zinc-900 text-white font-mono focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500 w-40"
            placeholder="MyData"
          />
        </div>

        <div className="space-y-1">
          <Label className="text-zinc-400 text-xs">Serialization library</Label>
          <Tabs value={mode} onValueChange={(v) => setMode(v as SerializationMode)}>
            <TabsList className="bg-zinc-900 border border-zinc-800">
              <TabsTrigger value="jackson">Jackson</TabsTrigger>
              <TabsTrigger value="kotlinx">Kotlinx</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <Button onClick={handleConvert} className="bg-violet-600 hover:bg-violet-500 text-white">
          Convert →
        </Button>
      </div>

      {/* Side-by-side panels */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Input */}
        <div className="space-y-2">
          <div className="flex items-center justify-between h-8">
            <Label className="text-zinc-400 text-xs uppercase tracking-wide">JSON input</Label>
            <Button
              size="sm"
              variant="outline"
              onClick={handleFormat}
              className="border-zinc-700 text-zinc-300 hover:text-white hover:border-violet-500"
            >
              Format
            </Button>
          </div>

          <div
            className={`rounded-lg border overflow-hidden bg-[#2b2b2b] transition-colors ${
              jsonError ? "border-red-500/60" : "border-zinc-700"
            }`}
          >
            <div className="flex">
              <LineNumbers text={json} />
              <CodeEditor
                value={json}
                onChange={(value) => { setJson(value); setJsonError(null); }}
                language="json"
                height="460px"
                placeholder="Paste your JSON here..."
                errorLine={jsonError?.line}
              />
            </div>
          </div>

          {jsonError && (
            <div className="rounded-lg border border-red-500/30 bg-red-950/20 px-4 py-2.5 text-xs font-mono text-red-400 flex items-start gap-2">
              <span className="shrink-0 mt-0.5">⚠</span>
              <span>
                <span className="font-semibold">line {jsonError.line}, col {jsonError.col}</span>
                {" — "}
                {jsonError.message}
              </span>
            </div>
          )}
        </div>

        {/* Output */}
        <div className="space-y-2">
          <div className="flex items-center justify-between h-8">
            <Label className="text-zinc-400 text-xs uppercase tracking-wide">Kotlin output</Label>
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

          {converterError ? (
            <div className="rounded-lg border border-red-500/30 bg-red-950/20 px-4 py-3 text-sm text-red-400">
              {converterError}
            </div>
          ) : (
            <CodeBlock
              code={output}
              language="kotlin"
              minHeight="460px"
              placeholder="Output will appear here after you click Convert →"
            />
          )}
        </div>
      </div>
    </div>
  );
}
