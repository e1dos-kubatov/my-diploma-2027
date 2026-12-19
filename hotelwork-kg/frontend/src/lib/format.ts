import { format, parseISO, startOfWeek, addDays } from "date-fns";

/** All times in the app are 24-hour (00:00 – 23:59). Never AM/PM. */
export const isoDate = (d: Date) => format(d, "yyyy-MM-dd");
export const fmtDate = (s?: string | null) => (s ? format(parseISO(s), "dd.MM.yyyy") : "—");
export const fmtDateTime = (s?: string | null) => (s ? format(new Date(s), "dd.MM.yyyy HH:mm") : "—");
export const fmtTime = (s?: string | null) => (s ? s.slice(0, 5) : "");
export const weekStart = (d: Date) => startOfWeek(d, { weekStartsOn: 1 });
export const weekDays = (start: Date) => Array.from({ length: 7 }, (_, i) => addDays(start, i));

export const DAY_SHORT = {
  ru: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"],
  ky: ["Жк", "Дш", "Шш", "Шр", "Бш", "Жм", "Иш"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
} as const;
export const MONTH_SHORT = {
  ru: ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"],
  ky: ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
} as const;

export function workedMinutes(e: { clockIn: string; clockOut?: string | null; breakMinutes: number }) {
  if (!e.clockOut) return 0;
  const minutes = (new Date(e.clockOut).getTime() - new Date(e.clockIn).getTime()) / 60000 - e.breakMinutes;
  return Math.max(0, Math.round(minutes));
}
export const fmtHours = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;

export function shiftMinutes(startTime: string, endTime: string) {
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  let d = eh * 60 + em - (sh * 60 + sm);
  if (d <= 0) d += 1440;
  return d;
}

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const blob = new Blob(["\ufeff" + rows.map((r) => r.map(escape).join(";")).join("\n")], { type: "text/csv;charset=utf-8" });
  downloadBlob(filename, blob);
}

export function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
