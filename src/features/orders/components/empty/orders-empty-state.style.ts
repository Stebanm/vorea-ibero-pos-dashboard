import { cva } from "class-variance-authority";

import { CONTROL_SIZE, RADIUS_SEMANTIC, SPACING_CLASS, TYPOGRAPHY } from "@/tokens";


/**
 * Estilos del listado de órdenes sin tarjetas. Sigue al estado vacío de
 * productos: icono, título y explicación directo sobre el fondo de la página.
 */


/** Ocupa el hueco de la rejilla, sin caja propia. */
export const ordersEmptyVariants = cva([
    "flex flex-col items-center justify-center text-center",
    SPACING_CLASS.gap.md,
    SPACING_CLASS.paddingX.xl,
    SPACING_CLASS.paddingY["2xl"],
]);


/** Círculo del icono. Verde cuando estar vacío es buena noticia y rojo cuando algo falló. */
export const ordersEmptyIconVariants = cva(
    ["flex items-center justify-center", CONTROL_SIZE["2xl"].squareClass, RADIUS_SEMANTIC.pill],
    {
        variants: {
            tone: {
                neutral: "bg-neutral-200 text-neutral-600",
                success: "bg-success-lighter text-success-darker",
                error: "bg-error-lighter text-error-dark",
            },
        },
        defaultVariants: { tone: "neutral" },
    }
);


export const ordersEmptyTextVariants = cva(["flex max-w-sm flex-col", SPACING_CLASS.gap.xs]);


export const ordersEmptyTitleVariants = cva([
    "text-balance break-words text-neutral-800",
    TYPOGRAPHY.subtitleLg,
]);


export const ordersEmptyMessageVariants = cva(["text-pretty text-neutral-600", TYPOGRAPHY.bodyMd]);


export const ordersEmptyExamplesVariants = cva([
    "flex flex-wrap items-center justify-center",
    SPACING_CLASS.gap.sm,
]);


/** Ejemplo de lo que se puede buscar. No se pulsa, así que no parece botón. */
export const ordersEmptyExampleVariants = cva([
    "bg-neutral-200 text-neutral-700 tabular-nums",
    RADIUS_SEMANTIC.pill,
    SPACING_CLASS.paddingX.md,
    SPACING_CLASS.paddingY.xs,
    TYPOGRAPHY.bodySm,
]);


export const ordersEmptyActionsVariants = cva([
    "flex flex-wrap items-center justify-center pt-2",
    SPACING_CLASS.gap.sm,
]);
