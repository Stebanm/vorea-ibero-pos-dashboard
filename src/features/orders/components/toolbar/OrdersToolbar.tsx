"use client";

import { LinkButton, TextField } from "@/components";
import FilterSelect from "@/components/filters/FilterSelect";
import { cn } from "@/lib/utils";
import { messages } from "@/messages";

import { ICON_TOKENS } from "@/tokens";

import { ORDER_VIEW_OPTIONS, formatOrderCount, toOrderView, type OrderView } from "../../libs";
import {
    ordersToolbarFilterVariants,
    ordersToolbarRootVariants,
    ordersToolbarSearchVariants,
    ordersToolbarSummaryVariants,
    ordersToolbarVariants,
} from "./orders-toolbar.style";


const toolbarMessages = messages.orders.list.toolbar;
const filterMessages = messages.orders.list.filters;


/**
 * Pestañas de estado y buscador. No guarda estado, lo recibe del hook
 * de órdenes a través de la pantalla.
 */
interface OrdersToolbarProps {
    query: string;
    onQueryChange: (value: string) => void;

    view: OrderView;
    onViewChange: (view: OrderView) => void;

    /** Órdenes que cumplen los filtros y la búsqueda, sumando todas las páginas. */
    totalCount: number;

    onClearFilters: () => void;

    className?: string;
}


export default function OrdersToolbar({
    query,
    onQueryChange,
    view,
    onViewChange,
    totalCount,
    onClearFilters,
    className,
}: OrdersToolbarProps) {
    const isSearching = query.trim().length > 0;

    return (
        <div className={cn(ordersToolbarRootVariants(), className)}>
            <div className={ordersToolbarVariants()}>
                <TextField
                    type="search"
                    size="md"
                    value={query}
                    onChange={onQueryChange}
                    clearable
                    leftIcon={<ICON_TOKENS.SEARCH aria-hidden="true" />}
                    placeholder={toolbarMessages.searchPlaceholder}
                    aria-label={toolbarMessages.searchLabel}
                    className={ordersToolbarSearchVariants()}
                />

                {/* Si el selector queda vacío se vuelve a Todas. */}
                <FilterSelect
                    size="md"
                    value={view}
                    onChange={(value) => onViewChange(toOrderView(value))}
                    options={ORDER_VIEW_OPTIONS}
                    placeholder={filterMessages.views.all}
                    aria-label={filterMessages.viewsLabel}
                    className={ordersToolbarFilterVariants()}
                />
            </div>

            {/* El lector de pantalla lee el resumen sin sacar a la persona del
                buscador, así sabe cuántas órdenes quedan mientras escribe. */}
            {isSearching && (
                <p aria-live="polite" className={ordersToolbarSummaryVariants()}>
                    <span className="tabular-nums">{formatOrderCount(totalCount)}</span>

                    <LinkButton
                        size="sm"
                        label={messages.common.actions.clearFilters}
                        onClick={onClearFilters}
                    />
                </p>
            )}
        </div>
    );
}
