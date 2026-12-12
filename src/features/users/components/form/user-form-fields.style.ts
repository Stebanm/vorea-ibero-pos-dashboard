import { cva } from "class-variance-authority";

import { SPACING_CLASS } from "@/tokens";


/**
 * Estilos de los grupos de campos del usuario: acceso, datos personales y
 * contacto.
 *
 * Los tres comparten archivo porque son la misma pieza con otros campos
 * dentro: un `fieldset` sin su marco del navegador y una rejilla de dos
 * columnas. Separarlos sería copiar las mismas dos recetas tres veces.
 */


/** El `fieldset` sin borde ni relleno: el marco ya lo pone la tarjeta. */
export const userFieldsetVariants = cva(["m-0 min-w-0 border-0 p-0"]);


/**
 * Dos columnas a partir de `md`.
 *
 * Nombre y apellido, fecha y sexo, correo y teléfono: cada par se lee junto,
 * como en un documento. Por debajo de `md` la columna doble dejaría el
 * selector en 160px, que no alcanza ni para «Administrador».
 *
 * `gap-4` es la separación entre campos del sistema: menos hace que la ayuda
 * de uno parezca la etiqueta del siguiente.
 */
export const userFieldsGridVariants = cva([
    "grid grid-cols-1 md:grid-cols-2",
    SPACING_CLASS.gap.lg,
]);
