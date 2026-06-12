import type { Metadata } from "next";
import MavenGradleConverter from "@/components/tools/MavenGradleConverter";

export const metadata: Metadata = {
  title: "Maven ↔ Gradle Kotlin DSL Dependency Converter — DevKit",
  description:
    "Free online converter between Maven <dependency> blocks and Gradle Kotlin DSL dependency declarations. Handles scopes, BOMs, and configurations. Runs entirely in your browser.",
  openGraph: {
    title: "Maven ↔ Gradle Kotlin DSL Dependency Converter",
    description:
      "Convert Maven <dependency> blocks to Gradle Kotlin DSL (implementation/testImplementation/...) and back.",
  },
};

export default function MavenGradlePage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          Maven <span className="text-violet-400">↔</span> Gradle Kotlin DSL
        </h1>
        <p className="text-zinc-400">
          Convert Maven pom.xml &lt;dependency&gt; blocks to Gradle Kotlin DSL declarations and
          back — including scope/configuration mapping and BOM imports.
        </p>
      </div>
      <MavenGradleConverter />
    </div>
  );
}
