"use client";

import React from "react";

import { useRoleAccess } from "@/hooks/use-role-access";
import { useAuthStore } from "@/store";

interface BranchContextValue {
  branchId: string | null;
  setBranchId: (branchId: string | null) => void;
  canSelectBranch: boolean;
  hasBranchAccess: boolean;
}

const BranchContext = React.createContext<BranchContextValue | undefined>(
  undefined,
);

export function BranchProvider({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((state) => state.user);
  const { isReady, role } = useRoleAccess();
  const canSelectBranch = isReady &&
    (role === "OWNER" || role === "ADMIN") && user?.branchId === null;
  const assignedBranchId = isReady ? user?.branchId || null : null;
  const hasBranchAccess = role !== null && (canSelectBranch || assignedBranchId !== null);

  // La selección manual pertenece a esta identidad. Una sucursal asignada en
  // la sesión se usa desde el primer render, sin esperar a consultar la lista.
  const sessionKey = JSON.stringify([user?.tenantId, user?.userId, user?.rolCode, user?.branchId]);
  const [selection, setSelection] = React.useState<{
    sessionKey: string;
    branchId: string | null;
  } | null>(null);
  const branchId = assignedBranchId ?? (
    canSelectBranch && selection?.sessionKey === sessionKey ? selection.branchId : null
  );
  const setBranchId = React.useCallback((nextBranchId: string | null) => {
    if (canSelectBranch) setSelection({ sessionKey, branchId: nextBranchId });
  }, [canSelectBranch, sessionKey]);

  return (
    <BranchContext.Provider value={{ branchId, setBranchId, canSelectBranch, hasBranchAccess }}>
      {children}
    </BranchContext.Provider>
  );
}

export function useBranch() {
  const context = React.useContext(BranchContext);

  if (!context) {
    throw new Error("useBranch debe usarse dentro de <BranchProvider>");
  }

  return context;
}
