"use client";

import React from "react";

import { useQuery } from "@tanstack/react-query";

import { useHttpClient } from "@/context";
import { useDebouncedValue } from "@/hooks";
import type { FilterTabItem } from "@/interfaces";
import { ALL_CATEGORIES } from "@/lib/products";
import { messages } from "@/messages";

import type { CashierProductFilters } from "../interfaces";
import { createCashierCatalogService, inactiveCategoryIdsQueryOptions } from "../services";
import { useCashierCategoryTabs } from "./use-cashier-category-tabs";
import { useCashierProducts } from "./use-cashier-products";


const COPY = messages.cashier.catalog;


/** Fuera del hook para que la consulta reciba siempre la misma función. */
const toIdSet = (ids: string[]): ReadonlySet<string> => new Set(ids);


/**
 * Catálogo de la caja: búsqueda, categoría, pestañas y la rejilla con su
 * scroll infinito.
 *
 * La búsqueda y la categoría van al backend, como en el listado de productos.
 * Las categorías inactivas se piden una vez aquí y se reparten a la rejilla,
 * que descarta sus productos, y a las pestañas, que las restan de "Todas".
 */
export function useCashierCatalog() {
    const http = useHttpClient();

    const service = React.useMemo(() => createCashierCatalogService(http), [http]);

    const [query, setQuery] = React.useState("");
    const [categoryId, setCategoryId] = React.useState<string>(ALL_CATEGORIES);

    // El texto se envía con retraso para no hacer una petición por cada tecla.
    const searchText = useDebouncedValue(query).trim();

    const inactive = useQuery({
        ...inactiveCategoryIdsQueryOptions(service),
        select: toIdSet,
    });

    const categories = useCashierCategoryTabs(inactive.data);

    // Una categoría elegida puede quedarse sin productos activos al refrescar
    // y desaparecer del carril. Entonces se vuelve a "Todas" en lugar de dejar
    // la rejilla filtrando por una pestaña que ya no se ve.
    const selectedTab = categories.tabs.find((tab) => tab.value === categoryId);
    const activeCategoryId = selectedTab ? categoryId : ALL_CATEGORIES;

    const filters: CashierProductFilters = {
        ...(searchText ? { text: searchText } : {}),
        ...(activeCategoryId !== ALL_CATEGORIES ? { categoryId: activeCategoryId } : {}),
    };

    const products = useCashierProducts(filters, inactive.data);

    const categoryTabs: FilterTabItem[] = [
        {
            value: ALL_CATEGORIES,
            label: COPY.allCategories,
            ...(categories.allCount !== undefined && { count: categories.allCount }),
        },
        ...categories.tabs,
    ];

    // En "Todas" sin búsqueda el contador de la pestaña ya es exacto; en los
    // demás casos se usa la cuenta de la rejilla.
    const total =
        !searchText && activeCategoryId === ALL_CATEGORIES && categories.allCount !== undefined
            ? categories.allCount
            : products.total;

    const clear = () => {
        setQuery("");
        setCategoryId(ALL_CATEGORIES);
    };

    return {
        query,
        setQuery,
        categoryId: activeCategoryId,
        setCategoryId,
        categoryTabs,
        categoryLabel: selectedTab?.label ?? COPY.allCategoriesLabel,
        clear,

        /** Productos que se pueden vender, de todas las páginas pedidas. */
        data: products.data,
        total,
        isLoading: products.isLoading,
        isEmpty: products.isEmpty,

        /** Si la rejilla puede pedir la siguiente página ahora mismo. */
        canLoadMore: products.canLoadMore,
        hasNextPage: products.hasNextPage,
        isFetchingNextPage: products.isFetchingNextPage,
        isFetchNextPageError: products.isFetchNextPageError,
        fetchNextPage: products.fetchNextPage,

        /** Lo que necesita el carril de pestañas para pedir la siguiente tanda. */
        canLoadMoreCategories: categories.canLoadMore,
        isFetchingMoreCategories: categories.isFetchingNextPage,
        fetchMoreCategories: categories.fetchNextPage,
    };
}
