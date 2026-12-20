export function parseTripDate(value?: string) {
  if (!value) return undefined;
  const date = new Date(value + "T12:00:00");
  return toTripDate(date) === value ? date : undefined;
}

export function toTripDate(date: Date) {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return [year, month, day].join("-");
}

export function initialTripDate(value?: Date, minimum?: Date, maximum?: Date) {
  const date = value ?? new Date();
  if (minimum && date < minimum) return minimum;
  if (maximum && date > maximum) return maximum;
  return date;
}
