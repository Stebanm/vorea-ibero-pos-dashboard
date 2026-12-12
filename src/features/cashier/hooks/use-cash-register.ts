"use client";

import React from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useHttpClient } from "@/context";
import { useRoleAccess } from "@/hooks";
import { isHttpError } from "@/lib/http";
import { messages } from "@/messages";
import { useAuthStore } from "@/store";

import type {
    CashSessionClosing,
    CloseCashInput,
    CloseCashSessionParams,
    OpenCashSessionParams,
} from "../interfaces";
import {
    BRANCH_CASH_SESSION_ALREADY_OPEN,
    CASH_SESSION_BRANCH_FORBIDDEN,
    CASH_SESSION_USER_WITHOUT_BRANCH,
    STALE_CASH_SESSION_CODES,
    STALE_SUMMARY_CODES,
} from "../libs";
import { cashSessionKeys, createCashSessionService, currentCashSessionQueryOptions } from "../services";


const COPY = messages.cashier;


/**
 * Rechazos de la apertura que no tienen que ver con la caja del usuario: la
 * sucursal ya tiene caja (de otro cajero), no es la suya o no tiene ninguna.
 * Volver a preguntar por su caja solo confirmaría que no tiene.
 */
const OPEN_REJECTIONS_WITHOUT_SESSION: readonly string[] = [
    BRANCH_CASH_SESSION_ALREADY_OPEN,
    CASH_SESSION_BRANCH_FORBIDDEN,
    CASH_SESSION_USER_WITHOUT_BRANCH,
];


/** Qué hacer cuando el backend responde al cierre, porque solo la pantalla lo sabe. */
export interface CloseCashCallbacks {
    onSuccess?: (closing: CashSessionClosing) => void;
    onError?: (error: unknown) => void;
}


/**
 * Turno de caja: apertura y cierre.
 *
 * El turno vive en el backend: al entrar se pregunta si el usuario ya tiene
 * una caja abierta, y abrir o cerrar pasa por el servidor antes de cambiar la
 * pantalla. Así la caja sigue abierta al recargar o al volver desde otra
 * pantalla, y no se puede "abrir" una caja que el backend rechazó.
 *
 * Las cifras del turno tampoco se calculan aquí: las da el cuadre del backend
 * (`useCashSessionSummary`), que cuenta también lo cobrado desde otra pestaña
 * y no se pierde al recargar.
 */
export function useCashRegister() {
    const http = useHttpClient();
    const queryClient = useQueryClient();

    const service = React.useMemo(() => createCashSessionService(http), [http]);

    // La caja se abre en la sucursal del usuario y no en la elegida en el
    // navbar: el backend rechaza cualquier otra. Mientras la sesión no se ha
    // leído de localStorage todavía no se sabe cuál es, y decir "no tienes
    // sucursal" en ese instante sería falso.
    const { isReady } = useRoleAccess();
    const userBranchId = useAuthStore((state) => state.user?.branchId ?? null);
    const branchId = isReady ? userBranchId : null;

    const current = useQuery(currentCashSessionQueryOptions(service));
    const session = current.data ?? null;

    // Mientras no se sabe si hay caja abierta no se puede mostrar la apertura:
    // quien ya la tenía abierta vería el formulario un instante. Si la consulta
    // falla se sigue como caja cerrada, y el aviso del error sale solo.
    const isChecking = current.isPending;

    const refreshCurrent = () =>
        queryClient.invalidateQueries({ queryKey: cashSessionKeys.currentOfUser() });

    const openMutation = useMutation({
        mutationFn: (params: OpenCashSessionParams) => service.open(params),

        // La apertura devuelve la caja creada, con su id, así que va directo a
        // la caché y no hace falta volver a preguntar por ella.
        onSuccess: (session) => {
            queryClient.setQueryData(cashSessionKeys.currentOfUser(), session);
        },

        // Si la sucursal ya tiene caja, quien la tiene es casi siempre otro
        // cajero; si fuera suya desde otra pestaña, la consulta se refresca
        // sola al volver a esta (si ya no está fresca) o al recargar. Ante un
        // fallo que no explica el rechazo sí se pregunta, porque un corte de
        // red pudo llegar después de que el backend abriera la caja.
        onError: (error) => {
            if (
                isHttpError(error)
                && error.code !== null
                && OPEN_REJECTIONS_WITHOUT_SESSION.includes(error.code)
            ) return;

            return refreshCurrent();
        },

        meta: { loadingMessage: COPY.open.pending },
    });

    const closeMutation = useMutation({
        mutationFn: (params: CloseCashSessionParams) => service.close(params),

        onSuccess: () => {
            queryClient.setQueryData(cashSessionKeys.currentOfUser(), null);
        },

        // Cada rechazo dice qué quedó viejo. Si el esperado cambió o quedan
        // órdenes por cobrar, la caja sigue abierta y basta con traer el cuadre
        // otra vez. Si la caja ya no existe, es de otro o ya se cerró (desde
        // otra pestaña, por ejemplo), se pregunta por ella y la pantalla deja
        // de ofrecer cerrarla. Un corte de red también pregunta, porque el
        // backend pudo cerrarla antes de que se perdiera la respuesta. Un dato
        // mal escrito, como una nota larga, no cambia nada de la caja.
        onError: (error, params) => {
            if (!isHttpError(error)) return;

            const { code } = error;

            if (code !== null && STALE_SUMMARY_CODES.includes(code)) {
                return queryClient.invalidateQueries({
                    queryKey: cashSessionKeys.summary(params.cashSessionId),
                });
            }

            const isStale = code !== null && STALE_CASH_SESSION_CODES.includes(code);
            if (error.kind === "response" && !isStale) return;

            return refreshCurrent();
        },

        meta: { loadingMessage: COPY.close.pending },
    });

    const openCash = (openingAmount: number) => {
        if (!branchId) return;

        openMutation.mutate({ branchId, openingAmount });
    };

    const closeCash = (input: CloseCashInput, callbacks?: CloseCashCallbacks) => {
        if (!session) return;

        closeMutation.mutate({ ...input, cashSessionId: session.id }, callbacks);
    };

    // Sin sucursal no hay apertura posible, y el backend lo confirma con 1510
    // si la sesión guardada estaba vieja. Se dice una vez y se oculta el
    // formulario, en lugar de dejar un botón que siempre va a fallar.
    const isRejectedWithoutBranch = isHttpError(openMutation.error)
        && openMutation.error.code === CASH_SESSION_USER_WITHOUT_BRANCH;
    const isWithoutBranch = isReady && (userBranchId === null || isRejectedWithoutBranch);

    return {
        session,
        isOpen: session !== null,
        isChecking,
        canOpen: branchId !== null && !isWithoutBranch,
        isWithoutBranch,
        isOpening: openMutation.isPending,
        isClosing: closeMutation.isPending,
        openCash,
        closeCash,
    };
}
