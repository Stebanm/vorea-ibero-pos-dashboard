import type { Metadata } from "next";
import { connection } from "next/server";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";

import { messages } from "@/messages";

import Cashier from "@/features/cashier/page/Cashier";
import {
    activeCategoriesInfiniteQueryOptions,
    activeProductCountQueryOptions,
    cashierProductsInfiniteQueryOptions,
    createCashSessionService,
    createCashierCatalogService,
    currentCashSessionQueryOptions,
    inactiveCategoryIdsQueryOptions,
} from "@/features/cashier/services";
import { createServerHttpClient } from "@/lib/http/server-http-client";
import { getQueryClient } from "@/lib/query/query-client";

export const metadata: Metadata = messages.cashier.metadata;

/**
 * Ruta de la caja. Pide en el servidor si el usuario ya tiene caja abierta,
 * para que la pantalla no enseñe la apertura un instante antes de saberlo, y el
 * catálogo con el que abre, así los productos y las pestañas ya están ahí.
 */
export default async function CashierPage() {
    // El catálogo cambia, por eso la página se genera en cada visita.
    await connection();

    const queryClient = getQueryClient();
    const http = await createServerHttpClient();
    const service = createCashierCatalogService(http);

    const categoriesOptions = activeCategoriesInfiniteQueryOptions(service);
    const inactiveOptions = inactiveCategoryIdsQueryOptions(service);

    // Estas no dependen una de otra, así que van a la vez. Si alguna falla, el
    // navegador la vuelve a pedir al montar.
    await Promise.all([
        queryClient.prefetchQuery(currentCashSessionQueryOptions(createCashSessionService(http))),
        queryClient.prefetchInfiniteQuery(cashierProductsInfiniteQueryOptions(service)),
        queryClient.prefetchInfiniteQuery(categoriesOptions),
        queryClient.prefetchQuery(inactiveOptions),
        queryClient.prefetchQuery(activeProductCountQueryOptions(service)),
    ]);

    // Los conteos necesitan saber qué categorías llegaron, así que van después.
    // Sin ellos las pestañas esperarían en el navegador a contar antes de
    // aparecer.
    const activeIds = queryClient
        .getQueryData(categoriesOptions.queryKey)
        ?.pages.flatMap((page) => page.rows.map((category) => category.id)) ?? [];

    const inactiveIds = queryClient.getQueryData(inactiveOptions.queryKey) ?? [];

    await Promise.all(
        [...activeIds, ...inactiveIds].map((categoryId) =>
            queryClient.prefetchQuery(activeProductCountQueryOptions(service, categoryId))
        )
    );

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <Cashier />
        </HydrationBoundary>
    );
};
