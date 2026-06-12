import type { Metadata } from "next";
import YamlPropertiesConverter from "@/components/tools/YamlPropertiesConverter";

export const metadata: Metadata = {
  title: "application.yml ↔ application.properties Converter — DevKit",
  description:
    "Free online converter between Spring Boot application.yml and application.properties. Handles nested keys, lists, and multi-document profiles. Runs entirely in your browser.",
  openGraph: {
    title: "application.yml ↔ application.properties Converter",
    description:
      "Convert Spring Boot application.yml to application.properties and back, including nested keys, lists, and profiles.",
  },
};

export default function YamlPropertiesPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          application.yml <span className="text-violet-400">↔</span> application.properties
        </h1>
        <p className="text-zinc-400">
          Convert Spring Boot configuration between YAML and properties format. Supports nested
          keys, lists, and multi-document profile sections — pick a direction and swap anytime.
        </p>
      </div>
      <YamlPropertiesConverter />
    </div>
  );
}
