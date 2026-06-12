import { diffLines, diffJson, diffWordsWithSpace, type Change } from "diff";

export type DiffPartType = "added" | "removed" | "unchanged";

export interface DiffPart {
  type: DiffPartType;
  lines: string[];
}

function changesToParts(changes: Change[]): DiffPart[] {
  return changes.map((c) => {
    const type: DiffPartType = c.added ? "added" : c.removed ? "removed" : "unchanged";
    const lines = c.value.split("\n");
    if (lines.length > 1 && lines[lines.length - 1] === "") lines.pop();
    return { type, lines };
  });
}

export function diffText(a: string, b: string): DiffPart[] {
  return changesToParts(diffLines(a, b));
}

export type InlineDiffType = "added" | "removed" | "unchanged";

export interface InlineDiffSegment {
  type: InlineDiffType;
  text: string;
}

export function diffInlineText(a: string, b: string): InlineDiffSegment[] {
  return diffWordsWithSpace(a, b).map((c) => ({
    type: c.added ? "added" : c.removed ? "removed" : "unchanged",
    text: c.value,
  }));
}

export function extractErrorLine(message: string): number | null {
  const match = message.match(/line (\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

export class JsonParseError extends Error {
  side: "original" | "modified";

  constructor(side: "original" | "modified", message: string) {
    super(message);
    this.name = "JsonParseError";
    this.side = side;
  }
}

export function diffJsonValues(a: string, b: string): DiffPart[] {
  let parsedA: unknown;
  let parsedB: unknown;

  try {
    parsedA = JSON.parse(a);
  } catch (e) {
    throw new JsonParseError("original", `Invalid JSON (Original): ${(e as Error).message}`);
  }

  try {
    parsedB = JSON.parse(b);
  } catch (e) {
    throw new JsonParseError("modified", `Invalid JSON (Modified): ${(e as Error).message}`);
  }

  return changesToParts(diffJson(parsedA as object, parsedB as object));
}
