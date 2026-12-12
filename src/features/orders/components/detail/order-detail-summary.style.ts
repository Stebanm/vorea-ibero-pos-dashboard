import { cva } from "class-variance-authority";

import { FONT_WEIGHT_CLASS, SPACING_CLASS, TYPOGRAPHY } from "@/tokens";


/**
 * Estilos del resumen de la orden: de quién es y qué número lleva en la mano,
 * más la nota general si la hay. Es lo primero que se pregunta en el
 * mostrador.
 *
 * Los tres datos tienen la misma forma, rótulo arriba y valor debajo, así el
 * ojo aprende a leer uno y lee los demás igual.
 */


/** Datos y nota, separados como los demás bloques de la sección. */
export const orderDetailSummaryVariants = cva([
    "flex flex-col",
    SPACING_CLASS.gap.xl,
]);


/** Dos columnas: cliente y localizador uno al lado del otro, como en un ticket. */
export const orderDetailSummaryListVariants = cva([
    "grid grid-cols-2",
    SPACING_CLASS.gap.lg,
]);


/** Un dato: rótulo y valor pegados, porque son una sola cosa. */
export const orderDetailSummaryItemVariants = cva([
    "flex min-w-0 flex-col",
    SPACING_CLASS.gap.xs,
]);


/**
 * Rótulo en mayúsculas y negrita, como en las tarjetas del listado. Un escalón
 * de gris por debajo del valor para que se lea primero el nombre y no la
 * palabra "cliente".
 */
export const orderDetailSummaryLabelVariants = cva([
    "text-neutral-500",
    TYPOGRAPHY.overline,
]);


/** Valor. Un nombre largo se corta y se lee completo al pasar el cursor. */
export const orderDetailSummaryValueVariants = cva(
    ["truncate tabular-nums", TYPOGRAPHY.bodyMd, FONT_WEIGHT_CLASS.medium],
    {
        variants: {
            empty: {
                true: "text-neutral-400",
                false: "text-neutral-800",
            },
        },
        defaultVariants: { empty: false },
    }
);


/**
 * Texto de la nota general. Sin caja ni icono: el rótulo ya dice qué es, y
 * una caja la haría parecer un aviso cuando es una instrucción de quien pidió.
 * Se parte en varias líneas, porque una nota cortada pierde lo importante.
 */
export const orderDetailNoteTextVariants = cva([
    "whitespace-pre-line break-words text-neutral-700",
    TYPOGRAPHY.bodyMd,
]);
