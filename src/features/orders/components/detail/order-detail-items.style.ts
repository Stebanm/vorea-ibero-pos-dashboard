import { cva } from "class-variance-authority";

import { FONT_WEIGHT_CLASS, SPACING_CLASS, TYPOGRAPHY } from "@/tokens";


/**
 * Estilos de los artículos de la orden. Se leen como un ticket: cantidad,
 * producto y monto de la línea en columnas fijas.
 */


/** Bloque de artículos dentro de la sección de la orden. */
export const orderDetailItemsVariants = cva([
    "flex flex-col",
    SPACING_CLASS.gap.sm,
]);


/** Rótulo con el total de unidades a la derecha, alineados por la línea base. */
export const orderDetailItemsHeaderVariants = cva([
    "flex items-baseline justify-between",
    SPACING_CLASS.gap.md,
]);


/**
 * Rótulo en mayúsculas y negrita, el mismo de cliente, localizador y nota:
 * se lee como un bloque más de la sección y no como una sección nueva.
 */
export const orderDetailItemsTitleVariants = cva([
    "text-neutral-500",
    TYPOGRAPHY.overline,
]);


export const orderDetailItemsMetaVariants = cva([
    "tabular-nums text-neutral-500",
    TYPOGRAPHY.caption,
]);


/** Lista de líneas. Una raya suave entre ellas, como los renglones de un ticket. */
export const orderDetailItemsListVariants = cva([
    "flex flex-col divide-y divide-neutral-200",
]);


/**
 * Una línea: cantidad, producto y monto, alineados por arriba. Separación
 * corta porque la cantidad y el nombre se leen juntos; el monto no la
 * necesita, el nombre ya lo empuja a la derecha.
 */
export const orderDetailItemVariants = cva([
    "flex items-start py-3 last:pb-0",
    SPACING_CLASS.gap.sm,
]);


/**
 * Cantidad, con la misma letra y el mismo color del nombre: se lee de corrido
 * con él ("2× Porción de maduro") sin caja que la aparte. Con ancho mínimo y
 * cifras del mismo ancho, los nombres de todas las líneas empiezan en el
 * mismo sitio aunque una lleve 2 y otra 12.
 */
export const orderDetailItemQuantityVariants = cva([
    "min-w-6 shrink-0 tabular-nums text-neutral-800",
    TYPOGRAPHY.bodyMd,
    FONT_WEIGHT_CLASS.medium,
]);


/** Columna del producto: nombre arriba, precio unitario y nota debajo. */
export const orderDetailItemBodyVariants = cva([
    "flex min-w-0 flex-1 flex-col",
    SPACING_CLASS.gap.xs,
]);


export const orderDetailItemNameVariants = cva([
    "text-neutral-800",
    TYPOGRAPHY.bodyMd,
    FONT_WEIGHT_CLASS.medium,
]);


export const orderDetailItemUnitPriceVariants = cva([
    "tabular-nums text-neutral-500",
    TYPOGRAPHY.caption,
]);


/**
 * Nota de la línea ("sin chicharrón"). En el tono de aviso porque es lo que
 * no se puede pasar por alto al preparar el plato.
 */
export const orderDetailItemNoteVariants = cva([
    "flex items-start text-warning-dark",
    SPACING_CLASS.gap.xs,
    TYPOGRAPHY.caption,
]);


export const orderDetailItemNoteIconVariants = cva(["mt-0.5 shrink-0"]);


/**
 * Monto de la línea, a la derecha y con cifras del mismo ancho, como en una
 * factura. En negrita para que la columna de montos se lea de un vistazo
 * frente a los nombres.
 */
export const orderDetailItemTotalVariants = cva([
    "shrink-0 tabular-nums text-neutral-900",
    TYPOGRAPHY.bodyMd,
    FONT_WEIGHT_CLASS.semibold,
]);
