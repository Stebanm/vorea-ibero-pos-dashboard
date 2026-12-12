import { cva } from "class-variance-authority";

import {
    CONTROL_SIZE,
    RADIUS_SEMANTIC,
    SPACING_CLASS,
    TYPOGRAPHY,
} from "@/tokens";


/**
 * Estilos de CashierCatalog y su estado vacío
 *
 * El buscador y las categorías se quedan fijos arriba y solo la rejilla se
 * desplaza: con veinte productos o con doscientos, la búsqueda está siempre a
 * un toque.
 */


/** Columna del catálogo. `min-h-0` deja que la rejilla encoja y haga scroll. */
export const cashierCatalogVariants = cva([
    "flex min-h-0 min-w-0 flex-col",
    SPACING_CLASS.gap.lg,
]);


/**
 * Buscador.
 *
 * El mismo tope de 20rem desde `sm` que el listado de productos: a todo el
 * ancho del catálogo el texto escrito queda perdido a la izquierda y el campo
 * compite con la rejilla.
 */
export const cashierCatalogSearchVariants = cva(["w-full sm:max-w-xs"]);


/**
 * Zona con scroll.
 *
 * El `p-1 -m-1` le da aire al anillo de foco y al hundimiento de las tarjetas
 * del borde: sin él, el `overflow` los recortaría.
 *
 * `withSummaryBar` deja sitio a la barra flotante de la venta en pantallas
 * pequeñas, para que no tape la última fila.
 */
export const cashierCatalogScrollerVariants = cva(
    ["-m-1 min-h-0 flex-1 p-1", "lg:overflow-y-auto lg:overscroll-contain scrollbar-subtle"],
    {
        variants: {
            withSummaryBar: {
                true: "pb-20 lg:pb-1",
                false: "",
            },
        },
        defaultVariants: { withSummaryBar: false },
    }
);


/**
 * Rejilla.
 *
 * Columnas de 12rem, más densas que las 15rem del listado de productos: aquí
 * se escanea y se toca, no se administra, y caben más platos por pantalla. Con
 * 10rem la mayoría de los nombres partía en dos líneas; con 12rem un nombre
 * corriente cabe en una y la rejilla sigue enseñando varias columnas.
 */
export const cashierCatalogGridVariants = cva([
    "grid grid-cols-[repeat(auto-fill,minmax(min(12rem,100%),1fr))]",
    SPACING_CLASS.gap.md,
]);


/** Celda: estira la tarjeta al alto de la fila para alinear los precios. */
export const cashierCatalogItemVariants = cva(["flex min-w-0"]);


/* ── Estado vacío ─────────────────────────────────────────────────────────── */

export const cashierCatalogEmptyVariants = cva([
    "flex flex-col items-center justify-center text-center",
    SPACING_CLASS.gap.lg,
    SPACING_CLASS.paddingX.xl,
    SPACING_CLASS.paddingY["2xl"],
]);


/** Círculo del icono: el diámetro de un control `2xl`, decorativo. */
export const cashierCatalogEmptyIconVariants = cva([
    "flex items-center justify-center bg-neutral-100 text-neutral-500",
    CONTROL_SIZE["2xl"].squareClass,
    RADIUS_SEMANTIC.pill,
]);


export const cashierCatalogEmptyTextVariants = cva([
    "flex max-w-sm flex-col",
    SPACING_CLASS.gap.xs,
]);

export const cashierCatalogEmptyTitleVariants = cva([
    "text-neutral-800",
    TYPOGRAPHY.subtitleLg,
]);

export const cashierCatalogEmptyMessageVariants = cva([
    "text-neutral-600",
    TYPOGRAPHY.bodyMd,
]);
