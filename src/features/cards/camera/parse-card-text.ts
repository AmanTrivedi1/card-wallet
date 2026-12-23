import type { CameraLine, ScanMode } from "./camera.types";
import { orderCardNumberLines } from "./vertical-card-number";
import type { ScannedCard } from "@/features/cards/cards.types";
import { parseExpiry } from "@/features/cards/utils/card-expiry";
import { MAX_NAME_ON_CARD_LENGTH } from "@/features/cards/cards.constants";
import { isValidCardNumber, keepDigits } from "@/features/cards/utils/card-number";

const NON_NAME_WORDS =
  /\b(?:BANK|CREDIT|DEBIT|VISA|RUPAY|MASTERCARD|AMERICAN|EXPRESS|PLATINUM|GOLD|SIGNATURE|WORLD|REWARDS|VALID|FROM|THRU|THROUGH|EXPIRY|MEMBER|SINCE|CARD|BUSINESS|CLASSIC|INTERNATIONAL|CUSTOMER|SERVICE|SECURITY|AUTHORIZED|USE|ONLY|CONTACTLESS)\b/;

function readNumber(lines: string[]) {
  const candidates = new Set<string>();
  let groups = "";

  function collect(digits: string) {
    if (digits.length < 12 || digits.length > 19) return;
    if (isValidCardNumber(digits)) candidates.add(digits);
  }

  for (const line of lines) {
    const digits = /^[\d -]+$/.test(line) ? keepDigits(line) : "";
    if (digits.length >= 4 && digits.length < 12) {
      groups += digits;
      continue;
    }
    collect(groups);
    groups = "";
    collect(digits);
  }
  collect(groups);
  return candidates.size === 1 ? [...candidates][0] : undefined;
}

function readExpiry(lines: string[]) {
  const dates = new Set<string>();
  for (const line of lines) {
    if (/\b(?:FROM|SINCE|ISSUED)\b/.test(line)) continue;
    for (const match of line.matchAll(/\b(\d{2})\s*[/-]\s*(?:20)?(\d{2})\b/g)) {
      const date = match[1] + "/" + match[2];
      if (parseExpiry(date)) dates.add(date);
    }
  }
  return dates.size === 1 ? [...dates][0] : undefined;
}

function normalizeLines(text: string[]) {
  return text.map((line) => line.trim().toUpperCase().replace(/\s+/g, " ")).filter(Boolean);
}

function hasLayout(text: string[] | CameraLine[]): text is CameraLine[] {
  return text.length > 0 && typeof text[0] !== "string";
}

export function parseCardText(
  text: string[] | CameraLine[],
  mode: ScanMode = "horizontal",
): ScannedCard | null {
  if (mode === "vertical" && !hasLayout(text)) return null;
  const layout = hasLayout(text) ? orderCardNumberLines(text, mode) : { lines: text };
  if (!layout) return null;
  const number = readNumber(normalizeLines(layout.lines));
  if (!number || (mode === "vertical" && number !== layout.verticalNumber)) return null;

  const lines = normalizeLines(hasLayout(text) ? text.map((line) => line.text) : text);
  const names = lines.filter(
    (line) =>
      line.length <= MAX_NAME_ON_CARD_LENGTH &&
      /^[A-Z][A-Z'.-]*(?: [A-Z][A-Z'.-]*){1,4}$/.test(line) &&
      !NON_NAME_WORDS.test(line),
  );
  return {
    number,
    expiry: readExpiry(lines),
    nameOnCard: names.length === 1 ? names[0] : undefined,
  };
}
