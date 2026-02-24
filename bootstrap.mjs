// bootstrap.mjs
// Usage: node bootstrap.mjs tactile-law-v1
import fs from "node:fs";
import path from "node:path";

const projectName = process.argv[2] || "tactile-law-v1";
const root = path.resolve(process.cwd(), projectName);

function mkdirp(p) { fs.mkdirSync(p, { recursive: true }); }
function write(p, content) { mkdirp(path.dirname(p)); fs.writeFileSync(p, content, "utf8"); }
function exists(p) { return fs.existsSync(p); }
function failIfExists(p) {
  if (exists(p)) { console.error(`Folder already exists: ${p}`); process.exit(1); }
}

failIfExists(root);
mkdirp(root);

// ---------------- package.json ----------------
write(path.join(root, "package.json"), JSON.stringify({
  name: projectName,
  private: true,
  version: "0.1.0",
  type: "module",
  scripts: {
    dev: "next dev",
    build: "next build",
    start: "next start",
    lint: "next lint"
  },
  dependencies: {
    next: "14.2.5",
    react: "18.3.1",
    "react-dom": "18.3.1",
    "pdf-lib": "1.17.1",
    "nanoid": "5.0.7",
    "zod": "3.23.8"
  }
}, null, 2));

// ---------------- config ----------------
write(path.join(root, "next.config.mjs"), `/** @type {import('next').NextConfig} */\nexport default { reactStrictMode: true };\n`);
write(path.join(root, "next-env.d.ts"), `/// <reference types="next" />\n/// <reference types="next/image-types/global" />\n`);
write(path.join(root, "tsconfig.json"), JSON.stringify({
  compilerOptions: {
    target: "ES2022",
    lib: ["dom", "dom.iterable", "es2022"],
    allowJs: true,
    skipLibCheck: true,
    strict: true,
    noEmit: true,
    esModuleInterop: true,
    module: "esnext",
    moduleResolution: "bundler",
    resolveJsonModule: true,
    isolatedModules: true,
    jsx: "preserve",
    incremental: true,
    plugins: [{ name: "next" }],
    baseUrl: ".",
    paths: { "@/*": ["./src/*"] }
  },
  include: ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  exclude: ["node_modules"]
}, null, 2));

write(path.join(root, ".gitignore"), `.next\nnode_modules\n.env\n.env.local\n.DS_Store\n`);

// ---------------- folders ----------------
mkdirp(path.join(root, "src/app"));
mkdirp(path.join(root, "src/app/law/[[...slug]]"));
mkdirp(path.join(root, "src/app/tool"));
mkdirp(path.join(root, "src/app/calibrate"));
mkdirp(path.join(root, "src/app/print"));
mkdirp(path.join(root, "src/app/privacy"));
mkdirp(path.join(root, "src/app/terms"));
mkdirp(path.join(root, "src/app/pricing"));
mkdirp(path.join(root, "src/components"));
mkdirp(path.join(root, "src/lib"));
mkdirp(path.join(root, "src/content"));

// ---------------- CSS ----------------
write(path.join(root, "src/app/globals.css"), `
:root { color-scheme: light; }
* { box-sizing: border-box; }
body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial; line-height: 1.45; }
a { color: inherit; }
.container { max-width: 1100px; margin: 0 auto; padding: 22px; }
.nav { display:flex; gap:14px; align-items:center; justify-content:space-between; padding: 10px 0 18px; }
.nav a { text-decoration:none; opacity: 0.92; }
.nav a:hover { opacity: 1; text-decoration: underline; }
.badge { display:inline-block; padding:6px 10px; border:1px solid #ddd; border-radius:999px; font-size: 13px; }
.h1 { font-size: 34px; margin: 10px 0; }
.h2 { font-size: 22px; margin: 18px 0 8px; }
.p { margin: 10px 0; color: #222; }
.small { font-size: 13px; color: #555; }
.grid { display:grid; gap:14px; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); margin-top: 14px; }
.card { border:1px solid #e6e6e6; border-radius: 12px; padding: 16px; background: #fff; }
.btn { display:inline-block; padding: 10px 14px; border-radius: 10px; border: 1px solid #111; text-decoration:none; font-weight: 700; }
.btn.secondary { border-color: #ddd; font-weight: 600; }
.btn:hover { transform: translateY(-1px); }
hr { border:0; border-top:1px solid #eee; margin: 18px 0; }
input, textarea, select { width: 100%; padding: 10px 10px; border: 1px solid #ddd; border-radius: 10px; font-size: 14px; }
textarea { min-height: 140px; resize: vertical; }
table { width:100%; border-collapse: collapse; }
th, td { border-bottom: 1px solid #eee; padding: 10px; vertical-align: top; }
th { text-align:left; font-size: 13px; color: #444; }
.kbd { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas; font-size: 12px; padding: 2px 6px; border: 1px solid #ddd; border-radius: 6px; background: #fafafa; }
.rowActions { display:flex; gap:8px; flex-wrap: wrap; }
`);

// ---------------- components ----------------
write(path.join(root, "src/components/SiteNav.tsx"), `
import Link from "next/link";

export function SiteNav() {
  return (
    <div className="nav">
      <div style={{display:"flex", gap:12, alignItems:"center", flexWrap:"wrap"}}>
        <Link href="/" style={{fontWeight:900}}>Tactile Flashcards</Link>
        <span className="small">3×5 • batch two-sided • calibration • privacy-first</span>
      </div>
      <div style={{display:"flex", gap:14, alignItems:"center", flexWrap:"wrap"}}>
        <Link href="/law">Law</Link>
        <Link href="/tool">Create</Link>
        <Link href="/calibrate">Calibrate</Link>
        <Link href="/print">Print</Link>
        <Link href="/pricing">Pricing</Link>
      </div>
    </div>
  );
}
`);

write(path.join(root, "src/components/FAQJsonLd.tsx"), `
export function FAQJsonLd({ faqs }: { faqs: Array<{q: string; a: string}> }) {
  if (!faqs?.length) return null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(f => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": { "@type": "Answer", "text": f.a }
    }))
  };
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
`);

