# DevKit Tool — Project Context

## What this is
A web-based toolkit for Spring Boot and Kotlin developers.
URL tools that solve real dev pain points, optimized for SEO and fast UX.
Monetization: Google AdSense on high-traffic free tools.

## Tech Stack
- Framework: Next.js 14+ (App Router)
- Styling: Tailwind CSS + shadcn/ui components
- Code output highlighting: shiki
- Code font: JetBrains Mono (Google Fonts)
- Deploy: Vercel (zero config)
- All tools run client-side — no backend, no database, no API routes

## Features

### v1 — Launch
1. **Cron Expression Builder** (`/tools/cron`)
   - Spring `@Scheduled` cron syntax (6 fields: second, minute, hour, day, month, weekday)
   - Live human-readable description of the expression
   - Output toggle: expression only OR full `@Scheduled` annotation snippet
   - SEO target: "spring scheduled cron generator"

2. **JSON → Kotlin Data Class** (`/tools/json-to-kotlin`)
   - Paste JSON → get Kotlin data class
   - Toggle: Jackson annotations (`@JsonProperty`) vs Kotlinx serialization (`@Serializable`)
   - Handle nested objects, nullable inference, arrays, primitive types
   - SEO target: "json to kotlin data class converter"

### v2 — Next
3. **Kotlin Data Class ↔ SQL CREATE TABLE** (`/tools/data-class-to-sql`)
4. **Regex Tester (Kotlin)** (`/tools/regex`)
5. **application.yml ↔ application.properties Converter** (`/tools/yaml-properties`)

## Project Structure
```
src/
  app/
    page.tsx                    # Home — tool directory / landing page
    layout.tsx                  # Root layout, fonts, metadata
    tools/
      cron/page.tsx
      json-to-kotlin/page.tsx
  components/
    tools/                      # Tool UI components
      CronBuilder.tsx
      JsonToKotlin.tsx
    ui/                         # shadcn/ui components (do not edit manually)
    layout/
      Header.tsx
      Footer.tsx
  lib/
    converters/                 # Pure TS logic — no UI dependencies
      cron-parser.ts
      json-to-kotlin.ts
```

## Design System
- Dark mode first, violet/indigo accent, neutral zinc grays
- Consistent spacing: Tailwind 4/8/12/16/24 rhythm
- Code blocks: shiki for syntax highlighting, JetBrains Mono font
- shadcn/ui for all interactive components
- Custom CSS only for: shiki theme overrides, custom scrollbar on code blocks

## SEO Rules
- Each tool page has its own `metadata` export
- Page title = exact search query (e.g. `"Spring @Scheduled Cron Generator — DevKit"`)
- Add `description` and `openGraph` metadata per tool page
- Semantic HTML: `<main>`, one `<h1>` per page

## Coding Conventions
- Tool logic in `src/lib/converters/` — pure functions, no UI deps
- Tailwind only for styling — no CSS modules
- No auth, no database, no server actions
