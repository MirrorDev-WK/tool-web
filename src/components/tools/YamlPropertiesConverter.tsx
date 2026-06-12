"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import CodeBlock from "@/components/ui/CodeBlock";
import { DiffInputPanel } from "./DiffViewer";
import { SwapDirectionButton } from "./SwapDirectionButton";
import {
  propertiesToYaml,
  yamlToProperties,
  PropertiesParseError,
  YamlParseError,
  type YamlPropsDirection,
} from "@/lib/converters/yaml-properties";
import { extractErrorLine } from "@/lib/converters/text-diff";

const EXAMPLE_YAML = `spring:
  application:
    name: demo-service
  datasource:
    url: jdbc:postgresql://localhost:5432/demo
    username: postgres
  profiles:
    include:
      - metrics
      - tracing
server:
  port: 8080
`;

const LABELS: Record<YamlPropsDirection, { input: string; output: string; language: "yaml" | "properties" }> = {
  yamlToProperties: { input: "application.yml", output: "application.properties", language: "yaml" },
  propertiesToYaml: { input: "application.properties", output: "application.yml", language: "properties" },
};

export default function YamlPropertiesConverter() {
  const [direction, setDirection] = useState<YamlPropsDirection>("yamlToProperties");
  const [input, setInput] = useState(EXAMPLE_YAML);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [errorLine, setErrorLine] = useState<number | null>(null);

  const inputLabels = LABELS[direction];
  const outputLanguage = direction === "yamlToProperties" ? "properties" : "yaml";

  function handleConvert() {
    try {
      const result =
        direction === "yamlToProperties" ? yamlToProperties(input) : propertiesToYaml(input);
      setOutput(result);
      setError("");
      setErrorLine(null);
    } catch (e) {
      if (e instanceof YamlParseError || e instanceof PropertiesParseError) {
        setError(e.message);
        setErrorLine(extractErrorLine(e.message));
      } else {
        setError((e as Error).message);
        setErrorLine(null);
      }
      setOutput("");
    }
  }

  function handleSwap() {
    const nextDirection: YamlPropsDirection =
      direction === "yamlToProperties" ? "propertiesToYaml" : "yamlToProperties";
    setDirection(nextDirection);
    if (output) {
      setInput(output);
      setOutput("");
    }
    setError("");
    setErrorLine(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <SwapDirectionButton
          onClick={handleSwap}
          label={direction === "yamlToProperties" ? "YAML → Properties" : "Properties → YAML"}
        />
        <Button onClick={handleConvert} className="bg-violet-600 hover:bg-violet-500 text-white">
          Convert →
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <DiffInputPanel
          label={inputLabels.input}
          value={input}
          onChange={(value) => { setInput(value); setErrorLine(null); }}
          language={inputLabels.language}
          placeholder={`Paste your ${inputLabels.input} here...`}
          errorLine={errorLine ?? undefined}
        />
        <div className="space-y-2">
          <div className="flex items-center justify-between h-8">
            <span className="text-zinc-400 text-xs uppercase tracking-wide">{inputLabels.output}</span>
          </div>
          <CodeBlock
            code={output}
            language={outputLanguage}
            minHeight="320px"
            placeholder="Output will appear here after you click Convert →"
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
  );
}
