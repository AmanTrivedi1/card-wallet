const PREFIXES = /^((fwd?|re):\s*)*(your\s+)?/i;
const STATEMENT_WORDS = /\s*(credit card\s+)?(monthly\s+)?(e-?)?statement.*$/i;
const CAPITALS_ONLY = /^[A-Z]{2,5}$/;

export function statementCardName(subject: string): string {
  return subject.replace(PREFIXES, "").replace(STATEMENT_WORDS, "").trim() || subject;
}

export function bankInitials(cardName: string): string {
  const words = cardName.split(" ");
  const initials = words.find((word) => CAPITALS_ONLY.test(word)) ?? words[0]?.slice(0, 2) ?? "";
  return initials.toUpperCase();
}
