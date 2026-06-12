import Link from "next/link";
import { Badge } from "@/components/ui/badge";

const tools = [
  {
    href: "/tools/cron",
    title: "Spring @Scheduled Cron Generator",
    description:
      "Build Spring Boot cron expressions with live human-readable preview. Outputs @Scheduled annotation or plain expression.",
    badge: "Spring Boot",
  },
  {
    href: "/tools/json-to-kotlin",
    title: "JSON → Kotlin Data Class",
    description:
      "Paste any JSON and get a Kotlin data class. Supports Jackson and Kotlinx Serialization annotations.",
    badge: "Kotlin",
  },
  {
    href: "/tools/kotlin-to-json",
    title: "Kotlin Data Class → JSON",
    description:
      "Paste Kotlin data classes and get sample JSON output. Supports @JsonProperty, @SerialName, nested classes, nullable types, lists and maps.",
    badge: "Kotlin",
  },
  {
    href: "/tools/text-diff",
    title: "Text Diff Checker",
    description:
      "Compare two blocks of text or code line-by-line. Additions and deletions highlighted instantly.",
    badge: "Diff",
  },
  {
    href: "/tools/json-diff",
    title: "JSON Diff Checker",
    description:
      "Compare two JSON objects structurally — sorted keys, added/removed/changed values highlighted.",
    badge: "Diff",
  },
  {
    href: "/tools/yaml-properties",
    title: "application.yml ↔ .properties Converter",
    description:
      "Convert Spring Boot application.yml to application.properties and back, including nested keys, lists, and multi-document profiles.",
    badge: "Spring Boot",
  },
  {
    href: "/tools/maven-gradle",
    title: "Maven ↔ Gradle Kotlin DSL Converter",
    description:
      "Convert Maven <dependency> blocks to Gradle Kotlin DSL (implementation/testImplementation/...) and back.",
    badge: "Spring Boot",
  },
];

export default function Home() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <div className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-3">
          Tools for{" "}
          <span className="text-violet-400">Kotlin</span> &{" "}
          <span className="text-violet-400">Spring Boot</span> developers
        </h1>
        <p className="text-zinc-400 text-lg max-w-xl">
          Free, fast, no-login tools. Paste in, copy out.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {tools.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="group block rounded-xl border border-zinc-800 bg-zinc-900 p-6 hover:border-violet-500/50 hover:bg-zinc-900/80 transition-all"
          >
            <div className="flex items-start justify-between mb-3">
              <h2 className="font-semibold text-white group-hover:text-violet-300 transition-colors">
                {tool.title}
              </h2>
              <Badge variant="secondary" className="ml-2 shrink-0 text-xs">
                {tool.badge}
              </Badge>
            </div>
            <p className="text-zinc-400 text-sm leading-relaxed">
              {tool.description}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
