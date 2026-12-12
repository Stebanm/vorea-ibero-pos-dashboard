import { queryOptions } from "@tanstack/react-query";

import type { HttpClient } from "@/interfaces";
import { ENDPOINTS } from "@/utils";

import type {
    CashSessionApiResponse,
    CashSessionService,
    CashSessionSummaryApiResponse,
    CloseCashSessionApiResponse,
} from "../interfaces";
import {
    toCashSession,
    toCashSessionClosing,
    toCashSessionSummary,
    toCloseCashSessionBody,
    toOpenCashSessionBody,
} from "../mappers";

/**
 * Peticiones al backend para el turno de caja: saber si el usuario ya tiene
 * una caja abierta, abrirla, pedir su cuadre y cerrarla.
 *
 * Sin caja abierta la consulta responde "sin resultados" (0001) con el
 * contenido en null, que no es un fallo: es la respuesta normal al empezar el
 * turno.
 */


/**
 * Claves de caché del turno de caja. Los cuadres van bajo su propio prefijo
 * para que un cobro los marque viejos sin volver a preguntar por la caja.
 */
export const cashSessionKeys = {
    all: ["cash_sessions"] as const,
    currentOfUser: () => [...cashSessionKeys.all, "current", "me"] as const,
    summaries: () => [...cashSessionKeys.all, "summary"] as const,
    summary: (cashSessionId: string) => [...cashSessionKeys.summaries(), cashSessionId] as const,
};


export function createCashSessionService(http: HttpClient): CashSessionService {
    return {
        findCurrentOfUser: async (config) => {
            const { content } = await http.get<CashSessionApiResponse | null>(
                ENDPOINTS.CASH_SESSIONS_CURRENT_OF_USER,
                config
            );

            return content ? toCashSession(content) : null;
        },

        open: async (params, config) => {
            const { content } = await http.post<CashSessionApiResponse>(
                ENDPOINTS.CASH_SESSIONS_OPEN,
                toOpenCashSessionBody(params),
                config
            );

            return toCashSession(content);
        },

        summary: async (cashSessionId, config) => {
            const { content } = await http.get<CashSessionSummaryApiResponse>(
                ENDPOINTS.CASH_SESSIONS_SUMMARY,
                { ...config, params: { ...config?.params, cashSessionId } }
            );

            return toCashSessionSummary(content);
        },

        close: async (params, config) => {
            const { content } = await http.post<CloseCashSessionApiResponse>(
                ENDPOINTS.CASH_SESSIONS_CLOSE,
                toCloseCashSessionBody(params),
                config
            );

            return toCashSessionClosing(content);
        },
    };
}


/**
 * La caja abierta de quien usa el panel. No lleva sucursal porque el backend
 * la busca por usuario, así que el servidor la puede precargar con la misma
 * clave que usa el navegador.
 */
export function currentCashSessionQueryOptions(service: CashSessionService) {
    return queryOptions({
        queryKey: cashSessionKeys.currentOfUser(),
        queryFn: ({ signal }) => service.findCurrentOfUser({ signal }),
    });
}


/** El cuadre del turno de una caja, el mismo que el backend usa al cerrarla. */
export function cashSessionSummaryQueryOptions(service: CashSessionService, cashSessionId: string) {
    return queryOptions({
        queryKey: cashSessionKeys.summary(cashSessionId),
        queryFn: ({ signal }) => service.summary(cashSessionId, { signal }),
    });
}
