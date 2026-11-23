import { formatOrderDateTime } from "@/lib/timezone";

/** Formats an ISO timestamp as a Buenos Aires local date and time. */
export function formatDateTime(value: string, now = new Date()) {
  return formatOrderDateTime(value, now);
}
