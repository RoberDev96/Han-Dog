import { cn } from "@/lib/utils";

export function HanDogLogo({
  tone = "light",
  className,
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div
      className={cn("inline-flex items-center gap-2.5", className)}
      role="img"
      aria-label="Han Dog"
    >
      <svg
        viewBox="0 0 48 48"
        aria-hidden="true"
        className="h-10 w-10 flex-none drop-shadow-[0_2px_4px_#0003]"
      >
        <circle cx="24" cy="24" r="24" fill="#ffc93c" />
        <rect x="22" y="26" width="4" height="18" rx="2" fill="#e9d3a8" />
        <rect x="15" y="5" width="18" height="30" rx="9" fill="#e8372c" />
        <rect x="13" y="8" width="22" height="30" rx="11" fill="#e3a640" />
        <path
          d="M17 17q3.5-5 7 0t7 0M17 24q3.5-5 7 0t7 0"
          fill="none"
          stroke="#e8372c"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
      <span
        aria-hidden="true"
        className={cn(
          "font-display text-xl leading-none tracking-wide",
          tone === "light" ? "text-white" : "text-(--ink)",
        )}
      >
        HAN<span className={tone === "light" ? "text-(--yel)" : "text-(--red)"}>DOG</span>
      </span>
    </div>
  );
}