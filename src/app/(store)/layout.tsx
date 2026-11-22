import type { ReactNode } from "react";
import { CartHydration } from "@/components/store/CartHydration";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto min-h-screen w-full max-w-140 bg-(--bg)">
      <CartHydration />
      {children}
    </div>
  );
}