// ---------------- lib: models + local storage ----------------
write(path.join(root, "src/lib/models.ts"), `
import { z } from "zod";

export const CardSchema = z.object({
  id: z.string(),
  front: z.string().default(""),
  back: z.string().default(""),
  subject: z.string().optional(),
  number: z.number().optional(), // optional; we can auto-number on export
  footer: z.string().optional(), // small footer code/tag
  frontImageDataUrl: z.string().optional(),
  backImageDataUrl: z.string().optional(),
});

export type Card = z.infer<typeof CardSchema>;

export const DeckSchema = z.object({
  title: z.string().default("Untitled deck"),
  cards: z.array(CardSchema).default([]),
});

export type Deck = z.infer<typeof DeckSchema>;

export const CalibrationSchema = z.object({
  // baseline offsets in mm: how far the 3×5 zone needs to shift on the letter page
  baselineXmm: z.number().default(0),
  baselineYmm: z.number().default(0),
  // whether backs need 180 rotation after "flip like a page"
  backRotation: z.enum(["0", "180"]).default("0"),
  // chosen feed notes; stored so user remembers
  feedMode: z.enum(["manual-top", "tray"]).default("manual-top"),
  faceWhenInserted: z.enum(["face-up", "face-down"]).default("face-up"),
  flipDirection: z.enum(["book-left-to-right", "book-right-to-left"]).default("book-left-to-right"),
});

export type Calibration = z.infer<typeof CalibrationSchema>;
`);

write(path.join(root, "src/lib/storage.ts"), `
import { Deck, DeckSchema, Calibration, CalibrationSchema } from "@/lib/models";

const DECK_KEY = "tactile.deck.v1";
const CAL_KEY = "tactile.calibration.v1";
const UNLOCK_KEY = "tactile.unlock.v1";
const USAGE_KEY = "tactile.usage.v1";

export function loadDeck(): Deck {
  if (typeof window === "undefined") return { title: "Untitled deck", cards: [] };
  try {
    const raw = localStorage.getItem(DECK_KEY);
    if (!raw) return { title: "Untitled deck", cards: [] };
    return DeckSchema.parse(JSON.parse(raw));
  } catch {
    return { title: "Untitled deck", cards: [] };
  }
}

export function saveDeck(deck: Deck) {
  localStorage.setItem(DECK_KEY, JSON.stringify(deck));
}

export function loadCalibration(): Calibration {
  if (typeof window === "undefined") return CalibrationSchema.parse({});
  try {
    const raw = localStorage.getItem(CAL_KEY);
    if (!raw) return CalibrationSchema.parse({});
    return CalibrationSchema.parse(JSON.parse(raw));
  } catch {
    return CalibrationSchema.parse({});
  }
}

export function saveCalibration(cal: Calibration) {
  localStorage.setItem(CAL_KEY, JSON.stringify(cal));
}

export function isUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem(UNLOCK_KEY);
    if (!raw) return false;
    const v = JSON.parse(raw);
    // simplest: unlockedUntil ISO date
    return typeof v?.unlockedUntil === "string" && new Date(v.unlockedUntil).getTime() > Date.now();
  } catch {
    return false;
  }
}

export function unlockForSemester(days = 180) {
  const unlockedUntil = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
  localStorage.setItem(UNLOCK_KEY, JSON.stringify({ unlockedUntil }));
}

export function getUsageCount(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = localStorage.getItem(USAGE_KEY);
    if (!raw) return 0;
    const v = JSON.parse(raw);
    return typeof v?.cardsGeneratedThisSemester === "number" ? v.cardsGeneratedThisSemester : 0;
  } catch {
    return 0;
  }
}

export function addUsage(n: number) {
  const cur = getUsageCount();
  localStorage.setItem(USAGE_KEY, JSON.stringify({ cardsGeneratedThisSemester: cur + n }));
}
`);

// ---------------- lib: auto-generate (MVP heuristic) ----------------
write(path.join(root, "src/lib/autogen.ts"), `
import { nanoid } from "nanoid";
import type { Card } from "@/lib/models";

/**
 * MVP auto-generation:
 * - Accepts pasted text (outline/notes).
 * - Produces draft cards using conservative heuristics:
 *   1) Lines containing " - " or ":" become term/definition pairs.
 *   2) "Q:" / "A:" blocks become Q/A.
 *   3) Headings become prompts ("Explain ...") with blank/summary back.
 *
 * Users MUST edit; we show disclaimers in UI.
 */
export function generateCardsFromText(text: string): Card[] {
  const cleaned = text.replace(/\\r/g, "").trim();
  if (!cleaned) return [];

  const lines = cleaned.split("\\n").map(l => l.trim()).filter(Boolean);

  const cards: Card[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Q/A block
    if (/^Q:\\s*/i.test(line)) {
      const q = line.replace(/^Q:\\s*/i, "").trim();
      let a = "";
      let j = i + 1;
      while (j < lines.length) {
        if (/^A:\\s*/i.test(lines[j])) {
          a = lines[j].replace(/^A:\\s*/i, "").trim();
          j++;
          // absorb continuation lines until next Q:
          while (j < lines.length && !/^Q:\\s*/i.test(lines[j])) {
            if (!/^A:\\s*/i.test(lines[j])) a += (a ? "\\n" : "") + lines[j];
            j++;
          }
          break;
        }
        j++;
      }
      if (q) cards.push({ id: nanoid(), front: q, back: a || "TODO: fill answer", subject: "" });
      i = Math.max(j, i + 1);
      continue;
    }

    // term: definition OR term - definition
    const colon = line.indexOf(":");
    const dash = line.indexOf(" - ");
    if (colon > 2 && colon < 80) {
      const term = line.slice(0, colon).trim();
      const def = line.slice(colon + 1).trim();
      if (term && def) {
        cards.push({ id: nanoid(), front: term, back: def, subject: "" });
        i++;
        continue;
      }
    }
    if (dash > 2 && dash < 80) {
      const term = line.slice(0, dash).trim();
      const def = line.slice(dash + 3).trim();
      if (term && def) {
        cards.push({ id: nanoid(), front: term, back: def, subject: "" });
        i++;
        continue;
      }
    }

    // heading-like line
    if (/^[A-Z][A-Za-z0-9\\s\\-]{6,}$/.test(line) && line.length < 70) {
      cards.push({
        id: nanoid(),
        front: \`Explain: \${line}\`,
        back: "TODO: summarize in your own words (use your outline language).",
        subject: ""
      });
      i++;
      continue;
    }

    // fallback: skip (we avoid hallucinating)
    i++;
  }

  // de-dup (front+back)
  const seen = new Set<string>();
  const out: Card[] = [];
  for (const c of cards) {
    const key = (c.front + "||" + c.back).toLowerCase();
    if (!seen.has(key)) { seen.add(key); out.push(c); }
  }
  return out.slice(0, 2000); // safety cap
}
`);

