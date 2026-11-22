import { formatCurrency } from "@/lib/utils";
import { STORE_TIME_ZONE } from "@/lib/timezone";

export function SalesChart({
  days,
}: {
  days: { date: string; total: number }[];
}) {
  const max = Math.max(...days.map((day) => day.total), 1);
  return (
    <div
      className="grid grid-cols-7 gap-2 sm:grid-cols-10 lg:grid-cols-15"
      role="img"
      aria-label="Ventas diarias de los últimos 30 días"
    >
      {days.map((day) => (
        <div
          key={day.date}
          className="flex min-w-0 flex-col items-center gap-2"
          title={`${new Date(`${day.date}T12:00:00Z`).toLocaleDateString("es-AR", { timeZone: STORE_TIME_ZONE, day: "2-digit", month: "short" })}: ${formatCurrency(day.total)}`}
        >
          <div
            className="flex h-36 w-full items-end rounded-lg bg-[var(--bg)] p-1"
            aria-hidden="true"
          >
            <div
              className="w-full rounded-md bg-[var(--red)]"
              style={{
                height: `${day.total ? Math.max(5, (day.total / max) * 100) : 2}%`,
              }}
            />
          </div>
          <span className="text-[10px] text-[var(--mut)]">
            {new Date(`${day.date}T12:00:00Z`).toLocaleDateString("es-AR", {
              timeZone: STORE_TIME_ZONE,
              day: "numeric",
            })}
          </span>
        </div>
      ))}
    </div>
  );
}
