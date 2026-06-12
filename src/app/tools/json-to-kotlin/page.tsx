import type { Metadata } from "next";
import JsonToKotlin from "@/components/tools/JsonToKotlin";

export const metadata: Metadata = {
  title: "JSON to Kotlin Data Class Converter — DevKit",
  description:
    "Convert JSON to Kotlin data class instantly. Supports Jackson (@JsonProperty) and Kotlinx Serialization (@Serializable). Handles nested objects and nullable fields.",
  openGraph: {
    title: "JSON to Kotlin Data Class Converter",
    description:
      "Paste JSON, get a Kotlin data class with Jackson or Kotlinx Serialization annotations.",
  },
};

export default function JsonToKotlinPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          JSON → <span className="text-violet-400">Kotlin Data Class</span>
        </h1>
        <p className="text-zinc-400">
          Paste any JSON object and get a ready-to-use Kotlin data class.
          Choose between Jackson and Kotlinx Serialization.
        </p>
      </div>
      <JsonToKotlin />
    </div>
  );
}
