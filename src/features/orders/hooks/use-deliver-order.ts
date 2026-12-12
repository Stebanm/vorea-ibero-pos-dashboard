"use client";

import React from "react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useHttpClient } from "@/context";
import { isHttpError } from "@/lib/http";
import { messages } from "@/messages";

import { ORDER_STATUS_CONFLICT } from "../libs";
import { createOrdersService, invalidateOrder } from "../services";


const COPY = messages.orders.delivery;


/**
 * Entregar una orden desde el pie del panel de detalle. Los dos avisos, el de
 * éxito y el de error, son el mensaje del sobre y los pone el `MutationCache`,
 * como en el resto de mutaciones. Qué hacer con la pantalla lo decide quien lo
 * llama.
 */
export function useDeliverOrder() {
    const http = useHttpClient();
    const queryClient = useQueryClient();

    const service = React.useMemo(() => createOrdersService(http), [http]);

    return useMutation({
        mutationFn: (orderId: string) =>
            service.changeStatus({ orderId, status: "DELIVERED" }),

        onSuccess: (_response, orderId) => invalidateOrder(queryClient, orderId),

        // Con 1524 otra persona ya la movió: lo que muestra la tarjeta no es
        // cierto y hay que traer su estado real.
        onError: (error, orderId) => {
            if (!isHttpError(error) || error.code !== ORDER_STATUS_CONFLICT) return;

            return invalidateOrder(queryClient, orderId);
        },

        meta: { alertOnSuccess: true, loadingMessage: COPY.pending },
    });
}
