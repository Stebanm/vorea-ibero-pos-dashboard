import { cva } from "class-variance-authority";

import { RADIUS_SEMANTIC, SPACING_CLASS, SURFACE_SIZE, TYPOGRAPHY } from "@/tokens";


/**
 * Estilos de una sección del detalle de la orden.
 *
 * Cada sección es un bloque blanco sobre el cuerpo hundido del panel, así la
 * orden y el pago se leen como dos piezas aparte sin rayas que las corten.
 * Sin borde: el cambio de tono entre el bloque y el fondo ya lo dibuja.
 *
 * Por dentro manda el encabezado de dos líneas, el título y una bajada que
 * cuenta el estado, con la insignia a la derecha, donde el ojo termina de
 * leer el título.
 */


/**
 * Bloque. `overflow-hidden` recorta el pie a las esquinas redondeadas, pero
 * en un hijo de flex también le deja encogerse por debajo de su contenido: sin
 * `shrink-0`, en una pantalla baja el cuerpo aplasta las secciones y esconde
 * los artículos en vez de desplazarse.
 */
export const orderDetailSectionVariants = cva([
    "flex shrink-0 flex-col overflow-hidden bg-white",
    RADIUS_SEMANTIC.surface,
]);


/**
 * Contenido del bloque. Los grupos de dentro (datos, nota, artículos) van más
 * separados que las filas de cada uno, para que se lean como grupos. En el
 * teléfono el relleno baja un escalón: el panel ya es estrecho.
 */
export const orderDetailSectionBodyVariants = cva([
    "flex flex-col",
    SPACING_CLASS.gap.xl,
    SURFACE_SIZE.lg.paddingClass,
    "sm:p-6",
]);


/**
 * Encabezado: título y bajada a la izquierda, estado a la derecha. Alineados
 * arriba para que la insignia quede a la altura del título y no a medio
 * camino entre las dos líneas.
 */
export const orderDetailSectionHeaderVariants = cva([
    "flex items-start justify-between",
    SPACING_CLASS.gap.md,
]);


export const orderDetailSectionHeadingVariants = cva([
    "flex min-w-0 flex-col",
    SPACING_CLASS.gap.xs,
]);


export const orderDetailSectionTitleVariants = cva([
    "truncate text-neutral-800",
    TYPOGRAPHY.h6,
]);


/** Bajada. En gris para que se lea como apoyo del título; cifras iguales por la fecha del pago. */
export const orderDetailSectionSubtitleVariants = cva([
    "text-neutral-600 tabular-nums",
    TYPOGRAPHY.bodySm,
]);


/** Estado de la sección. No se encoge: el título se corta antes que la insignia. */
export const orderDetailSectionStatusVariants = cva(["shrink-0"]);


/**
 * Pie del bloque, como el talón de un recibo: un tono más abajo que el
 * contenido y a todo el ancho, para que lo que lleva (el total) se lea como
 * el cierre de la sección y no como una fila más.
 */
export const orderDetailSectionFooterVariants = cva([
    "bg-neutral-100",
    SPACING_CLASS.paddingX.lg,
    SPACING_CLASS.paddingY.lg,
    "sm:px-6",
]);
