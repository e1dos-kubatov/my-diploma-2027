/** Links that hand the work over to WhatsApp, Gmail and Google Calendar (no API keys needed). */

/** Normalises a phone number for wa.me: digits only; a local Kyrgyz number 0xxx… becomes 996xxx… */
export function waPhone(phone?: string | null) {
  if (!phone) return "";
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0") && d.length === 10) d = "996" + d.slice(1);
  if (d.length === 9) d = "996" + d;
  return d;
}

export const whatsappLink = (text: string, phone?: string | null) => {
  const p = waPhone(phone);
  return `https://wa.me/${p}?text=${encodeURIComponent(text)}`;
};

export const gmailLink = (to: string, subject: string, body: string) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const mailtoLink = (to: string, subject: string, body: string) =>
  `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const telegramLink = (text: string, url: string) =>
  `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;

export const mapsLink = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

/** "Add to Google Calendar" link for one shift. Times are floating local times, 24-hour. */
export function googleCalendarLink(title: string, date: string, start: string, end: string, details = "", location = "") {
  const compact = (d: string, t: string) => `${d.replace(/-/g, "")}T${t.replace(":", "").slice(0, 4)}00`;
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  let endDate = date;
  if (eh * 60 + em <= sh * 60 + sm) {
    const d = new Date(`${date}T00:00:00`);
    d.setDate(d.getDate() + 1);
    endDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  const q = new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${compact(date, start)}/${compact(endDate, end)}`, details, location });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

export function randomPassword(length = 10) {
  const alphabet = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint32Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}
