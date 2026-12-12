import { cva } from "class-variance-authority";

import { SPACING_CLASS } from "@/tokens";


/**
 * Estilos de la pantalla de órdenes. Sigue la estructura de categorías: más
 * espacio entre el encabezado y el cuerpo que dentro del cuerpo, para que la
 * barra, las tarjetas y la paginación se lean como un grupo.
 */


/** Contenedor de toda la pantalla. */
export const ordersPageVariants = cva([
    "flex w-full flex-col",
    SPACING_CLASS.gap.xl,
]);


/** Cuerpo de la pantalla, con la barra, las tarjetas y la paginación. */
export const ordersPageBodyVariants = cva([
    "flex min-w-0 flex-col",
    SPACING_CLASS.gap.lg,
]);


/**
 * Paginación. Sin filete: con tarjetas no hay riesgo de que parezca una fila
 * más, y un escalón más de aire que entre la barra y la rejilla basta para
 * leerla como el pie del listado.
 */
export const ordersPagePaginationVariants = cva([
    "pt-2",
]);
