import { cva } from "class-variance-authority";

import { RADIUS_SEMANTIC, SPACING_CLASS, TYPOGRAPHY } from "@/tokens";


/**
 * Estilos de UserFormSection
 *
 * Los de las tarjetas del formulario de producto: borde y no sombra, porque es
 * una superficie quieta y la elevación del sistema es para lo que flota.
 */


export const userFormSectionVariants = cva([
    "flex min-w-0 flex-col border border-neutral-200 bg-white",
    RADIUS_SEMANTIC.surface,
]);


/** Cabecera: qué se llena en la tarjeta y para qué. */
export const userFormSectionHeaderVariants = cva([
    "flex flex-col border-b border-neutral-200 px-4 py-4 sm:px-6",
    SPACING_CLASS.gap.xs,
]);


export const userFormSectionTitleVariants = cva([
    "text-neutral-900",
    TYPOGRAPHY.subtitleLg,
]);


export const userFormSectionHintVariants = cva([
    "text-neutral-600",
    TYPOGRAPHY.bodySm,
]);


/** Contenido. El relleno sube a 24px desde `sm`; en móvil el ancho es del campo. */
export const userFormSectionBodyVariants = cva(["px-4 py-6 sm:px-6"]);
