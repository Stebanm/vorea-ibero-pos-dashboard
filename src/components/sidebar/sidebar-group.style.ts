import { cva } from "class-variance-authority";

import { SPACING_CLASS } from "@/tokens";


/**
 * Estilos de SidebarGroup
 *
 * Una sección es una lista y, desde la segunda, una línea encima. La línea
 * ocupa el ancho de los items y no el del panel, así se lee como parte del
 * menú y no como un corte del armazón. Es la misma en modo riel y desplegado.
 */


/**
 * Separador entre secciones.
 *
 * El aire de arriba lo pone quien apile las secciones (`stack.md`) y el de
 * abajo, este margen: 12 y 12, la línea queda centrada entre los dos grupos.
 * Hoy el menú del backend no trae secciones y el Sidebar pinta un solo grupo.
 */
export const sidebarGroupSeparatorVariants = cva([
    "mb-3 h-px bg-neutral-200",
]);


/** Lista de items de la sección. */
export const sidebarGroupListVariants = cva([SPACING_CLASS.stack.xs]);
