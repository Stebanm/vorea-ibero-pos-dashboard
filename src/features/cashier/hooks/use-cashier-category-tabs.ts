"use client";

import React from "react";

import { useInfiniteQuery, useQueries, useQuery, type InfiniteData, type UseQueryResult } from "@tanstack/react-query";

import { useHttpClient } from "@/context";
import type { ApiResponseWithPagination, FilterTabItem } from "@/interfaces";

import type { CashierCategory } from "../interfaces";
import {
    activeCategoriesInfiniteQueryOptions,
    activeProductCountQueryOptions,
    createCashierCatalogService,
} from "../services";

/**
 * Pestañas de categoría de la caja.
 *
 * Las categorías activas llegan en tandas, igual que en el listado de
 * productos. De cada una se pide cuántos productos activos tiene, porque el
 * conteo del backend también suma los inactivos: con ese número se pinta el
 * contador y se esconden las que no tienen nada que vender.
 */


/** Lista vacía fija para cuando todavía no hay datos. */
const NO_CATEGORIES: CashierCategory[] = [];

const NO_TABS: FilterTabItem[] = [];


type CategoryPages = InfiniteData<ApiResponseWithPagination<CashierCategory[]>>;


/** Fuera del hook para que la consulta reciba siempre la misma función. */
const selectCategories = (data: CategoryPages): CashierCategory[] =>
    data.pages.flatMap((page) => page.rows);


/** Suma los conteos solo cuando ya llegaron todos; uno a medias daría un número falso. */
const sumCounts = (results: UseQueryResult<number>[]): number | undefined =>
    results.every((result) => result.data !== undefined)
        ? results.reduce((sum, result) => sum + (result.data ?? 0), 0)
        : undefined;


/**
 * Pestaña de una categoría según su conteo de activos. Mientras el conteo no
 * llega la pestaña espera, para no aparecer y desaparecer. Si el conteo falla
 * se muestra sin número: es preferible a esconder algo que sí se puede vender.
 */
const toTab = (category: CashierCategory, count: UseQueryResult<number> | undefined): FilterTabItem[] => {
    if (count?.data !== undefined) {
        return count.data > 0 ? [{ value: category.id, label: category.name, count: count.data }] : [];
    }

    return count?.isError ? [{ value: category.id, label: category.name }] : [];
};


/**
 * @param inactiveCategoryIds Las categorías inactivas, o `undefined` mientras
 * no han llegado. Hacen falta para el contador de "Todas".
 */
export function useCashierCategoryTabs(inactiveCategoryIds: ReadonlySet<string> | undefined) {
    const http = useHttpClient();

    const service = React.useMemo(() => createCashierCatalogService(http), [http]);

    const categories = useInfiniteQuery({
        ...activeCategoriesInfiniteQueryOptions(service),
        select: selectCategories,
    });

    const loaded = categories.data ?? NO_CATEGORIES;

    const counts = useQueries({
        queries: loaded.map((category) => activeProductCountQueryOptions(service, category.id)),
    });

    const tabs = loaded.flatMap((category, index) => toTab(category, counts[index]));

    // "Todas" no puede usar el total de activos tal cual, porque incluye los
    // productos de categorías inactivas que la caja no muestra. Se le restan
    // los activos de cada una de esas categorías.
    const activeTotal = useQuery(activeProductCountQueryOptions(service));

    const inactiveTotal = useQueries({
        queries: [...(inactiveCategoryIds ?? [])].map((categoryId) =>
            activeProductCountQueryOptions(service, categoryId)
        ),
        combine: sumCounts,
    });

    const allCount =
        inactiveCategoryIds && activeTotal.data !== undefined && inactiveTotal !== undefined
            ? Math.max(0, activeTotal.data - inactiveTotal)
            : undefined;

    // La misma regla que en `useCategoryTabs` de productos: solo con la
    // consulta en reposo, y una tanda que falló no se reintenta sola o el
    // carril pediría en bucle.
    const canLoadMore =
        categories.hasNextPage && categories.fetchStatus === "idle" && !categories.isFetchNextPageError;

    return {
        /** Categorías con productos activos, sin la pestaña "Todas". */
        tabs: tabs.length > 0 ? tabs : NO_TABS,

        /** Productos que se ven en "Todas", o `undefined` mientras se cuentan. */
        allCount,

        canLoadMore,
        isFetchingNextPage: categories.isFetchingNextPage,
        fetchNextPage: categories.fetchNextPage,
    };
}
