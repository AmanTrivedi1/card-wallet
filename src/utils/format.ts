export function getGreeting(now = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) {
    return "Good morning";
  }
  return hour < 17 ? "Good afternoon" : "Good evening";
}

const BYTES_PER_KILOBYTE = 1024;

export function formatFileSize(bytes: number): string {
  if (bytes < BYTES_PER_KILOBYTE) {
    return `${bytes} B`;
  }

  const kilobytes = bytes / BYTES_PER_KILOBYTE;

  return kilobytes < BYTES_PER_KILOBYTE
    ? `${kilobytes.toFixed(1)} KB`
    : `${(kilobytes / BYTES_PER_KILOBYTE).toFixed(1)} MB`;
}

export function getFirstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? "";
}

export function getInitials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

export function formatCount(count: number): string {
  return count.toLocaleString("en-IN");
}
