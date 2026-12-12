"use client";

import type * as React from "react";

import { useNow } from "@/hooks";
import { cn } from "@/lib/utils";
import { messages } from "@/messages";

import type { OrderList } from "../../interfaces";
import { isWaitingOrder } from "../../libs";
import OrderCard from "./OrderCard";
import OrderCardsSkeleton from "./OrderCardsSkeleton";
import {
    ordersGridItemVariants,
    ordersGridVariants,
} from "./order-cards.style";


const message = messages.orders.list;

/**
 * Retraso entre una tarjeta y la siguiente al entrar. Solo las primeras se
 * escalonan: más abajo nadie las ve llegar y solo retrasarían el final.
 */
const STAGGER_MS = 30;
const STAGGER_MAX_ITEMS = 8;


interface OrdersGridProps {
    orders: OrderList[];
    /** Todavía no hay ninguna página: se pintan los fantasmas. */
    isLoading: boolean;
    /** Lo que se ve es la página anterior mientras llega la pedida. */
    isStale: boolean;
    /** Lo que ocupa la rejilla cuando no hay tarjetas. */
    emptyState: React.ReactNode;
    /** Se llama al pulsar una tarjeta. */
    onOpenOrder: (order: OrderList) => void;
    className?: string;
}


/**
 * Órdenes de la página en una rejilla de tarjetas. No guarda más estado que
 * la hora, que comparte con todas las tarjetas para que los "hace N minutos"
 * cambien a la vez; el reloj solo corre si alguna orden está esperando.
 */
export default function OrdersGrid({
    orders,
    isLoading,
    isStale,
    emptyState,
    onOpenOrder,
    className,
}: OrdersGridProps) {
    const now = useNow(orders.some((order) => isWaitingOrder(order.status)));

    if (isLoading) return <OrderCardsSkeleton className={className} />;

    if (orders.length === 0) return emptyState;

    return (
        <ul
            aria-label={message.card.listLabel}
            aria-busy={isStale}
            className={cn(ordersGridVariants({ stale: isStale }), className)}
        >
            {orders.map((order, index) => (
                <li
                    key={order.id}
                    className={ordersGridItemVariants()}
                    style={{ transitionDelay: `${Math.min(index, STAGGER_MAX_ITEMS) * STAGGER_MS}ms` }}
                >
                    <OrderCard order={order} now={now} onOpen={onOpenOrder} />
                </li>
            ))}
        </ul>
    );
}