// ---------------- lib: PDF engine ----------------
write(path.join(root, "src/lib/pdfEngine.ts"), `
import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";
import type { Card, Calibration } from "@/lib/models";

const MM_TO_PT = 72 / 25.4;

// Letter size in points
const LETTER_W = 612;
const LETTER_H = 792;

// 3x5 card in points
const CARD_W = 3 * 72; // 216
const CARD_H = 5 * 72; // 360

/**
 * We print on LETTER because most printers expect letter, even when feeding index cards.
 * We place a "card zone" rectangle where the physical 3x5 card sits in the feed path.
 *
 * Default placement:
 * - centered-ish, but you will calibrate baselineXmm/baselineYmm to match your printer feed.
 */
function getCardZone(cal: Calibration) {
  // default card origin (bottom-left) placed with generous margins
  const baseX = 198; // empirically reasonable starting point
  const baseY = 216;

  const dx = cal.baselineXmm * MM_TO_PT;
  const dy = cal.baselineYmm * MM_TO_PT;

  return { x: baseX + dx, y: baseY + dy, w: CARD_W, h: CARD_H };
}

function drawWrappedText(page: any, text: string, x: number, y: number, w: number, h: number, font: any, size: number) {
  const lines: string[] = [];
  const words = text.replace(/\\r/g, "").split(/\\s+/).filter(Boolean);
  let cur = "";

  const maxWidth = w;
  for (const word of words) {
    const test = cur ? cur + " " + word : word;
    const width = font.widthOfTextAtSize(test, size);
    if (width <= maxWidth) {
      cur = test;
    } else {
      if (cur) lines.push(cur);
      cur = word;
    }
  }
  if (cur) lines.push(cur);

  // vertical layout
  const lineHeight = size * 1.25;
  let yy = y + h - lineHeight;

  for (const line of lines) {
    if (yy < y) break;
    page.drawText(line, { x, y: yy, size, font, color: rgb(0,0,0) });
    yy -= lineHeight;
  }
}

/**
 * Export fronts or backs as a multi-page PDF:
 * - 1 card per PDF page (letter page).
 * - content is drawn inside card zone.
 * - optional footer with subject/number/footer code.
 * - optional rotation on backs (0 or 180) based on calibration flip behavior.
 * - resumeFrom: start from card index (1-based card number in the deck) for jam recovery.
 */
export async function makePrintPdf(params: {
  deckTitle: string;
  cards: Card[];
  side: "front" | "back";
  cal: Calibration;
  includeFooter: boolean;
  autoNumber: boolean;
  resumeFromCardNumber?: number; // 1-based
}): Promise<Uint8Array> {
  const { deckTitle, cards, side, cal, includeFooter, autoNumber } = params;
  const resumeFrom = Math.max(1, params.resumeFromCardNumber ?? 1);

  const pdf = await PDFDocument.create();
  pdf.setTitle(\`\${deckTitle} — \${side.toUpperCase()}\`);
  pdf.setSubject("Tactile flashcard printing");
  pdf.setCreator("Tactile Flashcards");
  pdf.setProducer("pdf-lib");

  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const zone = getCardZone(cal);

  for (let idx = resumeFrom - 1; idx < cards.length; idx++) {
    const c = cards[idx];
    const page = pdf.addPage([LETTER_W, LETTER_H]);

    const cardNumber = autoNumber ? (idx + 1) : (c.number ?? (idx + 1));
    const text = side === "front" ? (c.front ?? "") : (c.back ?? "");
    const subject = c.subject ?? "";
    const footer = c.footer ?? "";

    // content padding
    const pad = 14;
    const footerH = includeFooter ? 22 : 0;

    // draw content; for backs, optionally rotate 180 around center of card zone
    const rotateBack = side === "back" && cal.backRotation === "180";

    if (!rotateBack) {
      // content
      drawWrappedText(page, text, zone.x + pad, zone.y + pad + footerH, zone.w - pad*2, zone.h - pad*2 - footerH, font, 14);

      if (includeFooter) {
        const footerText = [
          subject ? subject.toUpperCase() : "",
          cardNumber ? String(cardNumber) + (side === "front" ? "F" : "B") : "",
          footer ? footer : ""
        ].filter(Boolean).join(" • ");
        page.drawText(footerText, { x: zone.x + pad, y: zone.y + 8, size: 10, font: fontBold, color: rgb(0,0,0) });
      }
    } else {
      // Rotate around the center of the card zone
      const cx = zone.x + zone.w / 2;
      const cy = zone.y + zone.h / 2;

      // Draw by applying rotation transform per drawText; easiest approach: draw into rotated coordinates
      // We'll render text "as if unrotated" but with rotate 180° around center.
      const rotation = degrees(180);

      // Draw main text
      // We mirror the box by computing rotated anchor: (x,y) -> (2cx - x, 2cy - y) with rotate 180.
      // For simplicity: place text near "top-left" of the zone, but rotated.
      const x = zone.x + pad;
      const y = zone.y + pad + footerH;
      const w = zone.w - pad*2;
      const h = zone.h - pad*2 - footerH;

      // We draw starting from bottom-left, but rotated: use (x + w, y + h) as reference.
      // We'll just draw the same wrapped lines but each with rotate:180 around (cx,cy).
      const lines: string[] = [];
      const words = text.replace(/\\r/g, "").split(/\\s+/).filter(Boolean);
      let cur = "";
      for (const word of words) {
        const test = cur ? cur + " " + word : word;
        const width = font.widthOfTextAtSize(test, 14);
        if (width <= w) cur = test; else { if (cur) lines.push(cur); cur = word; }
      }
      if (cur) lines.push(cur);

      const lineHeight = 14 * 1.25;
      let yy = y + h - lineHeight;

      for (const line of lines) {
        if (yy < y) break;
        // draw rotated
        page.drawText(line, {
          x: x,
          y: yy,
          size: 14,
          font,
          color: rgb(0,0,0),
          rotate: rotation,
          rotateOrigin: { x: cx, y: cy },
        });
        yy -= lineHeight;
      }

      if (includeFooter) {
        const footerText = [
          subject ? subject.toUpperCase() : "",
          cardNumber ? String(cardNumber) + "B" : "",
          footer ? footer : ""
        ].filter(Boolean).join(" • ");
        page.drawText(footerText, {
          x: zone.x + pad,
          y: zone.y + 8,
          size: 10,
          font: fontBold,
          color: rgb(0,0,0),
          rotate: rotation,
          rotateOrigin: { x: cx, y: cy }
        });
      }
    }

    // (No card outline for production prints — reduces confusion/ink.)
    // Calibration PDF provides outlines and ticks.
  }

  return await pdf.save();
}

/**
 * Calibration PDF:
 * - letter-sized
 * - large 3×5 outline rectangle where card zone is
 * - tick marks on X and Y axes (small uniform ticks)
 * - labels: TOP/BOTTOM/LEFT/RIGHT + X/Y
 * - two test patterns: FRONT and BACK (on separate pages)
 */
export async function makeCalibrationPdf(cal: Calibration): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle("Calibration — Tactile Flashcards");
  pdf.setCreator("Tactile Flashcards");
  pdf.setProducer("pdf-lib");

  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const zone = getCardZone(cal);

  function drawTicks(page: any) {
    // X ticks along bottom of zone, Y ticks along left side
    const tickEveryMm = 2; // 2mm ticks (more visible than 1mm for normal users)
    const tickCountX = Math.floor((zone.w / MM_TO_PT) / tickEveryMm);
    const tickCountY = Math.floor((zone.h / MM_TO_PT) / tickEveryMm);

    // Bottom ticks
    for (let i = 0; i <= tickCountX; i++) {
      const x = zone.x + (i * tickEveryMm * MM_TO_PT);
      const isMajor = i % 5 === 0;
      const len = isMajor ? 10 : 6;
      page.drawLine({ start: { x, y: zone.y }, end: { x, y: zone.y - len }, thickness: 1, color: rgb(0,0,0) });
      if (isMajor) {
        page.drawText(String(i * tickEveryMm), { x: x - 6, y: zone.y - 22, size: 9, font, color: rgb(0,0,0) });
      }
    }

    // Left ticks
    for (let i = 0; i <= tickCountY; i++) {
      const y = zone.y + (i * tickEveryMm * MM_TO_PT);
      const isMajor = i % 5 === 0;
      const len = isMajor ? 10 : 6;
      page.drawLine({ start: { x: zone.x, y }, end: { x: zone.x - len, y }, thickness: 1, color: rgb(0,0,0) });
      if (isMajor) {
        page.drawText(String(i * tickEveryMm), { x: zone.x - 34, y: y - 4, size: 9, font, color: rgb(0,0,0) });
      }
    }

    page.drawText("X (mm)", { x: zone.x + zone.w + 10, y: zone.y - 18, size: 12, font: fontBold });
    page.drawText("Y (mm)", { x: zone.x - 40, y: zone.y + zone.h + 10, size: 12, font: fontBold });
  }

  function drawOrientationLabels(page: any) {
    page.drawText("TOP", { x: zone.x + zone.w/2 - 12, y: zone.y + zone.h + 8, size: 12, font: fontBold });
    page.drawText("BOTTOM", { x: zone.x + zone.w/2 - 26, y: zone.y - 36, size: 12, font: fontBold });
    page.drawText("LEFT", { x: zone.x - 42, y: zone.y + zone.h/2 - 6, size: 12, font: fontBold });
    page.drawText("RIGHT", { x: zone.x + zone.w + 10, y: zone.y + zone.h/2 - 6, size: 12, font: fontBold });
  }

  function drawCardOutline(page: any) {
    page.drawRectangle({ x: zone.x, y: zone.y, width: zone.w, height: zone.h, borderWidth: 1.5, borderColor: rgb(0,0,0) });
  }

  function drawCornerMarkers(page: any, label: string) {
    const m = 10;
    const L = 18;
    // TL
    page.drawLine({ start: { x: zone.x + m, y: zone.y + zone.h - m }, end: { x: zone.x + m + L, y: zone.y + zone.h - m }, thickness: 2, color: rgb(0,0,0) });
    page.drawLine({ start: { x: zone.x + m, y: zone.y + zone.h - m }, end: { x: zone.x + m, y: zone.y + zone.h - m - L }, thickness: 2, color: rgb(0,0,0) });
    // TR
    page.drawLine({ start: { x: zone.x + zone.w - m, y: zone.y + zone.h - m }, end: { x: zone.x + zone.w - m - L, y: zone.y + zone.h - m }, thickness: 2, color: rgb(0,0,0) });
    page.drawLine({ start: { x: zone.x + zone.w - m, y: zone.y + zone.h - m }, end: { x: zone.x + zone.w - m, y: zone.y + zone.h - m - L }, thickness: 2, color: rgb(0,0,0) });
    // BL
    page.drawLine({ start: { x: zone.x + m, y: zone.y + m }, end: { x: zone.x + m + L, y: zone.y + m }, thickness: 2, color: rgb(0,0,0) });
    page.drawLine({ start: { x: zone.x + m, y: zone.y + m }, end: { x: zone.x + m, y: zone.y + m + L }, thickness: 2, color: rgb(0,0,0) });
    // BR
    page.drawLine({ start: { x: zone.x + zone.w - m, y: zone.y + m }, end: { x: zone.x + zone.w - m - L, y: zone.y + m }, thickness: 2, color: rgb(0,0,0) });
    page.drawLine({ start: { x: zone.x + zone.w - m, y: zone.y + m }, end: { x: zone.x + zone.w - m, y: zone.y + m + L }, thickness: 2, color: rgb(0,0,0) });

    // center crosshair
    const cx = zone.x + zone.w/2;
    const cy = zone.y + zone.h/2;
    page.drawLine({ start: { x: cx - 14, y: cy }, end: { x: cx + 14, y: cy }, thickness: 1.5, color: rgb(0,0,0) });
    page.drawLine({ start: { x: cx, y: cy - 14 }, end: { x: cx, y: cy + 14 }, thickness: 1.5, color: rgb(0,0,0) });

    page.drawText(label, { x: zone.x + 14, y: zone.y + zone.h - 26, size: 14, font: fontBold });
    page.drawText("X / Y", { x: zone.x + 14, y: zone.y + zone.h - 44, size: 12, font: fontBold });
  }

  function addPage(label: "FRONT" | "BACK") {
    const page = pdf.addPage([LETTER_W, LETTER_H]);
    page.drawText("Tactile Flashcards — Calibration", { x: 24, y: LETTER_H - 36, size: 16, font: fontBold });
    page.drawText(\`This page prints a 3×5 card zone and tick marks. Use it to set baseline X/Y offsets.\`, { x: 24, y: LETTER_H - 58, size: 10, font });
    page.drawText(\`Pattern: \${label}\`, { x: 24, y: LETTER_H - 76, size: 12, font: fontBold });

    drawCardOutline(page);
    drawTicks(page);
    drawOrientationLabels(page);
    drawCornerMarkers(page, label === "FRONT" ? "FRONT pattern" : "BACK pattern");

    // Flip diagram block (printed on BOTH pages so user always has it)
    const bx = 24, by = 120;
    page.drawRectangle({ x: bx, y: by, width: 560, height: 90, borderWidth: 1, borderColor: rgb(0,0,0) });
    page.drawText("How to flip for backs", { x: bx + 10, y: by + 64, size: 12, font: fontBold });
    page.drawText("1) Print fronts.", { x: bx + 10, y: by + 46, size: 10, font });
    page.drawText("2) Take the printed stack and flip like turning a page in a book.", { x: bx + 10, y: by + 32, size: 10, font });
    page.drawText("3) Reinsert using the same leading edge shown in the UI.", { x: bx + 10, y: by + 18, size: 10, font });
    page.drawText("(If BACK prints upside down, toggle 180° mode in Calibration.)", { x: bx + 290, y: by + 18, size: 10, font: fontBold });
  }

  addPage("FRONT");
  addPage("BACK");

  return await pdf.save();
}
`);

