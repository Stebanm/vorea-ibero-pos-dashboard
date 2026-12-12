import { cva } from "class-variance-authority";

import {
    CONTROL_SIZE,
    RADIUS_SEMANTIC,
    SPACING_CLASS,
    SURFACE_SIZE,
    TYPOGRAPHY,
} from "@/tokens";


/**
 * Estilos de OpenCashScreen
 *
 * Una sola tarea en pantalla: contar la base y abrir. Por eso no hay héroe ni
 * ilustración, solo el formulario centrado en el hueco que deja la cabecera.
 */


/** Zona que centra el formulario en el alto disponible. */
export const openCashScreenVariants = cva([
    "flex flex-1 items-center justify-center",
    SPACING_CLASS.paddingY["2xl"],
]);


/**
 * Tarjeta del formulario.
 *
 * Entra con un fundido y 8px de subida (`@starting-style`, sin JavaScript): es
 * la primera pantalla del turno y se ve una vez al día, así que puede tener
 * presencia sin estorbar.
 */
export const openCashFormVariants = cva([
    "flex w-full max-w-md flex-col bg-white",
    "border border-neutral-200",
    RADIUS_SEMANTIC.surface,
    SURFACE_SIZE["2xl"].paddingClass,
    SPACING_CLASS.gap.xl,
    "transition-[opacity,translate] duration-300 ease-out motion-reduce:transition-none",
    "starting:translate-y-2 starting:opacity-0",
]);


/** Cuadro del icono: neutro, porque la caja cerrada no es un error. */
export const openCashIconVariants = cva([
    "flex items-center justify-center bg-neutral-100 text-neutral-600",
    CONTROL_SIZE.xl.squareClass,
    RADIUS_SEMANTIC.control,
]);


/** Titular y explicación. */
export const openCashTextVariants = cva(["flex flex-col", SPACING_CLASS.gap.xs]);

export const openCashTitleVariants = cva(["text-neutral-800", TYPOGRAPHY.h4]);

export const openCashDescriptionVariants = cva(["text-neutral-600", TYPOGRAPHY.bodyMd]);


/** Campo de la base y sus atajos. */
export const openCashFieldVariants = cva(["flex flex-col", SPACING_CLASS.gap.md]);

export const openCashPresetsVariants = cva(["flex flex-wrap", SPACING_CLASS.gap.sm]);
