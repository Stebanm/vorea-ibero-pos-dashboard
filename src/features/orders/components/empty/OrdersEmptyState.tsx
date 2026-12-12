"use client";

import Link from "next/link";

import { ArrowRight, X } from "lucide-react";

import GenericButton from "@/components/buttons/GenericButton";
import { genericButtonVariants } from "@/components/buttons/generic-button.style";
import { useRoleAccess } from "@/hooks";
import { messages } from "@/messages";
import { ICON_SIZE, ICON_STROKE_BY_SIZE, ICON_TOKENS } from "@/tokens";
import { APP_PAGES } from "@/utils";

import type { OrderView, OrdersEmptyState as EmptyState } from "../../libs";
import {
    ordersEmptyActionsVariants,
    ordersEmptyExampleVariants,
    ordersEmptyExamplesVariants,
    ordersEmptyIconVariants,
    ordersEmptyMessageVariants,
    ordersEmptyTextVariants,
    ordersEmptyTitleVariants,
    ordersEmptyVariants,
} from "./orders-empty-state.style";


const copy = messages.orders.list.empty;

const APPEARANCE = {
    error: { icon: ICON_TOKENS.ERROR, tone: "error" },
    search: { icon: ICON_TOKENS.NO_RESULTS, tone: "neutral" },
    all: { icon: ICON_TOKENS.ORDERS_ALL, tone: "neutral" },
    pending: { icon: ICON_TOKENS.ORDERS_PENDING, tone: "neutral" },
    ready: { icon: ICON_TOKENS.ORDERS, tone: "neutral" },
    delivered: { icon: ICON_TOKENS.ORDERS_DELIVERED, tone: "neutral" },
    cancelled: { icon: ICON_TOKENS.ORDERS_CANCELLED, tone: "success" },
} as const;


interface OrdersEmptyStateProps {
    state: EmptyState;
    view: OrderView;
    onClearSearch: () => void;
    onViewChange: (view: OrderView) => void;
}


/**
 * El listado sin tarjetas: qué pasa en la vista elegida y, si hay a dónde ir,
 * por dónde seguir. "Crear orden" lleva a la caja, así que solo la ve quien
 * tiene acceso a ella.
 */
export default function OrdersEmptyState({
    state: { kind, title, message },
    view,
    onClearSearch,
    onViewChange,
}: OrdersEmptyStateProps) {
    const { canAccess } = useRoleAccess();
    const { icon: Icon, tone } = APPEARANCE[kind];

    const isSearch = kind === "search";
    const showCreate = kind === "all" && canAccess(APP_PAGES.cashier.href);

    return (
        <div className={ordersEmptyVariants()}>
            <div className={ordersEmptyIconVariants({ tone })}>
                <Icon aria-hidden="true" size={ICON_SIZE["2xl"]} strokeWidth={ICON_STROKE_BY_SIZE["2xl"]} />
            </div>

            <div role="status" className={ordersEmptyTextVariants()}>
                <p className={ordersEmptyTitleVariants()}>{title}</p>
                <p className={ordersEmptyMessageVariants()}>{message}</p>
            </div>

            {isSearch && (
                <ul aria-label={copy.search.examplesLabel} className={ordersEmptyExamplesVariants()}>
                    {copy.search.examples.map((example) => (
                        <li key={example} className={ordersEmptyExampleVariants()}>
                            {example}
                        </li>
                    ))}
                </ul>
            )}

            {isSearch && (
                <div className={ordersEmptyActionsVariants()}>
                    <GenericButton label={copy.actions.clearSearch} startIcon={X} onClick={onClearSearch} />

                    {view !== "all" && (
                        <GenericButton
                            variant="ghost"
                            label={copy.actions.searchAll}
                            endIcon={ArrowRight}
                            onClick={() => onViewChange("all")}
                        />
                    )}
                </div>
            )}

            {showCreate && (
                <div className={ordersEmptyActionsVariants()}>
                    <Link href={APP_PAGES.cashier.href} className={genericButtonVariants()}>
                        <ICON_TOKENS.CREATE
                            aria-hidden="true"
                            size={ICON_SIZE.md}
                            strokeWidth={ICON_STROKE_BY_SIZE.md}
                        />
                        {copy.actions.createOrder}
                    </Link>
                </div>
            )}
        </div>
    );
}
