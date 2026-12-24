/** Shows a name as a one-line heading in two colours. A single word keeps one. */
export function splitTitle(name: string) {
  const start = name.trimEnd().lastIndexOf(" ") + 1;
  return start
    ? { title: name.slice(0, start), accent: name.slice(start), isOneLine: true }
    : { title: name, isOneLine: true };
}