// ---------------- content: law pages list ----------------
write(path.join(root, "src/content/law.pages.ts"), `
export type LawPage = {
  pathname: string;
  title: string;
  description: string;
  faqs: Array<{ q: string; a: string }>;
};

export const lawPages: LawPage[] = [
  {
    pathname: "/law",
    title: "Law students",
    description: "Print real 3×5 flashcards for law school. Batch two-sided printing with calibration so your backs land correctly.",
    faqs: [
      { q: "Do I have to pay per subject?", a: "No. One semester unlock covers any subject up to your plan’s card limit." },
      { q: "Do you store my deck?", a: "No accounts by default. You download PDFs locally. Calibration stays in your browser." }
    ]
  },
  {
    pathname: "/law/civ-pro",
    title: "Civil Procedure",
    description: "Turn Civ Pro into recall cards you can physically sort, shuffle, and drill — then print them reliably on real index cards.",
    faqs: [
      { q: "Can I generate cards from my outline?", a: "Yes. Paste your outline and generate draft cards, then edit before printing." },
      { q: "Will this teach me Civ Pro?", a: "No. It formats and prints your study material. You control the accuracy." }
    ]
  },
  { pathname: "/law/civ-pro/personal-jurisdiction-flashcards", title: "Personal Jurisdiction flashcards", description: "Break PJ into elements, tests, and common confusions — as tactile recall cards.", faqs: [] },
  { pathname: "/law/civ-pro/subject-matter-jurisdiction-flashcards", title: "Subject Matter Jurisdiction flashcards", description: "Organize SMJ into triggers, definitions, and comparisons you can drill quickly.", faqs: [] },
  { pathname: "/law/civ-pro/erie-doctrine-flashcards", title: "Erie Doctrine flashcards", description: "A clean flashcard structure for Erie: when it triggers, what it changes, how to test it.", faqs: [] },
  { pathname: "/law/civ-pro/rule-12-motions-flashcards", title: "Rule 12 motions flashcards", description: "Turn Rule 12 into quick recall: what each motion attacks, timing, and traps.", faqs: [] },
  { pathname: "/law/civ-pro/discovery-flashcards", title: "Discovery flashcards", description: "Build cards around what’s discoverable, what’s protected, and key distinctions.", faqs: [] },
  { pathname: "/law/printing/print-3x5-flashcards-double-sided", title: "How to print 3×5 flashcards double-sided", description: "Fronts first, flip like turning a page, then backs — with calibration so it lands correctly.", faqs: [] },
  { pathname: "/law/printing/manual-feed-vs-tray-what-to-use", title: "Manual feed vs tray", description: "Which feed path is more reliable for index cards and why calibration matters.", faqs: [] },
  { pathname: "/law/printing/what-to-do-if-your-print-batch-jams", title: "What to do if a batch jams mid-print", description: "Resume printing from a card number and finish the run before reprinting damaged cards.", faqs: [] }
] as const;
`);

