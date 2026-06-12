"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import CodeBlock from "@/components/ui/CodeBlock";
import { DiffInputPanel } from "./DiffViewer";
import { SwapDirectionButton } from "./SwapDirectionButton";
import {
  gradleToMaven,
  mavenToGradle,
  MavenParseError,
  type MavenGradleDirection,
} from "@/lib/converters/maven-gradle";

const EXAMPLE_MAVEN = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-test</artifactId>
    <scope>test</scope>
</dependency>
`;

const LABELS: Record<MavenGradleDirection, { input: string; output: string; inputLanguage: "xml" | "kotlin"; outputLanguage: "xml" | "kotlin" }> = {
  mavenToGradle: { input: "Maven (pom.xml)", output: "Gradle (build.gradle.kts)", inputLanguage: "xml", outputLanguage: "kotlin" },
  gradleToMaven: { input: "Gradle (build.gradle.kts)", output: "Maven (pom.xml)", inputLanguage: "kotlin", outputLanguage: "xml" },
};

export default function MavenGradleConverter() {
  const [direction, setDirection] = useState<MavenGradleDirection>("mavenToGradle");
  const [input, setInput] = useState(EXAMPLE_MAVEN);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const labels = LABELS[direction];

  function handleConvert() {
    try {
      const result = direction === "mavenToGradle" ? mavenToGradle(input) : gradleToMaven(input);
      setOutput(result);
      setError("");
    } catch (e) {
      if (e instanceof MavenParseError) {
        setError(e.message);
      } else {
        setError((e as Error).message);
      }
      setOutput("");
    }
  }

  function handleSwap() {
    const nextDirection: MavenGradleDirection =
      direction === "mavenToGradle" ? "gradleToMaven" : "mavenToGradle";
    setDirection(nextDirection);
    if (output) {
      setInput(output);
      setOutput("");
    }
    setError("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <SwapDirectionButton
          onClick={handleSwap}
          label={direction === "mavenToGradle" ? "Maven → Gradle" : "Gradle → Maven"}
        />
        <Button onClick={handleConvert} className="bg-violet-600 hover:bg-violet-500 text-white">
          Convert →
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <DiffInputPanel
          label={labels.input}
          value={input}
          onChange={setInput}
          language={labels.inputLanguage}
          placeholder={`Paste your ${labels.input} dependency block here...`}
        />
        <div className="space-y-2">
          <div className="flex items-center justify-between h-8">
            <span className="text-zinc-400 text-xs uppercase tracking-wide">{labels.output}</span>
          </div>
          <CodeBlock
            code={output}
            language={labels.outputLanguage}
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
