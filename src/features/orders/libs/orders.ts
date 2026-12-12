import type { BadgeTone } from "@/interfaces";
import { formatMessage, formatPlural, messages } from "@/messages";

import type { OrderFulfillmentStatus } from "../interfaces";


const orderMessages = messages.orders;


/**
 * Lo que se muestra en la tarjeta cuando falta el cliente o el localizador.
 * Una raya y no una frase, para que el hueco no pese más que los datos que sí
 * hay; un valor en blanco parecería un error de carga.
 */
export const EMPTY_ORDER_VALUE = "-";


/* ── Estado de despacho ─────────────────────────────────────────────────── */

/**
 * Color de la insignia de cada estado.
 *
 * "Lista" lleva el color de marca y no el verde
 * porque es la que pide algo a la caja: entregarla ya. El verde queda para
 * "Entregada", que es el final feliz, y la cancelada va en gris porque ya no
 * pide nada.
 */
export const ORDER_STATUS_TONE: Record<OrderFulfillmentStatus, BadgeTone> = {
    PENDING: "warning",
    READY: "primary",
    DELIVERED: "success",
    CANCELLED: "neutral",
};


/**
 * Si la orden se puede entregar: pendiente o lista. Es la regla del backend
 * mientras no haya cocina, que deja a la caja entregar directo desde
 * pendiente.
 *
 * Hoy coincide con `isWaitingOrder`, pero responde otra pregunta: si cambia la
 * regla de entrega, el tiempo de espera no tiene por qué cambiar con ella.
 */
export const isDeliverableOrder = (status: OrderFulfillmentStatus): boolean =>
    status === "PENDING" || status === "READY";


/**
 * El backend no deja hacer ese paso: la orden ya no está en el estado que
 * mostraba la pantalla, porque otra persona la cambió entre tanto.
 */
export const ORDER_STATUS_CONFLICT = "1524";


/** Nombre del estado, igual en las tarjetas y en el detalle. */
export const formatOrderStatus = (status: OrderFulfillmentStatus): string =>
    orderMessages.statuses[status];


/**
 * Número de la orden con cuatro cifras, `#0012`. Con el mismo ancho en todas
 * las tarjetas la rejilla se lee de un vistazo y el relleno desaparece solo
 * cuando el negocio pasa de diez mil órdenes.
 */
export const formatOrderNumber = (number: number): string =>
    formatMessage(orderMessages.number, { number: String(number).padStart(4, "0") });


/** Devuelve el total con su palabra, por ejemplo 1 orden o 40 órdenes. */
export const formatOrderCount = (count: number): string =>
    formatPlural(orderMessages.count, count);
