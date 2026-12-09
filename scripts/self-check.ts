import assert from "node:assert/strict";
import {
  escapeCsvCell,
  sanitizeMultiline,
  sanitizeText,
  sanitizeUrl,
} from "../src/lib/sanitize";
import { buildCsvString, parseGuestCsv } from "../src/lib/csv";
import { checkRateLimit } from "../src/lib/rate-limit";
import {
  DEFAULT_PACKAGES,
  DEFAULT_PAYMENT_ACCOUNTS,
  DEFAULT_THEMES,
  buildWhatsAppUrl,
  normalizeWaPhone,
} from "../src/lib/constants";
import { COLOR_PALETTES, resolveColorPalette } from "../src/lib/palettes";
import { slugFieldSchema } from "../src/lib/validations";
import { formatRupiah, slugify } from "../src/lib/utils";
import { buildDemoInvitationData, resolveThemeComponent } from "../src/themes";

// 1. Input sanitization & XSS guard checks
assert.equal(
  sanitizeText("  <script>alert(1)</script>Aras & Nadia  "),
  "alert(1)Aras & Nadia"
);
assert.equal(
  sanitizeMultiline("Baris 1\r\n\r\n\r\n\r\n<b>Baris 2</b>"),
  "Baris 1\n\nBaris 2"
);
assert.equal(sanitizeUrl("javascript:alert(1)"), null);
assert.equal(sanitizeUrl("data:text/html,<h1>x</h1>"), null);
assert.equal(sanitizeUrl("//evil.example.com/phish"), null);
assert.equal(
  sanitizeUrl("https://maps.google.com/?q=Yogyakarta"),
  "https://maps.google.com/?q=Yogyakarta"
);
assert.equal(
  sanitizeUrl("/images/themes/klasik-emas.svg"),
  "/images/themes/klasik-emas.svg"
);

// 2. CSV formula injection prevention & guest CSV parser
assert.equal(escapeCsvCell("=CMD|' /C calc'!A0"), "\"'=CMD|' /C calc'!A0\"");
assert.equal(escapeCsvCell('Bpk. "Hendra"'), '"Bpk. ""Hendra"""');

const commaCsv = "\uFEFFnama,nomor_wa\r\n\"Bpk. Hendra, S.H.\",0812-3456-7890\r\nIbu Ratna,\r\n";
const parsedComma = parseGuestCsv(commaCsv);
assert.equal(parsedComma.length, 2);
assert.equal(parsedComma[0]?.name, "Bpk. Hendra, S.H.");
assert.equal(parsedComma[0]?.phone, "6281234567890");
assert.equal(parsedComma[1]?.phone, "");

const semicolonCsv = "Nama Tamu;Nomor WA\nRaka Mahardika;082244064855";
const parsedSemi = parseGuestCsv(semicolonCsv);
assert.equal(parsedSemi.length, 1);
assert.equal(parsedSemi[0]?.phone, "6282244064855");

const exportedCsv = buildCsvString(["Nama", "Status"], [["=Attack", "Hadir"]]);
assert.ok(exportedCsv.includes("\"'=Attack\""));

// 3. WhatsApp link formatting & phone normalization
assert.equal(normalizeWaPhone("0822-4406-4855"), "6282244064855");
const waLink = buildWhatsAppUrl("Pesan Paket Premium", "082244064855");
assert.equal(
  waLink,
  "https://wa.me/6282244064855?text=Pesan%20Paket%20Premium"
);

// 4. Slug rules & reserved paths
assert.equal(slugFieldSchema.safeParse("admin").success, false);
assert.equal(slugFieldSchema.safeParse("dashboard").success, false);
assert.equal(slugFieldSchema.safeParse("aras-dan-nadia").success, true);
assert.equal(slugify("Aras & Nadia 2027!"), "aras-nadia-2027");

// 5. Rate limiter enforcement
const rlKey = `test-key-${Date.now()}`;
assert.equal(checkRateLimit(rlKey, 2, 10_000).allowed, true);
assert.equal(checkRateLimit(rlKey, 2, 10_000).allowed, true);
assert.equal(checkRateLimit(rlKey, 2, 10_000).allowed, false);

// 6. Currency, catalog defaults, payment account, palettes, and modular theme registry
assert.ok(formatRupiah(49000).includes("49.000"));
assert.equal(DEFAULT_PACKAGES.length, 3);
assert.equal(DEFAULT_THEMES.length, 12);
assert.equal(COLOR_PALETTES.length, 12);
assert.ok(DEFAULT_PAYMENT_ACCOUNTS.includes("SeaBank 901944928020"));
assert.ok(DEFAULT_PAYMENT_ACCOUNTS.includes("Moh Fahri Ramadhan"));
assert.equal(resolveColorPalette("rona-blush", "klasik-emas").id, "rona-blush");

for (const theme of DEFAULT_THEMES) {
  const Component = resolveThemeComponent(theme.slug);
  assert.equal(typeof Component, "function");
  const demo = buildDemoInvitationData(theme.slug);
  assert.equal(demo.themeSlug, theme.slug);
  assert.equal(demo.enableGame, true);
  assert.ok(demo.quizQuestions.length >= 3);
  assert.ok(demo.events.length >= 1);
}

console.log("All self-checks passed.");
