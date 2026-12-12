"use client";

import * as React from "react";

import { PageHeader, Pagination, StatusBadge } from "@/components";
import { isHttpError } from "@/lib/http";
import { messages } from "@/messages";

import {
    OrderDetailDrawer,
    OrdersEmptyState,
    OrdersGrid,
    OrdersSkeleton,
    OrdersToolbar,
    Reveal,
} from "../components";
import { useDeliverOrder, useOrders } from "../hooks";
import type { OrderList } from "../interfaces";
import { ORDER_STATUS_CONFLICT, formatOrderCount, getOrdersEmptyState } from "../libs";
import { ordersPageBodyVariants, ordersPagePaginationVariants, ordersPageVariants } from "../style";

const message = messages.orders.list;


/**
 * Pantalla de órdenes. Los datos, los filtros y la paginación vienen del
 * hook, y aquí solo se arma la vista.
 */
export default function Orders() {
    const orders = useOrders();
    const { filters, pagination } = orders;

    // La orden abierta se guarda aparte de si el panel está abierto, para que
    // no se quede sin contenido mientras sale.
    const [detailOrder, setDetailOrder] = React.useState<OrderList | null>(null);
    const [isDetailOpen, setIsDetailOpen] = React.useState(false);

    const deliver = useDeliverOrder();

    // El fantasma de pantalla completa es solo de la primera carga. Después,
    // cambiar de sucursal o de estado no debe volver a vaciar la pantalla.
    const [hasLoaded, setHasLoaded] = React.useState(false);
    if (!hasLoaded && !orders.isPending) setHasLoaded(true);

    const handleOpenOrder = (order: OrderList) => {
        setDetailOrder(order);
        setIsDetailOpen(true);
    };

    // Al entregar, el panel se cierra: la tarea terminó y la orden que guarda
    // ya no dice su estado real. Con 1524 pasa lo mismo, porque otra persona la
    // cambió; el aviso explica qué pasó y la tarjeta se refresca.
    const handleDeliver = (order: OrderList) => {
        deliver.mutate(order.id, {
            onSuccess: () => setIsDetailOpen(false),
            onError: (error) => {
                if (isHttpError(error) && error.code === ORDER_STATUS_CONFLICT) setIsDetailOpen(false);
            },
        });
    };

    if (!hasLoaded) return <OrdersSkeleton />;

    return (
        <div className={ordersPageVariants()}>
            <Reveal order={0}>
                <PageHeader
                    title={message.title}
                    subtitle={message.subtitle}
                    badge={
                        <StatusBadge
                            size="xs"
                            tone="neutral"
                            label={formatOrderCount(orders.total)}
                            className="tabular-nums"
                        />
                    }
                />
            </Reveal>

            <section className={ordersPageBodyVariants()}>
                <Reveal order={1}>
                    <OrdersToolbar
                        query={filters.query}
                        onQueryChange={filters.setQuery}
                        view={filters.view}
                        onViewChange={filters.setView}
                        totalCount={orders.total}
                        onClearFilters={filters.clear}
                    />
                </Reveal>

                <Reveal order={2}>
                    <div>
                        <OrdersGrid
                            orders={orders.data}
                            isLoading={orders.isPending}
                            isStale={orders.isPlaceholderData}
                            onOpenOrder={handleOpenOrder}
                            emptyState={
                                <OrdersEmptyState
                                    state={getOrdersEmptyState({
                                        isError: orders.isError,
                                        // Se usa el texto con retraso, porque es el que dejó
                                        // el listado vacío.
                                        query: filters.searchText,
                                        view: filters.view,
                                    })}
                                    view={filters.view}
                                    onClearSearch={filters.clear}
                                    onViewChange={filters.setView}
                                />
                            }
                        />
                    </div>
                </Reveal>

                {/* La paginación solo se muestra si hay órdenes. */}
                {orders.total > 0 && (
                    <Reveal order={3}>
                        <Pagination
                            page={pagination.pageNumber}
                            pageSize={pagination.pageSize}
                            totalItems={orders.total}
                            onPageChange={pagination.goToPage}
                            onPageSizeChange={pagination.changePageSize}
                            itemLabel={message.itemLabel}
                            className={ordersPagePaginationVariants()}
                        />
                    </Reveal>
                )}
            </section>

            <OrderDetailDrawer
                order={detailOrder}
                open={isDetailOpen}
                onOpenChange={setIsDetailOpen}
                onDeliver={handleDeliver}
            />
        </div>
    );
}
