export const STORE_TIME_ZONE = "America/Argentina/Buenos_Aires";

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function getFormatter(
  locale: string,
  timeZone: string,
  options: Intl.DateTimeFormatOptions,
) {
  const key = `${locale}:${timeZone}:${JSON.stringify(options)}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, { ...options, timeZone });
    formatterCache.set(key, formatter);
  }
  return formatter;
}

export function getDateKeyInTimeZone(date: Date, timeZone = STORE_TIME_ZONE) {
  const parts = getFormatter("en-US", timeZone, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}`;
}

export function formatOrderDateTime(
  value: string | Date,
  now = new Date(),
  timeZone = STORE_TIME_ZONE,
) {
  const date = typeof value === "string" ? new Date(value) : value;
  const dateKey = getDateKeyInTimeZone(date, timeZone);
  const todayKey = getDateKeyInTimeZone(now, timeZone);
  const yesterdayKey = addDaysToDateKey(todayKey, -1);
  const time = getFormatter("es-AR", timeZone, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);

  if (dateKey === todayKey) return `Hoy - ${time} hs`;
  if (dateKey === yesterdayKey) return `Ayer - ${time} hs`;

  const localDate = getFormatter("es-AR", timeZone, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
  return `${localDate} - ${time} hs`;
}

export function addDaysToDateKey(dateKey: string, amount: number) {
  const date = new Date(`${dateKey}T12:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

export function startOfDateInTimeZone(
  dateKey: string,
  timeZone = STORE_TIME_ZONE,
) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const targetUtc = Date.UTC(year, month - 1, day);
  let timestamp = targetUtc;
  const formatter = getFormatter("en-US", timeZone, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const parts = formatter.formatToParts(new Date(timestamp));
    const value = (type: Intl.DateTimeFormatPartTypes) =>
      Number(parts.find((part) => part.type === type)?.value ?? 0);
    const representedUtc = Date.UTC(
      value("year"),
      value("month") - 1,
      value("day"),
      value("hour"),
      value("minute"),
      value("second"),
    );
    const difference = targetUtc - representedUtc;
    timestamp += difference;
    if (difference === 0) break;
  }

  return new Date(timestamp);
}
