"use client";

import React from "react";

import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";

import { useHttpClient } from "@/context";

import type { CashierProduct, CashierProductFilters } from "../interfaces";
import { cashierProductsInfiniteQueryOptions, createCashierCatalogService } from "../services";

/**
 * Productos activos de la caja en tandas, con el scroll infinito.
 *
 * El backend ya filtra por estado, búsqueda y categoría, pero no sabe si la
 * categoría de cada producto está activa. Por eso las filas que pertenecen a
 * una categoría inactiva se descartan aquí al recibirlas.
 */


/** Lista vacía fija para cuando todavía no hay datos. */
const NO_PRODUCTS: CashierProduct[] = [];


/**
 * @param inactiveCategoryIds Las categorías inactivas, o `undefined` mientras
 * no han llegado. Hasta entonces no se muestra nada: pintar los productos y
 * quitar algunos un instante después sería peor que esperar.
 */
export function useCashierProducts(
    filters: CashierProductFilters,
    inactiveCategoryIds: ReadonlySet<string> | undefined
) {
    const http = useHttpClient();

    const service = React.useMemo(() => createCashierCatalogService(http), [http]);

    // Cambiar un filtro cambia la clave, así que la lista vuelve sola a la
    // primera página.
    const list = useInfiniteQuery({
        ...cashierProductsInfiniteQueryOptions(service, filters),

        // Deja lo anterior en pantalla mientras llega el resultado del filtro nuevo.
        placeholderData: keepPreviousData,
    });

    // Igual que en `useProducts`: solo se pide más con la consulta en reposo,
    // y una página que falló no se reintenta sola, la reintenta el pie.
    const canLoadMore =
        inactiveCategoryIds !== undefined &&
        list.hasNextPage &&
        list.fetchStatus === "idle" &&
        !list.isFetchNextPageError;

    const rows = list.data?.pages.flatMap((page) => page.rows) ?? NO_PRODUCTS;

    const data = inactiveCategoryIds
        ? rows.filter((product) => !inactiveCategoryIds.has(product.categoryId))
        : NO_PRODUCTS;

    const isLoading = list.isLoading || inactiveCategoryIds === undefined;

    return {
        /** Productos que se pueden vender, de todas las páginas pedidas. */
        data: data.length > 0 ? data : NO_PRODUCTS,

        /**
         * Lo que dice el backend menos lo que ya se descartó. Mientras falten
         * páginas puede quedarse corto de descartes, y se vuelve exacto al
         * llegar al final.
         */
        total: Math.max(0, (list.data?.pages[0]?.total ?? 0) - (rows.length - data.length)),

        isLoading,

        /**
         * Sin nada que mostrar y sin nada más que pedir. Una página vacía con
         * más por delante no cuenta: solo traía productos descartados.
         */
        isEmpty: !isLoading && data.length === 0 && !list.hasNextPage,

        /**
         * Si se puede pedir la siguiente tanda ahora mismo. El observador del
         * centinela no vive aquí sino en la rejilla: este hook se monta con la
         * caja cerrada, cuando el centinela todavía no existe, y el observador
         * no se engancharía al abrirla.
         */
        canLoadMore,
        hasNextPage: list.hasNextPage,
        isFetchingNextPage: list.isFetchingNextPage,
        isFetchNextPageError: list.isFetchNextPageError,
        fetchNextPage: list.fetchNextPage,
    };
}
