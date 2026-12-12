import { cva } from "class-variance-authority";

import { RADIUS_CLASS, SPACING_CLASS, TYPOGRAPHY } from "@/tokens";


/**
 * Estilos de SegmentedTabs, iguales al "Selector de modo" del prototipo de
 * Figma (pantalla 67): un carril gris donde la opción elegida se levanta como
 * una ficha blanca; las demás son solo texto.
 */


export const segmentedTabsVariants = cva([
    "grid w-full auto-cols-fr grid-flow-col bg-neutral-200 sm:w-auto",
    SPACING_CLASS.padding.xs,
    SPACING_CLASS.gap.xs,
    RADIUS_CLASS.lg,
]);


/**
 * El borde existe también en reposo, transparente, para que al elegir no se
 * mueva el texto. El foco cae en el radio oculto, así que el anillo se pinta en
 * la etiqueta.
 */
export const segmentedTabsOptionVariants = cva([
    "flex min-w-0 cursor-pointer select-none items-center justify-center whitespace-nowrap",
    // Las medidas son las del prototipo.
    "border-[0.5px] border-transparent px-3.5 py-1.5",
    RADIUS_CLASS.md,
    TYPOGRAPHY.labelMd,
    "text-neutral-600",
    "transition-[color,background-color,border-color,box-shadow,scale] duration-150 ease-out motion-reduce:transition-none",
    // La ficha cede un poco al presionar, para que el toque se sienta recibido.
    "active:scale-[0.98] motion-reduce:active:scale-100",
    "hover:text-neutral-800",
    "has-checked:border-neutral-300 has-checked:bg-white has-checked:font-semibold has-checked:text-neutral-800",
    // La sombra va literal con su variante: Tailwind no ve una clase compuesta.
    "has-checked:shadow-[0_1px_2px_rgb(28_37_46/0.08)]",
    "has-focus-visible:ring-2 has-focus-visible:ring-primary-main/30",
]);


/**
 * Cantidad al lado del rótulo, en la pastilla de las categorías pero siempre en
 * el gris del carril, también en la opción elegida.
 */
export const segmentedTabsCountVariants = cva(["ms-1"]);
