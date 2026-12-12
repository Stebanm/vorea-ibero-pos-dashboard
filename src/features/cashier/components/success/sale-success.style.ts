import { cva } from "class-variance-authority";

import { modalPopupVariants } from "@/components/modals/modal.style";
import { CONTROL_SIZE, RADIUS_SEMANTIC, SPACING_CLASS, SPACING_SEMANTIC, TYPOGRAPHY } from "@/tokens";


/**
 * Estilos del modal de orden creada
 *
 * El modal toma la forma de la confirmación del sistema —eje central, medallón
 * arriba, pie en banda— porque cuenta un desenlace y no abre trabajo nuevo. Lo
 * único que se sale de ese molde es el resumen: tres filas como máximo, sin
 * fondo propio, para que el único color del panel sea el verde del check y,
 * en efectivo, la cifra del cambio.
 */


/** El panel del modal: el estrecho, como una confirmación. */
export const saleSuccessPopupVariants = cva([modalPopupVariants({ size: "sm" })]);


/**
 * Cuerpo: check, textos y resumen sobre el eje central.
 *
 * Arriba lleva 32px y no los 24 del resto del borde: el check es lo primero
 * que se mira y necesita aire encima para que no se lea pegado al canto.
 */
export const saleSuccessBodyVariants = cva([
    "flex min-h-0 flex-col items-center overflow-y-auto text-center",
    SPACING_SEMANTIC.card,
    "pt-8",
    SPACING_CLASS.gap.lg,
]);


/** Título y bajada forman un bloque, de ahí el `gap-1`. */
export const saleSuccessHeadingVariants = cva([
    "flex w-full min-w-0 flex-col",
    SPACING_CLASS.gap.xs,
]);

export const saleSuccessTitleVariants = cva(["text-neutral-800", TYPOGRAPHY.h5]);

/** `text-balance` evita que la última línea quede con una palabra sola. */
export const saleSuccessDescriptionVariants = cva([
    "text-balance text-neutral-600",
    TYPOGRAPHY.bodyMd,
]);


/* ── Check ──────────────────────────────────────────────────────────────── */

/**
 * Caja del check.
 *
 * Mismo lado que el medallón de la confirmación (`CONTROL_SIZE["2xl"]`, 56px)
 * para que los dos diálogos se reconozcan de la misma familia. El halo y el
 * medallón son hermanos apilados dentro de ella: el halo va primero en el DOM
 * y por eso se pinta debajo, sin pelear con `z-index`.
 */
export const saleSuccessCheckVariants = cva([
    "relative shrink-0",
    CONTROL_SIZE["2xl"].squareClass,
]);

export const saleSuccessMedallionVariants = cva([
    "absolute inset-0 flex items-center justify-center",
    RADIUS_SEMANTIC.pill,
    "bg-success-lighter text-success-dark",
]);

/** El aro que se expande una sola vez detrás del medallón. */
export const saleSuccessHaloVariants = cva([
    "pointer-events-none absolute inset-0",
    RADIUS_SEMANTIC.pill,
    "bg-success-light",
]);


/* ── Resumen ────────────────────────────────────────────────────────────── */

/**
 * Las cifras de la orden.
 *
 * Filas separadas por líneas finas y sin caja alrededor: el pie ya es la banda
 * gris del panel y otra superficie gris encima lo partiría en tres pisos.
 */
export const saleSuccessSummaryVariants = cva([
    "flex w-full flex-col text-left",
    "divide-y divide-neutral-200 border-y border-neutral-200",
]);

export const saleSuccessRowVariants = cva([
    "flex items-baseline justify-between",
    SPACING_CLASS.gap.lg,
    SPACING_CLASS.paddingY.md,
]);

export const saleSuccessLabelVariants = cva(["text-neutral-600", TYPOGRAPHY.bodyMd]);

/**
 * El valor de cada fila.
 *
 * El cambio es la cifra mayor porque es la que el cajero tiene que contar y
 * entregar en ese momento; el total ya se dijo al cobrar.
 */
export const saleSuccessValueVariants = cva(["min-w-0 tabular-nums text-right"], {
    variants: {
        emphasis: {
            plain: ["text-neutral-800", TYPOGRAPHY.labelLg],
            change: ["text-success-darker", TYPOGRAPHY.h4],
        },
    },
    defaultVariants: { emphasis: "plain" },
});


/* ── Pie ────────────────────────────────────────────────────────────────── */

/**
 * Mismo pie en banda de la confirmación, pero en dos columnas: las dos
 * impresiones a la par y "Nueva venta" debajo, a todo el ancho. Si queda un
 * botón solo en la última fila ocupa las dos columnas, y no un hueco al lado.
 */
export const saleSuccessFooterVariants = cva([
    "grid shrink-0 grid-cols-2",
    "border-t border-neutral-200 bg-neutral-100",
    SPACING_CLASS.paddingX.xl,
    SPACING_CLASS.paddingY.lg,
    SPACING_CLASS.gap.md,
    "[&>:last-child:nth-child(odd)]:col-span-2",
]);

export const saleSuccessActionVariants = cva(["min-w-0 truncate [&_svg]:shrink-0"], {
    variants: {
        role: {
            /** Sin color y con borde: sobre la banda gris, un botón sin él se lee como texto suelto. */
            print: "border border-neutral-300",
            close: "",
        },
    },
    defaultVariants: { role: "close" },
});
