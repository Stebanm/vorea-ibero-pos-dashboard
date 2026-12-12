"use client";

import React from "react";

import { skipToken, useQuery, useQueryClient } from "@tanstack/react-query";

import { useHttpClient } from "@/context";
import { isHttpError } from "@/lib/http";

import { STALE_CASH_SESSION_CODES } from "../libs";
import { cashSessionKeys, cashSessionSummaryQueryOptions, createCashSessionService } from "../services";


/**
 * El cuadre del turno de una caja, tal como lo calcula el backend.
 *
 * Solo se pide mientras hace falta (con el cierre abierto) y siempre se
 * vuelve a pedir al abrirlo: otra pestaña pudo cobrar entretanto, y el cierre
 * no puede contar contra una cifra vieja. Los cobros de esta pestaña además lo
 * marcan viejo en cuanto salen.
 *
 * Si el backend dice que la caja ya no existe o que es de otro, la caja que la
 * pantalla tiene en caché tampoco es real, así que se pregunta por ella.
 */
export function useCashSessionSummary(cashSessionId: string | null, enabled: boolean) {
    const http = useHttpClient();
    const queryClient = useQueryClient();

    const service = React.useMemo(() => createCashSessionService(http), [http]);

    const options = cashSessionSummaryQueryOptions(service, cashSessionId ?? "");

    return useQuery({
        ...options,

        queryFn: cashSessionId !== null && enabled
            ? async ({ signal }) => {
                try {
                    return await service.summary(cashSessionId, { signal });
                } catch (error) {
                    if (isHttpError(error) && error.code !== null && STALE_CASH_SESSION_CODES.includes(error.code)) {
                        void queryClient.invalidateQueries({ queryKey: cashSessionKeys.currentOfUser() });
                    }

                    throw error;
                }
            }
            : skipToken,

        // Sin tiempo de frescura: cada vez que el cierre se abre, el cuadre se
        // pide de nuevo aunque se haya pedido hace un momento.
        staleTime: 0,
    });
}
