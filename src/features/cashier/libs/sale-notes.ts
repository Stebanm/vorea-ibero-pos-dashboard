/**
 * Notas de una venta
 *
 * Los límites son los que acepta el backend al crear la orden: la orden admite
 * más texto que cada producto, porque en un producto se anota algo corto como
 * "sin cebolla" y en la orden cabe una indicación entera. Si se suben allá,
 * se suben aquí.
 */
export const ORDER_NOTES_MAX_LENGTH = 250;
export const LINE_NOTES_MAX_LENGTH = 120;


/**
 * Lo que se guarda de una nota. Una nota vacía o solo con espacios es que no
 * hay nota, igual que la trata el backend.
 */
export function cleanNotes(raw: string | undefined): string | undefined {
    const value = raw?.trim();
    return value ? value : undefined;
}
