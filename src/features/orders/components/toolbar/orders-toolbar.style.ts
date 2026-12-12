import { cva } from "class-variance-authority";

import { SPACING_CLASS, TYPOGRAPHY } from "@/tokens";


/**
 * Estilos de la barra de órdenes. El buscador y el selector de estado van en una
 * misma fila; en móvil pasan a columna y cada uno ocupa todo el ancho.
 */


/** Contenedor de la barra y del resumen de filtros. */
export const ordersToolbarRootVariants = cva([
    "flex flex-col",
    SPACING_CLASS.gap.md,
]);


/** Fila de controles. Es columna en móvil y fila desde pantallas pequeñas. */
export const ordersToolbarVariants = cva([
    "flex flex-col",
    SPACING_CLASS.gap.md,
    "sm:flex-row sm:flex-wrap sm:items-center",
]);


/** Buscador. Tiene un ancho máximo porque más largo no ayuda a leer lo escrito. */
export const ordersToolbarSearchVariants = cva(["w-full sm:max-w-sm"]);


/** Selector de estado: ancho completo en móvil y el de su texto desde `sm`. */
export const ordersToolbarFilterVariants = cva(["w-full sm:w-auto sm:min-w-48"]);


/**
 * Resumen de resultados. Solo se muestra al buscar, porque sin
 * búsqueda el contador del encabezado ya dice cuántas órdenes hay.
 */
export const ordersToolbarSummaryVariants = cva([
    "flex flex-wrap items-center",
    SPACING_CLASS.gap.sm,
    "text-neutral-600",
    TYPOGRAPHY.caption,
]);
