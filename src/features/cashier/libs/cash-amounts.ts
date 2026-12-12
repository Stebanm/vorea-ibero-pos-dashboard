/**
 * Cuentas de efectivo
 *
 * Lo que la caja calcula sobre billetes: los atajos de monto y el cambio. Son
 * funciones puras para que el modal de cobro y el de cierre no tengan
 * aritmética dentro.
 */


/**
 * Billetes con los que se suele pagar.
 *
 * Se redondea hacia arriba a cada uno porque es lo que pasa en el mostrador:
 * una cuenta de $ 45.000 se paga con uno de 50.000 o con dos de 20.000 y uno
 * de 10.000, casi nunca con monedas sueltas.
 */
const CASH_DENOMINATIONS = [10_000, 20_000, 50_000, 100_000] as const;

/** Atajos que caben en una fila del modal sin partirse en móvil. */
const MAX_SUGGESTIONS = 3;


/**
 * Montos probables que entrega el cliente, de menor a mayor.
 *
 * No incluye el monto exacto: ese tiene su propio atajo, con nombre, porque se
 * elige por motivo distinto ("pagó justo") y no por billete.
 */
export function suggestCashAmounts(total: number): number[] {
    if (total <= 0) return [];

    const amounts = new Set<number>();

    for (const bill of CASH_DENOMINATIONS) {
        const rounded = Math.ceil(total / bill) * bill;
        if (rounded > total) amounts.add(rounded);
    }

    return [...amounts].sort((a, b) => a - b).slice(0, MAX_SUGGESTIONS);
}


/**
 * Diferencia entre lo entregado y lo debido.
 *
 * Positiva es el cambio; negativa, lo que falta. Se devuelve con signo en vez
 * de recortarla a cero para que la pantalla pueda decir cuánto falta.
 */
export const getCashDifference = (received: number, total: number): number =>
    received - total;


/**
 * Bases de apertura frecuentes.
 *
 * Atajos para no teclear siempre lo mismo al empezar el turno; el campo sigue
 * aceptando cualquier monto.
 */
export const OPENING_AMOUNT_PRESETS = [100_000, 200_000, 300_000] as const;
