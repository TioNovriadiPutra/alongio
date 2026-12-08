import { format } from "date-fns";

export function colorWithOpacity(hex: string, opacity: number) {
  const alpha = Math.round(opacity * 255)
    .toString(16)
    .padStart(2, "0");

  return `${hex}${alpha}`;
}

export function dateFormatter(
  date: Date,
  pattern: string = "EEEE, d MMMM yyyy",
) {
  return format(date, pattern);
}
