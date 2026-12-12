import { cva } from "class-variance-authority";

import { RADIUS_FULL_CLASS, SPACING_CLASS, TYPOGRAPHY } from "@/tokens";


/**
 * Estilos del panel de detalle de una orden que no son de ninguna sección:
 * lo que ocupa el sitio de los datos mientras llegan o si fallan. Las
 * secciones tienen su propio archivo.
 */


/* ── Carga ──────────────────────────────────────────────────────────────── */

/**
 * Fantasma de lo que llega con el detalle. Imita filas de etiqueta y valor
 * para que al llegar los datos no salte nada de sitio.
 */
export const orderDetailSkeletonVariants = cva([
    "flex flex-col",
    SPACING_CLASS.gap.md,
]);


export const orderDetailSkeletonBarVariants = cva(
    ["block h-3 bg-neutral-200 animate-pulse motion-reduce:animate-none", RADIUS_FULL_CLASS],
    {
        variants: {
            width: {
                long: "w-full",
                medium: "w-3/4",
                short: "w-1/2",
                // La fecha del pago en la bajada: el ancho de la frase que la sustituye.
                date: "w-56 max-w-full",
            },
            // En una línea de texto, el margen completa el interlineado de
            // `bodySm` para que la bajada no cambie de alto al llegar la fecha.
            inline: {
                true: "my-1",
                false: "",
            },
        },
        defaultVariants: { width: "long", inline: false },
    }
);


/* ── Error ──────────────────────────────────────────────────────────────── */

/** Fallo al cargar: el motivo y la salida, juntos y a la izquierda como el resto. */
export const orderDetailErrorVariants = cva([
    "flex flex-col items-start",
    SPACING_CLASS.gap.md,
]);


export const orderDetailErrorTextVariants = cva([
    "text-neutral-600",
    TYPOGRAPHY.bodyMd,
]);
