import type { LucideIcon } from "lucide-react";

import { formatWeekdayDateTime } from "@/lib/format";
import { formatMessage, formatPlural, messages } from "@/messages";
import { ICON_TOKENS } from "@/tokens";

import type { OrderFulfillmentStatus, OrderItem, OrderPayment, OrderPaymentMethod } from "../interfaces";


const orderMessages = messages.orders;
const detailMessages = orderMessages.detail;


/* ── Pago ───────────────────────────────────────────────────────────────── */

/**
 * Icono de cada medio de pago. Débito y crédito comparten la tarjeta: el
 * nombre ya dice cuál fue, y dos tarjetas distintas obligarían a aprender una
 * diferencia que no se ve.
 */
export const PAYMENT_METHOD_ICON: Record<OrderPaymentMethod, LucideIcon> = {
    CASH: ICON_TOKENS.PAY_CASH,
    DEBIT_CARD: ICON_TOKENS.PAY_CARD,
    CREDIT_CARD: ICON_TOKENS.PAY_CARD,
    TRANSFER: ICON_TOKENS.PAY_TRANSFER,
};


export const formatPaymentMethod = (method: OrderPaymentMethod): string =>
    orderMessages.paymentMethods[method];


/** Bajada del título del pago: cuándo se cobró. Mientras llega el detalle no hay fecha. */
export const formatPaymentHint = (payment: OrderPayment | null): string =>
    payment ? formatMessage(detailMessages.payment.paidAt, { date: formatWeekdayDateTime(payment.paidAt) }) : "";


/* ── Despacho ───────────────────────────────────────────────────────────── */

/** Bajada del título de la orden: qué significa su estado para quien atiende. */
export const formatOrderStatusHint = (status: OrderFulfillmentStatus): string =>
    detailMessages.order.statusHints[status];


/* ── Productos ──────────────────────────────────────────────────────────── */

/** Unidades que hay que entregar, sumando las cantidades de todas las líneas. */
export const countOrderUnits = (items: OrderItem[]): number =>
    items.reduce((count, item) => count + item.quantity, 0);


export const formatOrderUnits = (count: number): string =>
    formatPlural(detailMessages.items.units, count);


export const formatOrderTitle = (number: string): string =>
    formatMessage(detailMessages.title, { number });

