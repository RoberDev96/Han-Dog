import type { ReactNode } from "react";
import { Sidebar } from "@/components/dashboard/Sidebar";
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <Sidebar />
      <div className="md:pl-[260px]">{children}</div>
    </div>
  );
}
