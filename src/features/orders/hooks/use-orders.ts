"use client";

import React from "react";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { useHttpClient } from "@/context";
import { useClampedPage, usePagination } from "@/hooks";

import type { OrderList } from "../interfaces";
import { DEFAULT_ORDERS_PAGINATION, createOrdersService, ordersQueryOptions } from "../services";
import { useOrderFilters } from "./use-order-filters";

/**
 * Listado de órdenes con sus filtros y su paginación. Viven juntos porque
 * forman una sola petición, y así el listado nunca muestra datos distintos a los
 * que indican los controles.
 *
 * No se precarga en el servidor: depende de la sucursal elegida en el navbar,
 * que vive en el navegador. El servidor la pediría sin sucursal, con otra
 * clave, y el navegador no encontraría esa página en la caché.
 */


/** Lista vacía fija para cuando todavía no hay datos. */
const NO_ORDERS: OrderList[] = [];


export function useOrders() {
    const http = useHttpClient();

    const service = React.useMemo(() => createOrdersService(http), [http]);

    const filters = useOrderFilters();

    // Al cambiar de pestaña, de búsqueda o de sucursal se vuelve a la primera página en el
    // mismo render, sin una petición de más con la página anterior.
    const pagination = usePagination({
        initialPageSize: DEFAULT_ORDERS_PAGINATION.pageSize,
        resetKey: filters.key,
    });

    const query = useQuery({
        ...ordersQueryOptions(service, { ...pagination.params, ...filters.params }),

        // Mantiene la página anterior en pantalla mientras llega la nueva, para
        // que el listado no se vacíe ni muestre el estado vacío por un instante.
        placeholderData: keepPreviousData,
    });

    useClampedPage(pagination, query.data?.total);


    return {
        /** Órdenes de la página actual. */
        data: query.data?.rows ?? NO_ORDERS,

        /** Órdenes que cumplen los filtros del backend, en todas las páginas. */
        total: query.data?.total ?? 0,

        filters,
        pagination,

        isPending: query.isPending,
        isError: query.isError,

        /** Lo que se ve es la página anterior mientras llega la pedida. */
        isPlaceholderData: query.isPlaceholderData,
    };
}