// ---------------- app layout ----------------
write(path.join(root, "src/app/layout.tsx"), `
import "./globals.css";
import { SiteNav } from "@/components/SiteNav";

export const metadata = {
  title: "Tactile Flashcards — 3×5 two-sided printing",
  description: "Create and print real 3×5 flashcards with a calibration system for reliable two-sided batch alignment.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <SiteNav />
          {children}
          <footer className="small" style={{marginTop: 34, paddingTop: 18, borderTop: "1px solid #eee"}}>
            <div style={{display:"flex", gap:12, flexWrap:"wrap"}}>
              <a href="/privacy">Privacy</a>
              <a href="/terms">Terms</a>
              <span>•</span>
              <span>No accounts by default. PDFs are downloaded locally.</span>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
`);

// ---------------- home page ----------------
write(path.join(root, "src/app/page.tsx"), `
export default function HomePage() {
  return (
    <main>
      <span className="badge">Physical learning • fewer distractions • faster review</span>
      <h1 className="h1">Print real 3×5 flashcards — batch two-sided — with calibration that prevents chaos.</h1>
      <p className="p">
        This is not digital flashcards. Enter front + back together, print fronts, flip like turning a page, and print backs.
      </p>

      <div className="grid">
        <div className="card">
          <div className="h2">1) Calibrate</div>
          <p className="p">Download a calibration PDF (no ruler). Set baseline X/Y and the flip orientation for backs.</p>
          <a className="btn" href="/calibrate">Start calibration</a>
        </div>
        <div className="card">
          <div className="h2">2) Create</div>
          <p className="p">Manual entry (one row = one card), or paste an outline to auto-generate draft cards you can edit.</p>
          <a className="btn secondary" href="/tool">Open maker</a>
        </div>
        <div className="card">
          <div className="h2">3) Print</div>
          <p className="p">Download fronts PDF, then backs PDF with step-by-step feeding instructions. Resume from a card # if needed.</p>
          <a className="btn secondary" href="/print">Go to print</a>
        </div>
      </div>

      <hr />

      <div className="h2">Law students (Phase 1)</div>
      <p className="p">
        We start with Civil Procedure because the memorization load is brutal and the need is urgent. Expansion comes after conversion proof.
      </p>
      <a className="btn secondary" href="/law">Explore law pages</a>
    </main>
  );
}
`);

