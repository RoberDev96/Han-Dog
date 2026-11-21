import type { InputHTMLAttributes } from "react";
export function Switch(
  props: Omit<InputHTMLAttributes<HTMLInputElement>, "type">,
) {
  return (
    <input
      type="checkbox"
      className="h-5 w-10 cursor-pointer accent-[var(--red)]"
      {...props}
    />
  );
}
