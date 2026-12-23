const monthTitle = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });

/** Midday keeps a calendar date in its own month in every time zone. */
export function formatMonth(date: string) {
  return monthTitle.format(new Date(date + "T12:00:00"));
}

/** The first item never starts a month because its title is already in the header. */
export function startsMonth(items: { occurred_on?: string }[], index: number) {
  return (
    index > 0 && items[index].occurred_on?.slice(0, 7) !== items[index - 1].occurred_on?.slice(0, 7)
  );
}
