import type { Metadata } from "next";
import CronBuilder from "@/components/tools/CronBuilder";

export const metadata: Metadata = {
  title: "Spring @Scheduled Cron Generator — DevKit",
  description:
    "Generate Spring Boot @Scheduled cron expressions with live preview. Supports 6-field Spring cron syntax with human-readable output.",
  openGraph: {
    title: "Spring @Scheduled Cron Generator",
    description: "Build Spring Boot cron expressions with live preview.",
  },
};

export default function CronPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          Spring <span className="text-violet-400">@Scheduled</span> Cron Generator
        </h1>
        <p className="text-zinc-400">
          6-field Spring cron syntax (second, minute, hour, day, month, weekday).
          Live preview + copy-ready annotation.
        </p>
      </div>
      <CronBuilder />
    </div>
  );
}
