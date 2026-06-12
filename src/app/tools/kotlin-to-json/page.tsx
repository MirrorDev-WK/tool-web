import type { Metadata } from "next";
import KotlinToJson from "@/components/tools/KotlinToJson";

export const metadata: Metadata = {
  title: "Kotlin Data Class to JSON Converter — DevKit",
  description:
    "Free kotlin data class to json converter — turn Kotlin data classes (with @JsonProperty/@SerialName, nested classes, nullable types, lists and maps) into sample JSON instantly.",
  openGraph: {
    title: "Kotlin Data Class to JSON Converter",
    description:
      "Paste Kotlin data classes, get sample JSON output. Supports @JsonProperty, @SerialName, nested classes, nullable types, lists and maps.",
  },
};

export default function KotlinToJsonPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          Kotlin Data Class → <span className="text-violet-400">JSON</span>
        </h1>
        <p className="text-zinc-400">
          Paste one or more Kotlin data classes and get sample JSON output.
          Supports @JsonProperty, @SerialName, nested classes, nullable types, lists and maps.
        </p>
      </div>
      <KotlinToJson />
    </div>
  );
}
