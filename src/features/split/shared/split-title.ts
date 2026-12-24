/** Shows a name as a heading in two colours. A single word keeps one. */
export function splitTitle(name: string) {
  const start = name.trimEnd().lastIndexOf(" ") + 1;
  return start ? { title: name.slice(0, start), accent: name.slice(start) } : { title: name };
}
