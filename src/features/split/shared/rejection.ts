export type Rejection = "changed" | "invalid" | "unavailable";

export function toRejection(code: string | undefined): Rejection | null {
  if (code === "PT409" || code === "23505") return "changed";
  if (code === "42501") return "unavailable";
  if (code?.startsWith("22") || code?.startsWith("23")) return "invalid";
  return null;
}
