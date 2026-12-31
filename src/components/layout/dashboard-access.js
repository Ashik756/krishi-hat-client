"use client";

import { createContext, useContext } from "react";

// Provided by DashboardShell inside the dashboard layout. `ready` is true only when a
// logged-in user is viewing a route their role is allowed to access. Dashboard pages use it
// to skip API calls while they are rendered hidden behind the auth/role guard.
export const DashboardAccessContext = createContext({
  ready: true,
  user: null,
  role: null,
});

export function useDashboardAccess() {
  return useContext(DashboardAccessContext);
}
