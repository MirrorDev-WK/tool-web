export type MavenGradleDirection = "mavenToGradle" | "gradleToMaven";

export class MavenParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MavenParseError";
  }
}

const MAVEN_TO_GRADLE_SCOPE: Record<string, string> = {
  compile: "implementation",
  provided: "compileOnly",
  runtime: "runtimeOnly",
  test: "testImplementation",
};

const GRADLE_TO_MAVEN_SCOPE: Record<string, string | undefined> = {
  api: undefined,
  implementation: undefined,
  compileOnly: "provided",
  runtimeOnly: "runtime",
  testImplementation: "test",
  testRuntimeOnly: "test",
  annotationProcessor: "provided",
  kapt: "provided",
};

interface ParsedDependency {
  groupId: string;
  artifactId: string;
  version: string | null;
  scope: string | null;
  type: string | null;
}

export function mavenToGradle(xml: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(`<root>${xml.trim()}</root>`, "application/xml");

  if (doc.querySelector("parsererror")) {
    throw new MavenParseError("Invalid XML — check that all tags are properly closed.");
  }

  const depElements = Array.from(doc.querySelectorAll("dependency"));
  if (depElements.length === 0) {
    throw new MavenParseError("No <dependency> elements found.");
  }

  const lines = depElements.map((dep) => {
    const groupId = dep.querySelector("groupId")?.textContent?.trim() ?? "";
    const artifactId = dep.querySelector("artifactId")?.textContent?.trim() ?? "";
    const version = dep.querySelector("version")?.textContent?.trim() ?? null;
    const scope = dep.querySelector("scope")?.textContent?.trim() ?? "compile";
    const type = dep.querySelector("type")?.textContent?.trim() ?? null;

    if (!groupId || !artifactId) {
      throw new MavenParseError("Each <dependency> needs a <groupId> and <artifactId>.");
    }

    const notation = version ? `${groupId}:${artifactId}:${version}` : `${groupId}:${artifactId}`;

    if (scope === "import" && type === "pom") {
      return `implementation(platform("${notation}"))`;
    }

    const config = MAVEN_TO_GRADLE_SCOPE[scope] ?? "implementation";
    return `${config}("${notation}")`;
  });

  return lines.join("\n");
}

const GRADLE_LINE_RE =
  /^\s*(api|implementation|compileOnly|runtimeOnly|testImplementation|testRuntimeOnly|annotationProcessor|kapt)\s*\(\s*(platform\(\s*)?["']([^"':]+):([^"':]+)(?::([^"']+))?["']\s*\)?\s*\)/;

function parseGradleLine(line: string): ParsedDependency | null {
  const match = line.match(GRADLE_LINE_RE);
  if (!match) return null;

  const [, config, platform, groupId, artifactId, version] = match;

  if (platform) {
    return { groupId, artifactId, version: version ?? null, scope: "import", type: "pom" };
  }

  return { groupId, artifactId, version: version ?? null, scope: GRADLE_TO_MAVEN_SCOPE[config] ?? null, type: null };
}

function buildDependencyXml(dep: ParsedDependency): string {
  const parts = [
    `    <groupId>${dep.groupId}</groupId>`,
    `    <artifactId>${dep.artifactId}</artifactId>`,
  ];
  if (dep.version) parts.push(`    <version>${dep.version}</version>`);
  if (dep.scope) parts.push(`    <scope>${dep.scope}</scope>`);
  if (dep.type) parts.push(`    <type>${dep.type}</type>`);
  return `  <dependency>\n${parts.join("\n")}\n  </dependency>`;
}

export function gradleToMaven(kts: string): string {
  const deps = kts
    .split("\n")
    .map(parseGradleLine)
    .filter((dep): dep is ParsedDependency => dep !== null);

  if (deps.length === 0) {
    throw new MavenParseError("No recognizable Gradle dependency declarations found.");
  }

  const body = deps.map(buildDependencyXml).join("\n");
  return `<dependencies>\n${body}\n</dependencies>`;
}