// ---------------- legal pages ----------------
write(path.join(root, "src/app/privacy/page.tsx"), `
export default function PrivacyPage() {
  return (
    <main>
      <h1 className="h1">Privacy</h1>
      <p className="p"><b>No accounts by default.</b> Your deck is stored locally in your browser and your PDFs download to your device.</p>
      <p className="p"><b>Calibration settings</b> (baseline X/Y and flip mode) are stored locally so you don’t have to remember printer behavior.</p>
      <p className="small">If we add optional license keys later, it will be for cross-device convenience—not for storing your decks.</p>
    </main>
  );
}
`);

write(path.join(root, "src/app/terms/page.tsx"), `
export default function TermsPage() {
  return (
    <main>
      <h1 className="h1">Terms</h1>
      <p className="p">
        This tool is a formatting and learning aid. You are responsible for the accuracy of your flashcards.
      </p>
      <p className="p">
        Auto-generation produces drafts that require review and editing before printing or studying.
      </p>
    </main>
  );
}
`);

write(path.join(root, "src/app/pricing/page.tsx"), `
"use client";
import { isUnlocked, unlockForSemester } from "@/lib/storage";
import { useEffect, useState } from "react";

export default function PricingPage() {
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => { setUnlocked(isUnlocked()); }, []);

  return (
    <main>
      <h1 className="h1">Pricing</h1>
      <div className="card">
        <div className="h2">$19 / semester</div>
        <p className="p">
          Pay once per semester. Create flashcards for any subject up to your plan’s cap (set in code; you can adjust later).
        </p>
        <p className="small">
          For now, the unlock button is local (Stripe hook comes next). This proves the full flow end-to-end.
        </p>

        <div style={{display:"flex", gap:10, flexWrap:"wrap", marginTop: 10}}>
          {!unlocked ? (
            <button
              className="btn"
              onClick={() => { unlockForSemester(180); setUnlocked(true); }}
            >
              Unlock locally (placeholder for Stripe)
            </button>
          ) : (
            <span className="badge">Unlocked (local)</span>
          )}
          <a className="btn secondary" href="/tool">Go create</a>
        </div>
      </div>
    </main>
  );
}
`);

// ---------------- law route ----------------
write(path.join(root, "src/app/law/[[...slug]]/page.tsx"), `
import { notFound } from "next/navigation";
import { lawPages } from "@/content/law.pages";
import { FAQJsonLd } from "@/components/FAQJsonLd";

function normalizePath(slug?: string[]) {
  const s = slug?.length ? "/law/" + slug.join("/") : "/law";
  return s.replace(/\\/+$/, "");
}

export function generateStaticParams() {
  return lawPages.map(p => ({
    slug: p.pathname.replace(/^\\/law\\/?/, "").split("/").filter(Boolean)
  }));
}

export default function LawSeoPage({ params }: { params: { slug?: string[] } }) {
  const pathname = normalizePath(params.slug);
  const page = lawPages.find(p => p.pathname === pathname);
  if (!page) return notFound();

  return (
    <main>
      <FAQJsonLd faqs={page.faqs} />
      <span className="badge">Law • tactile memorization • 3×5 printing</span>
      <h1 className="h1">{page.title}</h1>
      <p className="p">{page.description}</p>

      <div style={{display:"flex", gap:10, flexWrap:"wrap", marginTop: 10}}>
        <a className="btn" href="/calibrate">Calibrate (free)</a>
        <a className="btn secondary" href="/tool">Open maker</a>
        <a className="btn secondary" href="/print">Print</a>
      </div>

      <hr />

      <div className="card">
        <div className="h2">Use your own materials</div>
        <p className="p">
          This page is a structure guide—use your professor’s phrasing, your outline, or your bar-prep language when entering cards.
          The system formats and prints. You control accuracy.
        </p>
      </div>

      {page.faqs?.length ? (
        <>
          <div className="h2">FAQ</div>
          <div className="grid">
            {page.faqs.map((f, i) => (
              <div className="card" key={i}>
                <div style={{fontWeight: 900}}>{f.q}</div>
                <p className="p">{f.a}</p>
              </div>
            ))}
          </div>
        </>
      ) : null}
    </main>
  );
}
`);

// ---------------- calibrate page ----------------
write(path.join(root, "src/app/calibrate/page.tsx"), `
"use client";

import { useEffect, useMemo, useState } from "react";
import { loadCalibration, saveCalibration } from "@/lib/storage";
import type { Calibration } from "@/lib/models";
import { makeCalibrationPdf } from "@/lib/pdfEngine";

function downloadBytes(bytes: Uint8Array, filename: string) {
  const blob = new Blob([bytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function CalibratePage() {
  const [cal, setCal] = useState<Calibration>(() => loadCalibration());
  const [status, setStatus] = useState<string>("");

  useEffect(() => { saveCalibration(cal); }, [cal]);

  const flipSummary = useMemo(() => {
    return \`\${cal.feedMode} • insert \${cal.faceWhenInserted} • flip \${cal.flipDirection} • backs rotation \${cal.backRotation}°\`;
  }, [cal]);

  async function onDownload() {
    setStatus("Generating calibration PDF...");
    try {
      const bytes = await makeCalibrationPdf(cal);
      downloadBytes(bytes, "tactile-calibration.pdf");
      setStatus("Downloaded.");
    } catch (e: any) {
      setStatus("Error generating PDF: " + (e?.message || String(e)));
    }
  }

  return (
    <main>
      <h1 className="h1">Calibration</h1>
      <p className="p">
        Calibration is local and repeatable. Print the calibration PDF and adjust baseline X/Y until the 3×5 outline lands where your cards actually sit.
        Then confirm whether backs need 180° rotation after flipping like turning a page.
      </p>

      <div className="grid">
        <div className="card">
          <div className="h2">Baseline offsets (mm)</div>
          <p className="small">These shift the entire 3×5 “card zone” on the letter page. Use the tick marks—no ruler.</p>

          <label className="small">X offset (mm): left negative, right positive</label>
          <input
            type="number"
            value={cal.baselineXmm}
            step={0.5}
            onChange={(e) => setCal({ ...cal, baselineXmm: Number(e.target.value) })}
          />

          <div style={{height:10}} />

          <label className="small">Y offset (mm): down negative, up positive</label>
          <input
            type="number"
            value={cal.baselineYmm}
            step={0.5}
            onChange={(e) => setCal({ ...cal, baselineYmm: Number(e.target.value) })}
          />
        </div>

        <div className="card">
          <div className="h2">Flip behavior</div>
          <p className="small">
            After printing fronts, flip the stack like turning a page in a book, then reinsert. If backs come out upside down, set 180°.
          </p>

          <label className="small">Back rotation</label>
          <select value={cal.backRotation} onChange={(e) => setCal({ ...cal, backRotation: e.target.value as any })}>
            <option value="0">0° (normal)</option>
            <option value="180">180° (fix upside-down backs)</option>
          </select>

          <div style={{height:10}} />

          <label className="small">Feed path</label>
          <select value={cal.feedMode} onChange={(e) => setCal({ ...cal, feedMode: e.target.value as any })}>
            <option value="manual-top">Manual feed (top slot)</option>
            <option value="tray">Main tray</option>
          </select>

          <div style={{height:10}} />

          <label className="small">Card face when inserted</label>
          <select value={cal.faceWhenInserted} onChange={(e) => setCal({ ...cal, faceWhenInserted: e.target.value as any })}>
            <option value="face-up">Face up</option>
            <option value="face-down">Face down</option>
          </select>

          <div style={{height:10}} />

          <label className="small">Flip direction</label>
          <select value={cal.flipDirection} onChange={(e) => setCal({ ...cal, flipDirection: e.target.value as any })}>
            <option value="book-left-to-right">Flip like a page (left → right)</option>
            <option value="book-right-to-left">Flip like a page (right → left)</option>
          </select>

          <div style={{height:10}} />
          <span className="badge">{flipSummary}</span>
        </div>
      </div>

      <hr />

      <div style={{display:"flex", gap:10, flexWrap:"wrap"}}>
        <button className="btn" onClick={onDownload}>Download calibration PDF</button>
        <a className="btn secondary" href="/tool">Go create cards</a>
        <a className="btn secondary" href="/print">Go print</a>
      </div>

      <p className="small" style={{marginTop: 10}}>{status}</p>
    </main>
  );
}
`);

