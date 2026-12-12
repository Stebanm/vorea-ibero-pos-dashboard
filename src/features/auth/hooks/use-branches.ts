"use client";

import React from "react";
import { skipToken, useQuery } from "@tanstack/react-query";

import { useBranch, useHttpClient } from "@/context";
import { useAuthStore } from "@/store";
import { createBranchesService } from "../services";
import type { BranchResponse } from "../interfaces";

const NO_BRANCHES: BranchResponse[] = [];

export function useBranches() {
    const http = useHttpClient();
    const { branchId, setBranchId, canSelectBranch } = useBranch();
    const user = useAuthStore((state) => state.user);

    const service = React.useMemo(
        () => createBranchesService(http),
        [http],
    );

    const query = useQuery({
        queryKey: ["branches", user?.tenantId, user?.userId],
        queryFn: canSelectBranch ? ({ signal }) => service.list({ signal }) : skipToken,
    });

    const branches = canSelectBranch ? query.data ?? NO_BRANCHES : NO_BRANCHES;

    React.useEffect(() => {
        if (!canSelectBranch || !query.isSuccess) return;

        // Con `noUncheckedIndexedAccess`, `branches[0]` puede ser `undefined`
        // aunque se acabe de mirar el largo: TypeScript no relaciona las dos
        // cosas. Sacarla aparte y preguntar por ella sí lo convence.
        const [onlyBranch] = branches;
        const nextBranchId = branches.length === 1 && onlyBranch
            ? onlyBranch.id
            : branches.some((branch) => branch.id === branchId) ? branchId : null;

        if (nextBranchId !== branchId) setBranchId(nextBranchId);
    }, [branchId, branches, canSelectBranch, query.isSuccess, setBranchId]);

    return {
        data: branches,
        error: canSelectBranch ? query.error : null,
        isLoading: canSelectBranch && query.isLoading,
        isError: canSelectBranch && query.isError,
        refetch: query.refetch,
        branchId,
        setBranchId,
        canSelectBranch,
    };
}
