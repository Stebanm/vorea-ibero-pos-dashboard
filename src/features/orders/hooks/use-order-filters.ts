"use client";

import * as React from "react";

import { useBranch } from "@/context";
import { useDebouncedValue } from "@/hooks";

import type { OrderFilters } from "../interfaces";
import {
    DEFAULT_ORDER_VIEW,
    getOrderFiltersKey,
    toOrderFilters,
    type OrderView,
} from "../libs";

/**
 * Filtros del listado de órdenes: el texto del buscador, el estado elegido y
 * la sucursal del navbar, que entra sola porque una orden pertenece a la caja
 * de una sucursal y es la que la persona tiene delante.
 *
 * El estado se aplica al momento porque se eligen con un solo clic. El texto
 * llega con retraso para no hacer una petición por cada tecla.
 */


export interface OrderFiltersState {
    /** Texto del buscador tal como se está escribiendo. */
    query: string;
    setQuery: (value: string) => void;

    /** Texto con retraso, el que viaja al backend. */
    searchText: string;

    /** El estado elegido; siempre hay uno, "Todas" por defecto. */
    view: OrderView;
    setView: (view: OrderView) => void;

    /** Vacía el buscador. El estado se queda, porque siempre hay uno elegido. */
    clear: () => void;

    /** Filtros que se envían al backend. */
    params: OrderFilters;

    /** Cambia cuando cambian los filtros, para que la tabla vuelva a la primera página. */
    key: string;
}


export function useOrderFilters(): OrderFiltersState {
    const { branchId } = useBranch();

    const [query, setQuery] = React.useState("");
    const [view, setView] = React.useState<OrderView>(DEFAULT_ORDER_VIEW);

    const searchText = useDebouncedValue(query);

    const clear = () => setQuery("");

    return {
        query,
        setQuery,
        searchText,
        view,
        setView,
        clear,
        params: toOrderFilters(branchId, view, searchText),
        key: getOrderFiltersKey(branchId, view, searchText),
    };
}
