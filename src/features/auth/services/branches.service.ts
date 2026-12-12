import { ApiResponseWithPagination, HttpClient } from "@/interfaces";
import { ENDPOINTS } from "@/utils";
import { BranchResponse } from "../interfaces";

export function createBranchesService(http: HttpClient) {
    return {
        list: async (config?: { signal?: AbortSignal }): Promise<BranchResponse[]> => {
            const { content } = await http.get<
                ApiResponseWithPagination<BranchResponse[]> | null
            >(ENDPOINTS.BRANCH, config);

            return (content?.rows ?? []).filter(
                (branch) => branch.isActive
            );
        },
    };
}

export type BranchesService = ReturnType<typeof createBranchesService>;