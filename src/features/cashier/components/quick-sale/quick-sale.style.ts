import { cva } from "class-variance-authority";

import {
    CONTROL_SIZE,
    DURATION_CLASS,
    ELEVATION,
    FOCUS_RING,
    RADIUS_SEMANTIC,
    SPACING_CLASS,
    SURFACE_SIZE,
    TYPOGRAPHY,
    Z_INDEX_CLASS,
} from "@/tokens";


/**
 * Estilos del panel de venta rápida
 *
 * Dos zonas y ninguna raya entre ellas: arriba lo que se lleva, con scroll
 * propio; abajo, cuánto es y el botón que lo cierra, separado por aire. A
 * nombre de quién va y cómo se paga se anotan después, en el cobro. La zona de cobro nunca se va de la vista.
 *
 * El panel entero es blanco y de una pieza: con un gris en la zona de cobro,
 * sin borde, ese gris se fundía con el fondo de la página y el panel parecía
 * cortado por la mitad.
 *
 * No hay cajas de 1px, ni por dentro ni por fuera: el panel se separa de la
 * página por ser blanco sobre el gris del fondo, cada producto es un bloque de
 * tono y los selectores son campos de tono, no contornos.
 *
 * En escritorio el panel es una columna de la página; en pantallas pequeñas,
 * una hoja que entra desde la derecha. El contenido es el mismo.
 */


/* ── Contenedores ─────────────────────────────────────────────────────────── */

/**
 * Columna de escritorio. Ocupa el alto de la fila y recorta al radio. Sin
 * borde: el blanco sobre el `neutral-50` de la página ya la recorta.
 */
export const quickSalePanelVariants = cva([
    "flex min-h-0 flex-col overflow-hidden bg-white",
    RADIUS_SEMANTIC.surface,
]);


/** Velo de la hoja móvil. Misma capa que un modal: tapa también el navbar. */
export const quickSaleSheetBackdropVariants = cva([
    "fixed inset-0",
    Z_INDEX_CLASS.modal,
    "bg-neutral-900/40",
    DURATION_CLASS.normal,
    "data-open:animate-in data-open:fade-in-0",
    "data-closed:animate-out data-closed:fade-out-0",
    "motion-reduce:animate-none",
]);


/**
 * Hoja móvil.
 *
 * Entra desde el borde en 300ms (`DURATION.slow`, el de los drawers) y sale en
 * 200: abrir es una decisión, cerrar es quitarla de en medio y tiene que ser
 * más rápido.
 */
export const quickSaleSheetVariants = cva([
    "fixed inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white outline-none",
    Z_INDEX_CLASS.modal,
    ELEVATION.xl.class,
    "data-open:animate-in data-open:slide-in-from-right data-open:duration-300 data-open:ease-out",
    "data-closed:animate-out data-closed:slide-out-to-right data-closed:duration-200 data-closed:ease-out",
    "motion-reduce:animate-none",
]);


/* ── Cabecera ─────────────────────────────────────────────────────────────── */

/**
 * Título, número de venta y basurero. El basurero es la única salida del panel
 * en escritorio: descartar y cerrar son el mismo gesto, porque un panel
 * cerrado con productos dentro es una venta olvidada.
 */
export const quickSaleHeaderVariants = cva([
    "flex shrink-0 items-center justify-between",
    SPACING_CLASS.paddingX.lg,
    "pt-4",
    SPACING_CLASS.gap.md,
]);

export const quickSaleTitleVariants = cva(["text-neutral-800", TYPOGRAPHY.h5]);


/* ── Productos ────────────────────────────────────────────────────────────── */

export const quickSaleLinesVariants = cva([
    "flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain scrollbar-subtle",
]);


/**
 * "Productos" con su conteo. Se pega arriba mientras las líneas se desplazan,
 * con fondo blanco para que no se lean las filas por debajo.
 */
export const quickSaleSectionHeadVariants = cva([
    "sticky top-0 flex items-baseline justify-between bg-white",
    Z_INDEX_CLASS.sticky,
    SPACING_CLASS.paddingX.lg,
    "pt-6 pb-2",
    SPACING_CLASS.gap.md,
]);

export const quickSaleSectionTitleVariants = cva(["text-neutral-800", TYPOGRAPHY.subtitleMd]);

export const quickSaleSectionCountVariants = cva(["tabular-nums text-neutral-600", TYPOGRAPHY.bodySm]);


/**
 * Lista. Cada producto es un bloque propio y entre bloque y bloque quedan 8px
 * de blanco: la separación la hace el aire, no una raya.
 */
export const quickSaleListVariants = cva([
    "flex flex-col pb-4",
    SPACING_CLASS.paddingX.lg,
    SPACING_CLASS.gap.sm,
]);


