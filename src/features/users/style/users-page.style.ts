import { cva } from "class-variance-authority";

import { SPACING_CLASS } from "@/tokens";


/**
 * Estilos de la pantalla de usuarios
 *
 * Mismo esqueleto que la pantalla de categorías: `gap-6` entre el encabezado y
 * el cuerpo —son dos bloques distintos— y `gap-4` dentro del cuerpo, donde
 * filtros y tabla son partes de una misma herramienta. Que el interior vaya
 * más apretado que el exterior es lo que hace que se lean como un grupo.
 */


/** Pila de la pantalla. */
export const usersPageVariants = cva([
    "flex w-full flex-col",
    SPACING_CLASS.gap.xl,
]);


/** Cuerpo: filtros y tabla. */
export const usersPageBodyVariants = cva([
    "flex min-w-0 flex-col",
    SPACING_CLASS.gap.lg,
]);


/**
 * Pie de paginación.
 *
 * La línea de arriba lo separa de la tabla: el pie no es otra fila, es lo que
 * dice qué parte de la colección se está viendo. Mismo tratamiento que en la
 * rejilla de categorías, para que todas las pantallas se paginen igual.
 */
export const usersPagePaginationVariants = cva([
    "border-t border-neutral-200 pt-4",
]);