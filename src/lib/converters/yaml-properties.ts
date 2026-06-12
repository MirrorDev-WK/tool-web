import YAML from "yaml";

export type YamlPropsDirection = "yamlToProperties" | "propertiesToYaml";

export class YamlParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "YamlParseError";
  }
}

export class PropertiesParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PropertiesParseError";
  }
}

const DOC_SEPARATOR = /^---\s*$/m;
const PROPS_SEPARATOR = /^#\s*---\s*$/m;

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value);
}

function flatten(value: unknown, prefix: string, lines: string[]): void {
  if (Array.isArray(value)) {
    value.forEach((item, i) => flatten(item, `${prefix}[${i}]`, lines));
    return;
  }
  if (value !== null && typeof value === "object") {
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      flatten(val, prefix ? `${prefix}.${key}` : key, lines);
    }
    return;
  }
  lines.push(`${prefix}=${formatValue(value)}`);
}

function yamlDocToProperties(yamlText: string): string {
  let parsed: unknown;
  try {
    parsed = YAML.parse(yamlText);
  } catch (e) {
    throw new YamlParseError((e as Error).message);
  }
  if (parsed === null || parsed === undefined) return "";
  const lines: string[] = [];
  flatten(parsed, "", lines);
  return lines.join("\n");
}

export function yamlToProperties(yamlText: string): string {
  const docs = yamlText.split(DOC_SEPARATOR).map((d) => d.trim()).filter((d) => d.length > 0);
  if (docs.length <= 1) {
    return yamlDocToProperties(yamlText.trim());
  }
  return docs.map(yamlDocToProperties).join("\n# ---\n");
}

function parseValue(raw: string): unknown {
  if (raw === "") return "";
  if (raw === "true") return true;
  if (raw === "false") return false;
  if (/^-?\d+$/.test(raw)) return Number(raw);
  if (/^-?\d+\.\d+$/.test(raw)) return Number(raw);
  return raw;
}

function pathSegments(key: string): string[] {
  return key.replace(/\[(\d+)\]/g, ".$1").split(".");
}

function arrayify(value: unknown): unknown {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      return arrayifyObject(value as Record<string, unknown>);
    }
    return value;
  }
  return arrayifyObject(value as Record<string, unknown>);
}

function arrayifyObject(obj: Record<string, unknown>): unknown {
  const converted: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(obj)) {
    converted[key] = arrayify(val);
  }

  const keys = Object.keys(converted);
  const isArrayLike =
    keys.length > 0 && keys.every((k, i) => k === String(i));
  if (isArrayLike) {
    return keys.map((k) => converted[k]);
  }
  return converted;
}

function propertiesDocToYaml(propsText: string): string {
  const root: Record<string, unknown> = {};

  const lines = propsText.split("\n");
  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || line.startsWith("!")) return;

    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) {
      throw new PropertiesParseError(`Invalid properties syntax at line ${idx + 1}: "${rawLine}"`);
    }

    const key = line.slice(0, eqIndex).trim();
    const value = line.slice(eqIndex + 1).trim();
    if (!key) {
      throw new PropertiesParseError(`Invalid properties syntax at line ${idx + 1}: "${rawLine}"`);
    }

    const segments = pathSegments(key);
    let node = root;
    segments.forEach((segment, i) => {
      if (i === segments.length - 1) {
        node[segment] = parseValue(value);
        return;
      }
      if (typeof node[segment] !== "object" || node[segment] === null || Array.isArray(node[segment])) {
        node[segment] = {};
      }
      node = node[segment] as Record<string, unknown>;
    });
  });

  const result = arrayifyObject(root);
  return YAML.stringify(result).trimEnd();
}

export function propertiesToYaml(propsText: string): string {
  const blocks = propsText.split(PROPS_SEPARATOR).map((b) => b.trim()).filter((b) => b.length > 0);
  if (blocks.length <= 1) {
    return propertiesDocToYaml(propsText);
  }
  return blocks.map(propertiesDocToYaml).join("\n---\n");
}
