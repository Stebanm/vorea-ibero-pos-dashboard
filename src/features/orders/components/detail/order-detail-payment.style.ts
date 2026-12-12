import { cva } from "class-variance-authority";

import { FONT_WEIGHT_CLASS, SPACING_CLASS, TYPOGRAPHY } from "@/tokens";


/**
 * Estilos del pago de la orden. Pares de etiqueta y valor como en un recibo:
 * la etiqueta a la izquierda y el valor a la derecha, para que los montos
 * queden en columna. El total no va entre las filas sino en el pie de la
 * sección, que es donde termina un recibo.
 */


export const orderDetailPaymentListVariants = cva([
    "flex flex-col",
    SPACING_CLASS.gap.md,
    TYPOGRAPHY.bodyMd,
]);


export const orderDetailPaymentRowVariants = cva([
    "flex items-baseline justify-between",
    SPACING_CLASS.gap.md,
]);


/**
 * Etiqueta. No se encoge ni se parte: así el valor se queda con el resto del
 * ancho. Si algo tiene que partirse, que sea el valor, como una referencia
 * larga.
 */
export const orderDetailPaymentLabelVariants = cva(["shrink-0 whitespace-nowrap text-neutral-600"]);


export const orderDetailPaymentValueVariants = cva([
    "inline-flex min-w-0 items-center justify-end text-right tabular-nums text-neutral-800",
    SPACING_CLASS.gap.sm,
    FONT_WEIGHT_CLASS.medium,
]);


export const orderDetailPaymentIconVariants = cva(["shrink-0 text-neutral-500"]);


/* ── Total ───────────────────────────────────────────────────────────────── */

/**
 * El total, en el pie de la sección del pago. Es la cifra que se cobra, así
 * que sube dos escalones frente a las filas y se alinea por la línea base con
 * su etiqueta.
 */
export const orderDetailTotalVariants = cva([
    "flex items-baseline justify-between",
    SPACING_CLASS.gap.md,
]);


export const orderDetailTotalLabelVariants = cva([
    "text-neutral-700",
    TYPOGRAPHY.subtitleMd,
]);


export const orderDetailTotalValueVariants = cva([
    "tabular-nums text-neutral-900",
    TYPOGRAPHY.h5,
]);