// ---------------- tool page (manual entry + autogen) ----------------
write(path.join(root, "src/app/tool/page.tsx"), `
"use client";

import { useEffect, useMemo, useState } from "react";
import { nanoid } from "nanoid";
import type { Deck, Card } from "@/lib/models";
import { loadDeck, saveDeck } from "@/lib/storage";
import { generateCardsFromText } from "@/lib/autogen";

export default function ToolPage() {
  const [deck, setDeck] = useState<Deck>(() => loadDeck());
  const [paste, setPaste] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => { saveDeck(deck); }, [deck]);

  const cardCount = deck.cards.length;

  function addRow() {
    const c: Card = { id: nanoid(), front: "", back: "", subject: "", footer: "" };
    setDeck({ ...deck, cards: [...deck.cards, c] });
  }

  function updateCard(id: string, patch: Partial<Card>) {
    setDeck({
      ...deck,
      cards: deck.cards.map(c => c.id === id ? { ...c, ...patch } : c)
    });
  }

  function deleteCard(id: string) {
    setDeck({ ...deck, cards: deck.cards.filter(c => c.id !== id) });
  }

  function autogen() {
    const cards = generateCardsFromText(paste);
    if (!cards.length) { setMsg("No draft cards found. Try using 'Term: definition' or 'Q:'/'A:' patterns."); return; }
    setDeck({ ...deck, cards: [...deck.cards, ...cards] });
    setMsg(\`Added \${cards.length} draft cards. Review for accuracy.\`);
  }

  const preview = useMemo(() => deck.cards.slice(0, 6), [deck.cards]);

  return (
    <main>
      <h1 className="h1">Flashcard Maker</h1>
      <p className="p">
        One row = one card. Front and back stay together. You can paste an outline to generate drafts, then edit before printing.
      </p>

      <div className="grid">
        <div className="card">
          <div className="h2">Deck</div>
          <label className="small">Deck title</label>
          <input value={deck.title} onChange={(e) => setDeck({ ...deck, title: e.target.value })} />
          <p className="small">Cards: <span className="kbd">{cardCount}</span></p>
          <div className="rowActions">
            <button className="btn" onClick={addRow}>Add card</button>
            <a className="btn secondary" href="/print">Go to print</a>
          </div>
        </div>

        <div className="card">
          <div className="h2">Auto-generate (MVP)</div>
          <p className="small">
            Paste notes or an outline. Draft cards are conservative—no guessing. You must verify accuracy.
          </p>
          <textarea value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={"Paste outline here...\\n\\nExamples:\\nTerm: definition\\nQ: What is minimum contacts?\\nA: ..."} />
          <div className="rowActions">
            <button className="btn secondary" onClick={autogen}>Generate draft cards</button>
          </div>
          <p className="small">{msg}</p>
        </div>
      </div>

      <hr />

      <div className="h2">Cards</div>
      {cardCount === 0 ? (
        <p className="p">No cards yet. Click <span className="kbd">Add card</span> or paste an outline to generate drafts.</p>
      ) : (
        <div style={{overflowX:"auto"}}>
          <table>
            <thead>
              <tr>
                <th style={{minWidth: 240}}>FRONT</th>
                <th style={{minWidth: 240}}>BACK</th>
                <th style={{minWidth: 120}}>Subject tag</th>
                <th style={{minWidth: 140}}>Footer code</th>
                <th style={{minWidth: 120}}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {deck.cards.map((c, idx) => (
                <tr key={c.id}>
                  <td>
                    <textarea value={c.front} onChange={(e) => updateCard(c.id, { front: e.target.value })} />
                  </td>
                  <td>
                    <textarea value={c.back} onChange={(e) => updateCard(c.id, { back: e.target.value })} />
                  </td>
                  <td>
                    <input value={c.subject || ""} onChange={(e) => updateCard(c.id, { subject: e.target.value })} placeholder="CIVPRO" />
                  </td>
                  <td>
                    <input value={c.footer || ""} onChange={(e) => updateCard(c.id, { footer: e.target.value })} placeholder="HI • Unit 3" />
                  </td>
                  <td>
                    <div className="rowActions">
                      <button className="btn secondary" onClick={() => deleteCard(c.id)}>Delete</button>
                      <span className="small">#{idx + 1}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <hr />
      <div className="h2">Preview (first 6)</div>
      <div className="grid">
        {preview.map((c, i) => (
          <div className="card" key={c.id}>
            <div className="small"><b>Front</b></div>
            <div className="p" style={{whiteSpace:"pre-wrap"}}>{c.front}</div>
            <div className="small"><b>Back</b></div>
            <div className="p" style={{whiteSpace:"pre-wrap"}}>{c.back}</div>
            <div className="small">#{i+1} {c.subject ? "• " + c.subject : ""}</div>
          </div>
        ))}
      </div>
    </main>
  );
}
`);

