"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CodeBlock from "@/components/ui/CodeBlock";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  buildAnnotation,
  buildExpression,
  describeCron,
  validateField,
  type CronField,
} from "@/lib/converters/cron-parser";

const DEFAULT_FIELDS: CronField = {
  second: "0",
  minute: "0",
  hour: "9",
  dayOfMonth: "*",
  month: "*",
  dayOfWeek: "MON-FRI",
};

const FIELD_HINTS: Record<keyof CronField, string> = {
  second: "0-59",
  minute: "0-59",
  hour: "0-23",
  dayOfMonth: "1-31 or *",
  month: "1-12 or *",
  dayOfWeek: "0-6 or SUN-SAT or *",
};

const PRESETS: { label: string; fields: CronField }[] = [
  { label: "Every minute", fields: { second: "0", minute: "*", hour: "*", dayOfMonth: "*", month: "*", dayOfWeek: "*" } },
  { label: "Every hour", fields: { second: "0", minute: "0", hour: "*", dayOfMonth: "*", month: "*", dayOfWeek: "*" } },
  { label: "Daily 9am", fields: { second: "0", minute: "0", hour: "9", dayOfMonth: "*", month: "*", dayOfWeek: "*" } },
  { label: "Weekdays 9am", fields: { second: "0", minute: "0", hour: "9", dayOfMonth: "?", month: "*", dayOfWeek: "MON-FRI" } },
  { label: "Every Sunday midnight", fields: { second: "0", minute: "0", hour: "0", dayOfMonth: "?", month: "*", dayOfWeek: "SUN" } },
];

export default function CronBuilder() {
  const [fields, setFields] = useState<CronField>(DEFAULT_FIELDS);
  const [copied, setCopied] = useState(false);
  const [outputMode, setOutputMode] = useState<"expression" | "annotation">("annotation");

  const allValid = (Object.keys(fields) as (keyof CronField)[]).every((key) =>
    validateField(fields[key], key)
  );
  const expression = allValid ? buildExpression(fields) : "";
  const annotation = allValid ? buildAnnotation(fields) : "";
  const description = allValid ? describeCron(fields) : "Fix invalid fields above";
  const output = outputMode === "expression" ? expression : annotation;

  function handleCopy() {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="space-y-8">
      {/* Presets */}
      <div>
        <p className="text-xs text-zinc-500 mb-2 uppercase tracking-wide font-medium">Quick presets</p>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => setFields(p.fields)}
              className="px-3 py-1 rounded-md border border-zinc-700 text-xs text-zinc-300 hover:border-violet-500 hover:text-violet-300 transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Fields */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {(Object.keys(fields) as (keyof CronField)[]).map((key) => {
          const isValid = validateField(fields[key], key);
          return (
            <div key={key} className="space-y-1">
              <Label className="text-zinc-400 text-xs capitalize">
                {key.replace(/([A-Z])/g, " $1")}
              </Label>
              <input
                type="text"
                value={fields[key]}
                onChange={(e) => setFields({ ...fields, [key]: e.target.value })}
                className={`w-full rounded-md border px-3 py-2 text-sm bg-zinc-900 text-white font-mono focus:outline-none focus:ring-1 transition-colors ${
                  isValid
                    ? "border-zinc-700 focus:ring-violet-500 focus:border-violet-500"
                    : "border-red-500/60 focus:ring-red-500"
                }`}
              />
              <p className="text-zinc-600 text-xs">{FIELD_HINTS[key]}</p>
            </div>
          );
        })}
      </div>

      {/* Human-readable description */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-3">
        <p className="text-xs text-zinc-500 mb-1">Runs</p>
        <p className="text-zinc-200 text-sm">{description}</p>
      </div>

      {/* Output */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Tabs value={outputMode} onValueChange={(v) => setOutputMode(v as "expression" | "annotation")}>
            <TabsList className="bg-zinc-900 border border-zinc-800">
              <TabsTrigger value="annotation">@Scheduled annotation</TabsTrigger>
              <TabsTrigger value="expression">Expression only</TabsTrigger>
            </TabsList>
          </Tabs>
          <Button
            size="sm"
            variant="outline"
            onClick={handleCopy}
            disabled={!allValid}
            className="border-zinc-700 text-zinc-300 hover:text-white hover:border-violet-500"
          >
            {copied ? "Copied!" : "Copy"}
          </Button>
        </div>

        {allValid ? (
          <CodeBlock code={output} language="bash" />
        ) : (
          <div className="rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm font-mono text-zinc-600">
            — fix the fields above —
          </div>
        )}

        {allValid && (
          <div className="flex gap-2">
            <Badge variant="secondary" className="font-mono text-xs">
              {expression}
            </Badge>
          </div>
        )}
      </div>
    </div>
  );
}
