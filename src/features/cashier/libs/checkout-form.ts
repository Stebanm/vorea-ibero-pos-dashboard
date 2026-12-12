import type { RegisterOptions } from "react-hook-form";

import { messages } from "@/messages";

import type { CheckoutFormValues } from "../interfaces";
import { getCashDifference } from "./cash-amounts";

/**
 * Reglas y valores del formulario de cobro. Aquí no hay estilos ni
 * componentes: el modal decide cómo se muestran.
 *
 * Los límites son los que acepta el backend en `orders/checkout`. Si se suben
 * allá, se suben aquí.
 */


const COPY = messages.cashier.payment;


/** Cabe un nombre y un apellido largos sin que el campo crezca sin límite. */
export const CUSTOMER_NAME_MAX_LENGTH = 60;


/** Los localizadores van del 1 al 99: dos cifras. */
export const BUZZER_RANGE = { min: 1, max: 99 } as const;
export const BUZZER_MAX_LENGTH = String(BUZZER_RANGE.max).length;


/**
 * El formulario de una venta nueva. Efectivo va elegido porque es el pago más
 * común en el mostrador.
 */
export const EMPTY_CHECKOUT_FORM_VALUES: CheckoutFormValues = {
    customerName: "",
    buzzer: null,
    notes: "",
    method: "cash",
    received: null,
};


type FieldRules<K extends keyof CheckoutFormValues> = RegisterOptions<CheckoutFormValues, K>;


/**
 * Las validaciones devuelven el motivo en vez de un sí o un no porque el
 * mismo texto sirve para el error del campo y para explicar por qué el botón
 * de cobrar sigue apagado.
 */
export function validateBuzzer(value: number | null): true | string {
    if (value === null) return COPY.blocked.buzzer;
    if (value < BUZZER_RANGE.min || value > BUZZER_RANGE.max) return COPY.buzzerRange;

    return true;
}


/** En efectivo no se puede cobrar de menos, que es el error caro de una caja. */
export function validateReceived(value: number | null, total: number): true | string {
    if (value === null) return COPY.blocked.received;
    if (getCashDifference(value, total) < 0) return COPY.blocked.short;

    return true;
}


export const buzzerRules: FieldRules<"buzzer"> = {
    validate: validateBuzzer,
};


/**
 * Lo recibido depende del total de la venta, así que su regla se arma con él.
 * Solo se valida en efectivo: con otro método el campo no está montado y
 * react-hook-form lo deja fuera.
 */
export const receivedRules = (total: number): FieldRules<"received"> => ({
    validate: (value) => validateReceived(value, total),
});


/** Lo que falta para poder cobrar, o `null`. Solo el efectivo pide algo. */
export function getPaymentBlockReason(
    { method, received }: Pick<CheckoutFormValues, "method" | "received">,
    total: number
): string | null {
    if (method !== "cash") return null;

    const receivedResult = validateReceived(received, total);

    return receivedResult === true ? null : receivedResult;
}


/**
 * Lo primero que falta para poder enviar la venta, en el orden en que se llena
 * el formulario, o `null` si no falta nada. Una sola razón a la vez: una lista
 * de pendientes junto al botón asusta más de lo que ayuda.
 */
export function getCheckoutBlockReason(
    { buzzer, method, received }: Pick<CheckoutFormValues, "buzzer" | "method" | "received">,
    total: number
): string | null {
    const buzzerResult = validateBuzzer(buzzer);
    if (buzzerResult !== true) return buzzerResult;

    return getPaymentBlockReason({ method, received }, total);
}


/**
 * Rechazos del backend que se pueden pegar a un campo. El aviso general sale
 * igual, pero marcar el campo dice qué hay que cambiar sin leer el aviso.
 *
 * · 1523 — el localizador ya lo tiene otra orden activa de la sucursal.
 * · 1555 — el efectivo recibido no cubre el total, por ejemplo si el precio
 *   de un producto cambió mientras se vendía.
 */
export const CHECKOUT_FIELD_ERRORS: Record<string, { field: "buzzer" | "received"; message: string }> = {
    "1523": { field: "buzzer", message: COPY.blocked.buzzerInUse },
    "1555": { field: "received", message: COPY.blocked.short },
};
