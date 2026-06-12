"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/tools/cron", label: "Cron" },
  { href: "/tools/json-to-kotlin", label: "JSON→Kotlin" },
  { href: "/tools/kotlin-to-json", label: "Kotlin→JSON" },
  { href: "/tools/text-diff", label: "Text Diff" },
  { href: "/tools/json-diff", label: "JSON Diff" },
  { href: "/tools/yaml-properties", label: "YAML↔Properties" },
  { href: "/tools/maven-gradle", label: "Maven↔Gradle" },
];

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-bold text-lg tracking-tight text-white">
          Dev<span className="text-violet-400">Kit</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex gap-6 text-sm text-zinc-400">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-white transition-colors">
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Mobile hamburger */}
        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="md:hidden text-zinc-400 hover:text-white transition-colors"
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <nav className="md:hidden border-t border-zinc-800 bg-zinc-950/95 backdrop-blur">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block px-4 py-3 text-sm text-zinc-300 hover:text-white hover:bg-zinc-900 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
