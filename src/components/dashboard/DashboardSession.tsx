"use client";

import { createContext, useContext, type ReactNode } from "react";

type DashboardIdentity = { email: string; role: string };
const DashboardSessionContext = createContext<DashboardIdentity>({
  email: "",
  role: "",
});

export function DashboardSession({
  identity,
  children,
}: {
  identity: DashboardIdentity;
  children: ReactNode;
}) {
  return (
    <DashboardSessionContext.Provider value={identity}>
      {children}
    </DashboardSessionContext.Provider>
  );
}

export function useDashboardSession() {
  return useContext(DashboardSessionContext);
}
