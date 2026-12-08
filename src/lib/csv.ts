import { normalizeWaPhone } from "@/lib/constants";
import { escapeCsvCell, sanitizeText } from "@/lib/sanitize";

export interface ParsedGuestRow {
  name: string;
  phone: string;
}

function splitCsvLine(line: string, delimiter: "," | ";"): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

export function parseGuestCsv(rawContent: string, maxRows = 500): ParsedGuestRow[] {
  const cleaned = rawContent.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const lines = cleaned
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  const firstLine = lines[0] ?? "";
  const delimiter: "," | ";" =
    firstLine.split(";").length > firstLine.split(",").length ? ";" : ",";

  const results: ParsedGuestRow[] = [];

  for (let idx = 0; idx < lines.length; idx++) {
    const cells = splitCsvLine(lines[idx]!, delimiter);
    const rawName = (cells[0] ?? "").trim();
    const rawPhone = (cells[1] ?? "").trim();

    if (
      idx === 0 &&
      /^(nama|name|nama\s+tamu)$/i.test(rawName.replace(/['"]/g, ""))
    ) {
      continue;
    }

    const name = sanitizeText(rawName, 100);
    if (name.length < 2) continue;

    const normalizedPhone = rawPhone ? normalizeWaPhone(rawPhone).slice(0, 20) : "";
    results.push({ name, phone: normalizedPhone });

    if (results.length >= maxRows) break;
  }

  return results;
}

export function buildCsvString(
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>
): string {
  const headerLine = headers.map((h) => escapeCsvCell(h)).join(",");
  const bodyLines = rows.map((row) =>
    row.map((cell) => escapeCsvCell(cell)).join(",")
  );
  return `\uFEFF${[headerLine, ...bodyLines].join("\r\n")}`;
}
