import { cva } from "class-variance-authority";

import { genericButtonVariants } from "@/components/buttons/generic-button.style";
import { RADIUS_SEMANTIC, SPACING_CLASS, TYPOGRAPHY } from "@/tokens";


/**
 * Estilos de la pantalla del usuario, la misma para crear y para editar.
 *
 * Usa las piezas del formulario de producto a propósito —tarjetas con borde y
 * un pie de acciones aparte—: quien administra el negocio pasa de una pantalla
 * a la otra, y que se armen igual le ahorra volver a aprender dónde está cada
 * cosa. A diferencia de productos va en una sola columna, porque aquí no hay
 * un segundo bloque que poner al lado.
 */


/**
 * Contenedor de la pantalla: encabezado arriba, formulario debajo, centrados
 * en la página.
 *
 * Tope de `max-w-4xl` (896px): con dos campos por fila cada uno queda en unos
 * 420px, que alcanza para un nombre o un correo largo. Más ancho, los campos
 * se estiran sin necesitarlo y el ojo recorre media pantalla entre la etiqueta
 * y el final del campo.
 *
 * El tope y el centrado van aquí y no en el formulario para que el encabezado
 * viaje con las tarjetas. Centrar solo el formulario dejaría el título pegado
 * a la izquierda y la página se leería como dos bloques sueltos.
 */
export const userFormPageVariants = cva([
    "mx-auto flex w-full max-w-4xl flex-col",
    SPACING_CLASS.gap.xl,
]);


/** El formulario: las tarjetas una debajo de otra y, al final, el pie. */
export const userFormVariants = cva([
    "flex w-full flex-col",
    SPACING_CLASS.gap.xl,
]);


/**
 * Pie de acciones.
 *
 * Una tarjeta más, debajo de todas: guardar se refiere a todo el formulario y
 * no a la última de sus tarjetas. Envuelve antes que apretar: en móvil
 * la nota baja a su propia línea.
 */
export const userFormFooterVariants = cva([
    "flex flex-wrap items-center justify-between",
    "gap-x-4 gap-y-3",
    "border border-neutral-200 bg-white px-4 py-4 sm:px-6",
    RADIUS_SEMANTIC.surface,
]);


/** Nota del pie: qué es obligatorio. */
export const userFormFooterNoteVariants = cva([
    "text-neutral-600",
    TYPOGRAPHY.caption,
]);


/** Botones del pie, siempre pegados al margen derecho. */
export const userFormActionsVariants = cva([
    "ms-auto flex items-center",
    SPACING_CLASS.gap.md,
]);


/**
 * Salida del formulario. Enlace con aspecto de botón fantasma: cancelar es
 * volver a la lista, y volver es navegar.
 */
export const userFormCancelVariants = cva([
    genericButtonVariants({ variant: "ghost", size: "md" }),
]);
