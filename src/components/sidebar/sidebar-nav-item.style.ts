import { cva } from "class-variance-authority";

import { SPACING_CLASS } from "@/tokens";


/**
 * Estilos de SidebarNavItem
 *
 * El acordeón se anima con framer-motion —alto de `0` a `auto`, que ninguna
 * clase sabe hacer—, así que aquí solo queda el contenedor que lo recorta y la
 * lista de sub-items.
 */


/** Caja que recorta el acordeón mientras crece o se pliega. */
export const sidebarSubmenuWrapperVariants = cva(["overflow-hidden"]);


/**
 * Lista de sub-items.
 *
 * La sangría va aquí y no en el botón, para que el fondo del sub-item
 * seleccionado empiece donde empieza él y no bajo el icono del padre. Los
 * 28px (`ml-7`) son lo que le falta al relleno propio del sub-item (12) para
 * llegar a los 40 de la etiqueta del padre: 12 de relleno, 16 de icono y 12 de
 * separación. Es la cadena horizontal que documenta `sidebar-button.style.ts`.
 */
export const sidebarSubmenuVariants = cva([
    "mt-1 ml-7",
    SPACING_CLASS.stack.xs,
]);
