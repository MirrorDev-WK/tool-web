export type SerializationMode = "jackson" | "kotlinx";

function toPascalCase(str: string): string {
  return str
    .replace(/[_\-\s]+(.)/g, (_, c) => c.toUpperCase())
    .replace(/^(.)/, (c) => c.toUpperCase());
}

function toCamelCase(str: string): string {
  const pascal = toPascalCase(str);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

function inferKotlinType(
  key: string,
  value: unknown,
  mode: SerializationMode,
  classes: Map<string, string>
): string {
  if (value === null) return "Any?";
  if (typeof value === "boolean") return "Boolean";
  if (typeof value === "number") {
    return Number.isInteger(value) ? "Int" : "Double";
  }
  if (typeof value === "string") return "String";
  if (Array.isArray(value)) {
    if (value.length === 0) return "List<Any>";
    const elementType = inferKotlinType(key, value[0], mode, classes);
    return `List<${elementType}>`;
  }
  if (typeof value === "object") {
    const className = toPascalCase(key);
    const nested = generateDataClass(className, value as Record<string, unknown>, mode, classes);
    classes.set(className, nested);
    return className;
  }
  return "Any";
}

function generateDataClass(
  className: string,
  obj: Record<string, unknown>,
  mode: SerializationMode,
  classes: Map<string, string>
): string {
  const lines: string[] = [];

  if (mode === "kotlinx") {
    lines.push("@Serializable");
  }

  lines.push(`data class ${className}(`);

  const keys = Object.keys(obj);
  keys.forEach((key, i) => {
    const value = obj[key];
    const kotlinType = inferKotlinType(key, value, mode, classes);
    const camelKey = toCamelCase(key);
    // inferKotlinType already returns "Any?" for null values, avoid double "??"
    const type = value === null ? "Any?" : kotlinType;
    const comma = i < keys.length - 1 ? "," : "";

    if (mode === "jackson" && camelKey !== key) {
      lines.push(`    @JsonProperty("${key}")`);
    } else if (mode === "kotlinx" && camelKey !== key) {
      lines.push(`    @SerialName("${key}")`);
    }

    lines.push(`    val ${camelKey}: ${type}${comma}`);
  });

  lines.push(")");
  return lines.join("\n");
}

export interface JsonParseError {
  line: number;
  col: number;
  message: string;
}

export function parseJsonError(json: string, err: SyntaxError): JsonParseError {
  const message = err.message.replace(/^.*?:\s*/, "");

  const lineColMatch = message.match(/line (\d+) column (\d+)/);
  if (lineColMatch) {
    return { line: parseInt(lineColMatch[1]), col: parseInt(lineColMatch[2]), message };
  }

  const posMatch = message.match(/position (\d+)/);
  const pos = posMatch ? parseInt(posMatch[1]) : null;
  if (pos === null) return { line: 1, col: 1, message };
  const before = json.slice(0, pos);
  const line = (before.match(/\n/g)?.length ?? 0) + 1;
  const col = pos - before.lastIndexOf("\n");
  return { line, col, message };
}

export function convertJsonToKotlin(
  json: string,
  className: string,
  mode: SerializationMode
): string {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch (e) {
    // Re-throw the original SyntaxError so callers can extract position info
    throw e;
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("Top-level JSON must be an object");
  }

  const classes = new Map<string, string>();
  const root = generateDataClass(
    className || "MyData",
    parsed as Record<string, unknown>,
    mode,
    classes
  );

  const allCode = [Array.from(classes.values()).reverse().join("\n\n"), root]
    .filter(Boolean)
    .join("\n\n");

  const imports: string[] = [];
  if (mode === "jackson") {
    if (allCode.includes("@JsonProperty")) {
      imports.push("import com.fasterxml.jackson.annotation.JsonProperty");
    }
  } else {
    imports.push("import kotlinx.serialization.Serializable");
    if (allCode.includes("@SerialName")) {
      imports.push("import kotlinx.serialization.SerialName");
    }
  }

  return imports.length > 0
    ? imports.join("\n") + "\n\n" + allCode
    : allCode;
}
