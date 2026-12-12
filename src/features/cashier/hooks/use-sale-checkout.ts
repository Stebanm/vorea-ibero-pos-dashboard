"use client";

import React from "react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useHttpClient } from "@/context";
import { orderKeys } from "@/features/orders/services";
import { isHttpError } from "@/lib/http";
import { messages } from "@/messages";

import type { CheckoutParams } from "../interfaces";
import { CHECKOUT_BRANCH_MISMATCH, CHECKOUT_WITHOUT_CASH_SESSION } from "../libs";
import { cashSessionKeys, createCashierCheckoutService } from "../services";


const COPY = messages.cashier.payment;

const CHECKOUT_STALE_SESSION_CODES: readonly string[] = [
    CHECKOUT_WITHOUT_CASH_SESSION,
    CHECKOUT_BRANCH_MISMATCH,
];


/**
 * Registrar una venta en el backend: la orden y su pago se guardan juntos.
 *
 * Solo envía y avisa: qué hacer con la pantalla cuando sale bien o mal lo
 * decide la caja al llamarlo, porque es ella la que tiene la venta y el
 * formulario. Si falla, el motivo sale solo en el aviso, como en el resto de
 * mutaciones, y la venta sigue intacta para volver a intentarlo.
 */
export function useSaleCheckout() {
    const http = useHttpClient();
    const queryClient = useQueryClient();

    const service = React.useMemo(() => createCashierCheckoutService(http), [http]);

    return useMutation({
        mutationFn: (params: CheckoutParams) => service.checkout(params),

        // La orden nueva pasa a ser la más reciente, así que el listado de
        // órdenes que ya estaba en caché queda viejo, y el cuadre del turno
        // también: el cierre tiene que traer la cifra con esta venta.
        onSuccess: () => Promise.all([
            queryClient.invalidateQueries({ queryKey: orderKeys.all }),
            queryClient.invalidateQueries({ queryKey: cashSessionKeys.summaries() }),
        ]),

        // El cobro va a la caja abierta de quien cobra. Si el backend dice que
        // no tiene ninguna (se cerró desde otra pestaña) o que es de otra
        // sucursal, la caja que la pantalla tiene en caché ya no es real.
        onError: (error) => {
            if (!isHttpError(error) || error.code === null) return;
            if (!CHECKOUT_STALE_SESSION_CODES.includes(error.code)) return;

            return queryClient.invalidateQueries({ queryKey: cashSessionKeys.currentOfUser() });
        },

        meta: { loadingMessage: COPY.pending },
    });
}