/** Vacío: centrado en el hueco de las líneas, sin icono que compita. */
export const quickSaleEmptyVariants = cva([
    "flex flex-1 flex-col items-center justify-center text-center",
    SPACING_CLASS.gap.xs,
    SPACING_CLASS.padding.xl,
]);

export const quickSaleEmptyTitleVariants = cva(["text-neutral-800", TYPOGRAPHY.subtitleMd]);

export const quickSaleEmptyMessageVariants = cva(["max-w-60 text-neutral-600", TYPOGRAPHY.bodySm]);


/**
 * Un renglón: nombre y precio unitario a la izquierda, cantidad en medio y el
 * total de la línea a la derecha, en una columna fija para que los importes
 * queden alineados como en un recibo. `min-w-18` (72px) es el ancho de
 * "$ 120.000".
 */
export const quickSaleLineVariants = cva([
    "grid grid-cols-[minmax(0,1fr)_auto_auto] items-center bg-neutral-50",
    SPACING_CLASS.gap.md,
    SURFACE_SIZE.md.paddingClass,
    SURFACE_SIZE.md.radiusClass,
]);

export const quickSaleLineTextVariants = cva(["flex min-w-0 flex-col"]);

export const quickSaleLineNameVariants = cva(["line-clamp-2 text-neutral-800", TYPOGRAPHY.subtitleSm]);

export const quickSaleLineUnitVariants = cva(["tabular-nums text-neutral-600", TYPOGRAPHY.bodyXs]);

export const quickSaleLineTotalVariants = cva([
    "min-w-18 text-right tabular-nums text-neutral-800",
    TYPOGRAPHY.subtitleSm,
]);


/** La nota ocupa un renglón entero debajo del producto. */
export const quickSaleLineNoteFieldWrapperVariants = cva(["col-span-full"]);

/**
 * El campo de la nota es blanco y sin contorno dentro del bloque gris, como
 * el selector de cantidad. El borde solo aparece al enfocarlo.
 */
export const quickSaleLineNoteFieldVariants = cva([
    "border-transparent hover:border-transparent",
]);


/**
 * Selector de cantidad: un campo blanco dentro del bloque gris del producto,
 * con los dos botones dentro. Blanco y no un gris más oscuro para que se lea
 * como el control que se toca, no como otra capa del fondo.
 */
export const quickSaleStepperVariants = cva([
    "inline-flex items-center bg-white",
    CONTROL_SIZE.sm.radiusClass,
]);

export const quickSaleStepperValueVariants = cva([
    "min-w-6 text-center tabular-nums text-neutral-800",
    TYPOGRAPHY.labelMd,
]);


/* ── Cobro ────────────────────────────────────────────────────────────────── */

/**
 * Zona de cobro: el total y el botón que abre el cobro. Los 24px de arriba la
 * separan de la lista.
 */
export const quickSaleCheckoutVariants = cva([
    "flex shrink-0 flex-col bg-white",
    SPACING_CLASS.paddingX.lg,
    "pt-6 pb-4",
    SPACING_CLASS.gap.lg,
]);


export const quickSaleTotalRowVariants = cva(["flex items-baseline justify-between", SPACING_CLASS.gap.md]);

export const quickSaleTotalLabelVariants = cva(["text-neutral-600", TYPOGRAPHY.bodyMd]);

/** El total: la cifra más grande del panel, la que se le dice al cliente. */
export const quickSaleTotalValueVariants = cva(["tabular-nums text-neutral-800", TYPOGRAPHY.h3]);


/* ── Barra resumen (pantallas pequeñas) ───────────────────────────────────── */

/**
 * Barra flotante con la venta en curso cuando el panel está cerrado.
 *
 * Aparece subiendo 16px con un fundido (`@starting-style`): es el aviso de que
 * hay algo que cobrar y llega una vez por venta.
 */
export const quickSaleSummaryBarVariants = cva([
    "fixed inset-x-4 bottom-4 flex items-center justify-between lg:hidden",
    Z_INDEX_CLASS.sticky,
    CONTROL_SIZE["2xl"].heightClass,
    SPACING_CLASS.paddingX.lg,
    SPACING_CLASS.gap.md,
    RADIUS_SEMANTIC.surface,
    "cursor-pointer bg-primary-main text-white",
    ELEVATION.lg.class,
    TYPOGRAPHY.labelMd,
    "transition-[opacity,translate,scale,background-color] duration-200 ease-out motion-reduce:transition-none",
    "starting:translate-y-4 starting:opacity-0",
    "hover:bg-primary-dark active:scale-[0.98]",
    FOCUS_RING.offset,
]);

export const quickSaleSummaryBarAmountVariants = cva(["tabular-nums"]);

export const quickSaleSummaryBarActionVariants = cva(["inline-flex items-center", SPACING_CLASS.gap.xs]);
