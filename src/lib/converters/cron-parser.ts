export interface CronField {
  second: string;
  minute: string;
  hour: string;
  dayOfMonth: string;
  month: string;
  dayOfWeek: string;
}

const MONTHS = [
  "", "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function describeField(value: string, unit: string, names?: string[]): string {
  if (value === "*") return `every ${unit}`;
  if (value === "?") return `any ${unit}`;
  if (value.includes("/")) {
    const [, step] = value.split("/");
    return `every ${step} ${unit}s`;
  }
  if (value.includes("-")) {
    const [start, end] = value.split("-");
    const startNum = Number(start);
    const endNum = Number(end);
    if (names && !isNaN(startNum) && !isNaN(endNum)) {
      return `${names[startNum]} through ${names[endNum]}`;
    }
    return `${start} through ${end}`;
  }
  if (value.includes(",")) {
    const parts = value.split(",");
    if (names) {
      return parts.map((p) => {
        const n = Number(p);
        return !isNaN(n) ? (names[n] ?? p) : p;
      }).join(", ");
    }
    return parts.join(", ");
  }
  if (names && !isNaN(Number(value))) return names[Number(value)] ?? value;
  return `at ${unit} ${value}`;
}

export function describeCron(fields: CronField): string {
  const { second, minute, hour, dayOfMonth, month, dayOfWeek } = fields;

  const parts: string[] = [];

  if (second !== "*" && second !== "0") parts.push(`at second ${second}`);
  parts.push(`at minute ${minute === "*" ? "every minute" : minute}`);
  parts.push(`at hour ${describeField(hour, "hour")}`);

  if (dayOfMonth !== "*" && dayOfMonth !== "?") {
    parts.push(`on day ${dayOfMonth} of the month`);
  }
  if (month !== "*") parts.push(`in ${describeField(month, "month", MONTHS)}`);
  if (dayOfWeek !== "*" && dayOfWeek !== "?") {
    parts.push(`on ${describeField(dayOfWeek, "day", DAYS)}`);
  }

  return parts.join(", ");
}

export function buildExpression(fields: CronField): string {
  return `${fields.second} ${fields.minute} ${fields.hour} ${fields.dayOfMonth} ${fields.month} ${fields.dayOfWeek}`;
}

export function buildAnnotation(fields: CronField): string {
  const expr = buildExpression(fields);
  return `@Scheduled(cron = "${expr}")\nfun myScheduledTask() {\n    // your code here\n}`;
}

const DAY_NAMES = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTH_NAMES = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
];

function isValidAtom(token: string, field: keyof CronField): boolean {
  if (/^\d+$/.test(token)) return true;
  if (field === "dayOfWeek") return DAY_NAMES.includes(token.toUpperCase());
  if (field === "month") return MONTH_NAMES.includes(token.toUpperCase());
  return false;
}

export function validateField(value: string, field: keyof CronField): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed === "*") return true;
  if (trimmed === "?" && (field === "dayOfMonth" || field === "dayOfWeek")) return true;

  return trimmed.split(",").every((part) => {
    let base = part;
    if (part.includes("/")) {
      const segments = part.split("/");
      if (segments.length !== 2 || !/^\d+$/.test(segments[1])) return false;
      base = segments[0];
    }
    if (base === "*") return true;
    if (base.includes("-")) {
      const segments = base.split("-");
      if (segments.length !== 2) return false;
      return isValidAtom(segments[0], field) && isValidAtom(segments[1], field);
    }
    return isValidAtom(base, field);
  });
}
