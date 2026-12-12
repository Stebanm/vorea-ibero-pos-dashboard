import { formatPlural, messages } from "@/messages";

import type { OrderFulfillmentStatus } from "../interfaces";


/**
 * Las que todavía esperan: pendientes y listas. Son las únicas que muestran
 * cuánto llevan, porque en una entregada o cancelada el tiempo ya no corre y
 * un "hace 3 horas" solo diría que alguien la olvidó. Una por pagar tampoco:
 * cocina no la empieza hasta que se cobra, así que nadie la está esperando.
 *
 * Vive en órdenes y no en la caja porque la usan las dos pantallas.
 */
export const isWaitingOrder = (status: OrderFulfillmentStatus): boolean =>
    status === "PENDING" || status === "READY";


const WAITING = messages.orders.waiting;

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;


/**
 * Cuánto lleva esperando una orden, en la unidad más grande que quepa:
 * "¡Justo ahora!", "Hace 5 minutos", "Hace 1 hora", "Hace 2 días".
 *
 * Se redondea hacia abajo, como un reloj: a los 59 minutos todavía no es
 * "hace 1 hora". Un tiempo negativo, que llega si el reloj del equipo va
 * atrasado respecto al del servidor, cuenta como "justo ahora".
 */
export function formatOrderWaiting(elapsedMs: number): string {
    if (elapsedMs < MINUTE_MS) return WAITING.justNow;
    if (elapsedMs < HOUR_MS) return formatPlural(WAITING.minutes, Math.floor(elapsedMs / MINUTE_MS));
    if (elapsedMs < DAY_MS) return formatPlural(WAITING.hours, Math.floor(elapsedMs / HOUR_MS));

    return formatPlural(WAITING.days, Math.floor(elapsedMs / DAY_MS));
}
