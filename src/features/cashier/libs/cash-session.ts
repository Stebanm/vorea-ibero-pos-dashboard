/**
 * Rechazos del backend sobre el turno de caja
 *
 * El aviso sale solo con el mensaje del sobre; estos códigos sirven para
 * decidir qué más hace la pantalla, como volver a preguntar por la caja o
 * marcar un campo.
 */


/**
 * Al abrir caja, la sucursal ya tiene una abierta, de quien sea: solo puede
 * haber una caja abierta por sucursal.
 */
export const BRANCH_CASH_SESSION_ALREADY_OPEN = "1500";

/** Al abrir caja, el usuario pidió una sucursal que no es la suya. */
export const CASH_SESSION_BRANCH_FORBIDDEN = "1509";

/** Al abrir caja, el usuario no tiene sucursal, como pasa con dueños y administradores. */
export const CASH_SESSION_USER_WITHOUT_BRANCH = "1510";

/** La caja pedida no existe. */
export const CASH_SESSION_NOT_FOUND = "1501";

/** La caja ya estaba cerrada, por ejemplo desde otra pestaña. */
export const CASH_SESSION_ALREADY_CLOSED = "1502";

/** La nota del cierre no es válida, por ejemplo por larga. */
export const CASH_SESSION_INVALID_NOTES = "1503";

/**
 * El esperado que se envió al cerrar ya no es el del backend: entró una venta
 * mientras se contaba. Hay que volver a pedir el cuadre y recontar.
 */
export const CASH_SESSION_EXPECTED_MISMATCH = "1504";

/** Al cobrar, quien cobra no tiene caja abierta. */
export const CHECKOUT_WITHOUT_CASH_SESSION = "1506";

/** Al cobrar, la sucursal enviada no es la de la caja de quien cobra. */
export const CHECKOUT_BRANCH_MISMATCH = "1507";

/** La caja es de otra persona: solo quien la abrió la consulta o la cierra. */
export const CASH_SESSION_NOT_OWNED = "1508";

/** Al cerrar, quedan órdenes de la caja sin cobrar. */
export const CASH_SESSION_PENDING_ORDERS = "1530";


/**
 * Rechazos que dicen que la caja guardada en caché ya no es real, así que hay
 * que volver a preguntar por la caja del usuario.
 */
export const STALE_CASH_SESSION_CODES: readonly string[] = [
    CASH_SESSION_NOT_FOUND,
    CASH_SESSION_ALREADY_CLOSED,
    CHECKOUT_WITHOUT_CASH_SESSION,
    CHECKOUT_BRANCH_MISMATCH,
    CASH_SESSION_NOT_OWNED,
];


/**
 * Rechazos del cierre que solo dejan viejo el cuadre: la caja sigue abierta,
 * pero las cifras que vio quien cierra ya no son las del backend.
 */
export const STALE_SUMMARY_CODES: readonly string[] = [
    CASH_SESSION_EXPECTED_MISMATCH,
    CASH_SESSION_PENDING_ORDERS,
];


/** Lo que admite el backend en la nota del cierre. */
export const CLOSE_NOTES_MAX_LENGTH = 250;
