import { cva } from "class-variance-authority";

import { SPACING_CLASS } from "@/tokens";


/**
 * Estilos de las acciones de una orden, las del pie del detalle de la
 * orden.
 *
 * Dos columnas del mismo ancho. Si queda una acción sola en la última fila,
 * ocupa las dos: un hueco al lado de un botón se lee como un botón que falta.
 * El color dice qué tipo de acción es: el de marca mueve el despacho y el
 * verde, el dinero. Imprimir no cambia la orden y va sin color.
 */


/** Ocupa todo el pie, que de por sí empuja su contenido a la derecha. */
export const orderActionsVariants = cva([
    "grid min-w-0 flex-1 grid-cols-2",
    SPACING_CLASS.gap.md,
    "[&>:last-child:nth-child(odd)]:col-span-2",
]);


export const orderActionButtonVariants = cva(["min-w-0 truncate [&_svg]:shrink-0"]);