// ---------------- print page ----------------
write(path.join(root, "src/app/print/page.tsx"), `
"use client";

import { useEffect, useMemo, useState } from "react";
import { loadDeck, loadCalibration, isUnlocked } from "@/lib/storage";
import { makePrintPdf } from "@/lib/pdfEngine";
import type { Calibration } from "@/lib/models";

function downloadBytes(bytes: Uint8Array, filename: string) {
  const blob = new Blob([bytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function PrintPage() {
  const [status, setStatus] = useState("");
  const [frontStart, setFrontStart] = useState(1);
  const [backStart, setBackStart] = useState(1);
  const [includeFooter, setIncludeFooter] = useState(true);
  const [autoNumber, setAutoNumber] = useState(true);
  const [unlocked, setUnlocked] = useState(false);

  const deck = useMemo(() => loadDeck(), []);
  const cal: Calibration = useMemo(() => loadCalibration(), []);

  useEffect(() => { setUnlocked(isUnlocked()); }, []);

  const total = deck.cards.length;
  const tasteLimit = 4; // free taste = 4 cards
  const canPrintAll = unlocked;

  const printableCards = canPrintAll ? deck.cards : deck.cards.slice(0, tasteLimit);

  async function downloadFronts() {
    if (!printableCards.length) { setStatus("No cards to print."); return; }
    setStatus("Generating fronts PDF...");
    const bytes = await makePrintPdf({
      deckTitle: deck.title,
      cards: printableCards,
      side: "front",
      cal,
      includeFooter,
      autoNumber,
      resumeFromCardNumber: frontStart
    });
    downloadBytes(bytes, \`\${deck.title}-fronts.pdf\`);
    setStatus("Downloaded fronts.");
  }

  async function downloadBacks() {
    if (!printableCards.length) { setStatus("No cards to print."); return; }
    setStatus("Generating backs PDF...");
    const bytes = await makePrintPdf({
      deckTitle: deck.title,
      cards: printableCards,
      side: "back",
      cal,
      includeFooter,
      autoNumber,
      resumeFromCardNumber: backStart
    });
    downloadBytes(bytes, \`\${deck.title}-backs.pdf\`);
    setStatus("Downloaded backs.");
  }

  return (
    <main>
      <h1 className="h1">Print</h1>

      <div className="card">
        <div className="h2">Step-by-step</div>
        <ol className="p">
          <li><b>Print fronts</b> (download fronts PDF and print it).</li>
          <li><b>Flip like turning a page in a book</b> (not “flip over”). Reinsert using the same leading edge and face orientation you selected in Calibration.</li>
          <li><b>Print backs</b> (download backs PDF and print it).</li>
        </ol>
        <p className="small">
          Calibration used: baseline X/Y = {cal.baselineXmm}mm / {cal.baselineYmm}mm • backs rotation: {cal.backRotation}°
        </p>
      </div>

      <div className="grid">
        <div className="card">
          <div className="h2">Your deck</div>
          <p className="p"><b>{deck.title}</b></p>
          <p className="small">Total cards in deck: <span className="kbd">{total}</span></p>

          {!canPrintAll ? (
            <p className="p">
              <b>Free taste:</b> printing is limited to the first <span className="kbd">{tasteLimit}</span> cards.
              Unlock to print the full deck.
            </p>
          ) : (
            <p className="p"><span className="badge">Unlocked — full printing enabled</span></p>
          )}

          <div className="rowActions">
            <a className="btn secondary" href="/pricing">{canPrintAll ? "Manage access" : "Unlock to print full deck"}</a>
            <a className="btn secondary" href="/tool">Edit deck</a>
            <a className="btn secondary" href="/calibrate">Recalibrate</a>
          </div>
        </div>

        <div className="card">
          <div className="h2">Options</div>

          <label className="small">
            <input type="checkbox" checked={includeFooter} onChange={(e) => setIncludeFooter(e.target.checked)} />
            {" "}Include footer (subject + card# + code)
          </label>

          <div style={{height:10}} />

          <label className="small">
            <input type="checkbox" checked={autoNumber} onChange={(e) => setAutoNumber(e.target.checked)} />
            {" "}Auto-number cards (1..N)
          </label>

          <div style={{height:10}} />
          <label className="small">Resume fronts from card # (jam/ink-out recovery)</label>
          <input type="number" min={1} max={printableCards.length || 1} value={frontStart} onChange={(e) => setFrontStart(Number(e.target.value))} />

          <div style={{height:10}} />
          <label className="small">Resume backs from card #</label>
          <input type="number" min={1} max={printableCards.length || 1} value={backStart} onChange={(e) => setBackStart(Number(e.target.value))} />
        </div>
      </div>

      <hr />

      <div style={{display:"flex", gap:10, flexWrap:"wrap"}}>
        <button className="btn" onClick={downloadFronts}>Download fronts PDF</button>
        <button className="btn secondary" onClick={downloadBacks}>Download backs PDF</button>
      </div>

      <p className="small" style={{marginTop: 10}}>{status}</p>
    </main>
  );
}
`);

// ---------------- sitemap + robots ----------------
write(path.join(root, "src/app/sitemap.ts"), `
import { lawPages } from "@/content/law.pages";
export default function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const staticRoutes = ["/", "/tool", "/calibrate", "/print", "/pricing", "/privacy", "/terms"];
  const routes = [...staticRoutes, ...lawPages.map(p => p.pathname)];
  return routes.map(url => ({ url: base + url, lastModified: new Date().toISOString() }));
}
`);

write(path.join(root, "src/app/robots.ts"), `
export default function robots() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return { rules: [{ userAgent: "*", allow: "/" }], sitemap: base + "/sitemap.xml" };
}
`);

// ---------------- README ----------------
write(path.join(root, "README.md"), `# ${projectName}

A law-first tactile flashcard printing system:
- Manual entry (front+back together)
- Auto-generate drafts from pasted outlines
- Calibration PDF (baseline X/Y + back rotation)
- Fronts PDF + Backs PDF (batch two-pass)
- Resume from card # after jam/ink-out
- Free taste printing limited to first 4 cards until unlock

## Run
\`\`\`bash
npm install
npm run dev
\`\`\`

## Pages
- /calibrate
- /tool
- /print
- /law/...
`);

console.log(`✅ Generated: ${projectName}
Next:
  cd ${projectName}
  npm install
  npm run dev
`);
