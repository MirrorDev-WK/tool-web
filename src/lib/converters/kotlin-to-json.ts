type ParsedType =
  | { kind: "primitive"; name: string; nullable: boolean }
  | { kind: "list"; element: ParsedType; nullable: boolean }
  | { kind: "map"; key: ParsedType; value: ParsedType; nullable: boolean }
  | { kind: "class"; name: string; nullable: boolean };

interface ParsedField {
  name: string;
  jsonKey: string;
  type: ParsedType;
}

interface ParsedClass {
  name: string;
  fields: ParsedField[];
}

const PRIMITIVES = new Set([
  "String",
  "Int",
  "Long",
  "Short",
  "Byte",
  "Double",
  "Float",
  "Boolean",
]);

const COLLECTION_TYPES = new Set(["List", "Set", "Array", "Collection"]);

function stripComments(code: string): string {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");
}

/** Find the matching close bracket for the open bracket at `start`, tracking () and <> depth. */
function findMatchingBracket(text: string, start: number, open: string, close: string): number {
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (ch === open) depth++;
    else if (ch === close) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/** Split a string on top-level commas (not nested inside (), <>, [], {}). */
function splitTopLevel(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of text) {
    if ("([{<".includes(ch)) depth++;
    else if (")]}>".includes(ch)) depth--;

    if (ch === "," && depth === 0) {
      parts.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim().length > 0) parts.push(current);
  return parts;
}

/** Find the index of the first top-level '=' (not inside (), <>, []). Returns -1 if none. */
function findTopLevelEquals(text: string): number {
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if ("([{<".includes(ch)) depth++;
    else if (")]}>".includes(ch)) depth--;
    else if (ch === "=" && depth === 0) return i;
  }
  return -1;
}

function parseType(typeStr: string): ParsedType {
  let str = typeStr.trim();
  let nullable = false;
  if (str.endsWith("?")) {
    nullable = true;
    str = str.slice(0, -1).trim();
  }

  const genericStart = str.indexOf("<");
  if (genericStart !== -1 && str.endsWith(">")) {
    const baseName = str.slice(0, genericStart).trim();
    const inner = str.slice(genericStart + 1, str.length - 1);

    if (COLLECTION_TYPES.has(baseName)) {
      return { kind: "list", element: parseType(inner), nullable };
    }

    if (baseName === "Map") {
      const [keyStr, valueStr] = splitTopLevel(inner);
      return {
        kind: "map",
        key: parseType(keyStr ?? "String"),
        value: parseType(valueStr ?? "Any"),
        nullable,
      };
    }
  }

  if (PRIMITIVES.has(str)) {
    return { kind: "primitive", name: str, nullable };
  }

  return { kind: "class", name: str, nullable };
}

/** Extract the @JsonProperty("...") or @SerialName("...") override (if present) and the remaining declaration. */
function extractAnnotationOverride(chunk: string): string | null {
  const match = chunk.match(/@(?:JsonProperty|SerialName)\(\s*"([^"]*)"\s*\)/);
  return match ? match[1] : null;
}

function parseField(rawChunk: string): ParsedField | null {
  const chunk = rawChunk.trim();
  if (!chunk) return null;

  const jsonKeyOverride = extractAnnotationOverride(chunk);

  // Strip all annotations (e.g. @JsonProperty("..."), @SerialName("..."), @Transient, etc.)
  const withoutAnnotations = chunk.replace(/@\w+(\([^)]*\))?/g, "").trim();

  const declMatch = withoutAnnotations.match(/(?:val|var)\s+(\w+)\s*:\s*(.+)/s);
  if (!declMatch) return null;

  const name = declMatch[1];
  let typeStr = declMatch[2];

  const eqIdx = findTopLevelEquals(typeStr);
  if (eqIdx !== -1) {
    typeStr = typeStr.slice(0, eqIdx);
  }
  typeStr = typeStr.trim();

  return {
    name,
    jsonKey: jsonKeyOverride ?? name,
    type: parseType(typeStr),
  };
}

function parseDataClasses(code: string): Map<string, ParsedClass> {
  const cleaned = stripComments(code);
  const classes = new Map<string, ParsedClass>();

  const classRegex = /data\s+class\s+(\w+)\s*(?:<[^>]*>)?\s*\(/g;
  let match: RegExpExecArray | null;

  while ((match = classRegex.exec(cleaned)) !== null) {
    const className = match[1];
    const openParenIdx = match.index + match[0].length - 1;
    const closeParenIdx = findMatchingBracket(cleaned, openParenIdx, "(", ")");
    if (closeParenIdx === -1) continue;

    const paramsRaw = cleaned.slice(openParenIdx + 1, closeParenIdx);
    const fields = splitTopLevel(paramsRaw)
      .map(parseField)
      .filter((f): f is ParsedField => f !== null);

    classes.set(className, { name: className, fields });
    classRegex.lastIndex = closeParenIdx + 1;
  }

  return classes;
}

function collectReferencedClassNames(type: ParsedType, into: Set<string>): void {
  if (type.kind === "class") into.add(type.name);
  else if (type.kind === "list") collectReferencedClassNames(type.element, into);
  else if (type.kind === "map") {
    collectReferencedClassNames(type.key, into);
    collectReferencedClassNames(type.value, into);
  }
}

function findRootClass(classes: Map<string, ParsedClass>): ParsedClass {
  const referenced = new Set<string>();
  for (const cls of classes.values()) {
    for (const field of cls.fields) {
      collectReferencedClassNames(field.type, referenced);
    }
  }

  for (const cls of classes.values()) {
    if (!referenced.has(cls.name)) return cls;
  }

  return classes.values().next().value as ParsedClass;
}

function generateSampleValue(
  type: ParsedType,
  classes: Map<string, ParsedClass>,
  visited: Set<string>
): unknown {
  if (type.nullable) return null;

  switch (type.kind) {
    case "primitive":
      switch (type.name) {
        case "String":
          return "string";
        case "Int":
        case "Long":
        case "Short":
        case "Byte":
          return 0;
        case "Double":
        case "Float":
          return 0.0;
        case "Boolean":
          return false;
        default:
          return null;
      }
    case "list":
      return [generateSampleValue(type.element, classes, visited)];
    case "map":
      return { key: generateSampleValue(type.value, classes, visited) };
    case "class": {
      const resolved = classes.get(type.name);
      if (!resolved || visited.has(type.name)) return {};
      return generateObjectForClass(resolved, classes, new Set([...visited, type.name]));
    }
  }
}

function generateObjectForClass(
  cls: ParsedClass,
  classes: Map<string, ParsedClass>,
  visited: Set<string>
): Record<string, unknown> {
  const obj: Record<string, unknown> = {};
  for (const field of cls.fields) {
    obj[field.jsonKey] = generateSampleValue(field.type, classes, visited);
  }
  return obj;
}

export function convertKotlinToJson(kotlinCode: string): string {
  const classes = parseDataClasses(kotlinCode);

  if (classes.size === 0) {
    throw new Error("No data class declarations found");
  }

  const root = findRootClass(classes);
  const result = generateObjectForClass(root, classes, new Set([root.name]));

  return JSON.stringify(result, null, 2);
}
