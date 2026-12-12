"use client";

import React from "react";

import { useQuery } from "@tanstack/react-query";

import { useHttpClient } from "@/context";

import { createOrdersService, orderDetailQueryOptions } from "../services";

/**
 * Detalle de la orden abierta en el panel lateral. Sin orden no pide nada.
 *
 * El fallo no sale como aviso: el panel ya lo dice en su sitio, con el botón
 * de reintentar al lado, y un aviso más en la esquina sería el mismo mensaje
 * dos veces.
 */
export function useOrderDetail(orderId: string | null) {
    const http = useHttpClient();

    const service = React.useMemo(() => createOrdersService(http), [http]);

    const query = useQuery({
        ...orderDetailQueryOptions(service, orderId ?? ""),
        enabled: orderId !== null,
        meta: { alertOnError: false },
    });

    return {
        detail: query.data ?? null,
        isPending: query.isPending,
        isError: query.isError,
        refetch: query.refetch,
    };
}
