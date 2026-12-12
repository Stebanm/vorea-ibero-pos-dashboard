import { formatMessage, messages } from "@/messages";

import type { OrderFilters, OrderFulfillmentStatus } from "../interfaces";


const listMessages = messages.orders.list;
const filterMessages = listMessages.filters;


/**
 * Filtro por estado del listado. Cada vista pide al backend un estado de
 * despacho; "Todas" no filtra.
 */
export type OrderView = "all" | "pending" | "ready" | "delivered" | "cancelled";


const VIEW_STATUS: Record<Exclude<OrderView, "all">, OrderFulfillmentStatus> = {
    pending: "PENDING",
    ready: "READY",
    delivered: "DELIVERED",
    cancelled: "CANCELLED",
};


export const DEFAULT_ORDER_VIEW: OrderView = "all";


export const ORDER_VIEW_OPTIONS: { value: OrderView; label: string }[] =
    (["all", "pending", "ready", "delivered", "cancelled"] as const).map((value) => ({
        value,
        label: filterMessages.views[value],
    }));


/** Las pestañas entregan texto suelto: esto lo devuelve a una vista válida. */
export const toOrderView = (value: string): OrderView =>
    ORDER_VIEW_OPTIONS.find((option) => option.value === value)?.value ?? DEFAULT_ORDER_VIEW;


/**
 * Convierte la sucursal, la vista y el buscador en lo que se envía al backend.
 * Un filtro sin elegir no se envía, porque el backend tomaría un valor vacío
 * como filtro.
 */
export function toOrderFilters(
    branchId: string | null,
    view: OrderView,
    searchText: string
): OrderFilters {
    const search = searchText.trim();

    return {
        ...(branchId ? { branchId } : {}),
        ...(view !== "all" ? { fulfillmentStatus: VIEW_STATUS[view] } : {}),
        ...(search ? { search } : {}),
    };
}


/**
 * Texto que cambia cada vez que cambian los filtros. La paginación lo compara
 * para saber cuándo volver a la primera página.
 */
export const getOrderFiltersKey = (
    branchId: string | null,
    view: OrderView,
    searchText: string
): string => `${branchId ?? ""}|${view}|${searchText.trim()}`;


/* ── Listado vacío ──────────────────────────────────────────────────────── */

/**
 * Por qué el listado no tiene tarjetas: falló, la búsqueda no encontró nada o
 * la vista elegida está vacía. `kind` decide el icono y las acciones.
 */
export interface OrdersEmptyState {
    kind: "error" | "search" | OrderView;
    title: string;
    message: string;
}


export function getOrdersEmptyState({
    isError,
    query,
    view,
}: {
    isError: boolean;
    query: string;
    view: OrderView;
}): OrdersEmptyState {
    const copy = listMessages.empty;

    if (isError) return { kind: "error", ...copy.error };

    const term = query.trim();

    if (term.length > 0) {
        return {
            kind: "search",
            title: formatMessage(copy.search.title, { query: term }),
            message: copy.search.message,
        };
    }

    return { kind: view, ...copy.views[view] };
}
