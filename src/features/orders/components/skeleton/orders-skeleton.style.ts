import { cva } from "class-variance-authority";

import { RADIUS_CLASS, RADIUS_FULL_CLASS, SPACING_CLASS } from "@/tokens";


/**
 * Estilos del fantasma de la pantalla de órdenes. Cada bloque copia el alto de
 * lo que sustituye, para que nada salte al llegar los datos.
 */


export const ordersSkeletonStackVariants = cva(["flex flex-col"], {
    variants: {
        gap: {
            header: SPACING_CLASS.gap.xs,
            toolbar: SPACING_CLASS.gap.md,
        },
    },
    defaultVariants: { gap: "toolbar" },
});


/** Buscador y selector: misma fila en escritorio, columna en móvil. */
export const ordersSkeletonRowVariants = cva([
    "flex flex-col sm:flex-row sm:items-center sm:justify-between",
    SPACING_CLASS.gap.md,
]);


/** Pestañas de estado sobre su línea divisoria. */
export const ordersSkeletonTabsVariants = cva([
    "flex items-center border-b border-neutral-200 px-4 py-4",
    SPACING_CLASS.gap.xl,
]);


export const ordersSkeletonBlockVariants = cva(
    ["block bg-neutral-300 animate-pulse motion-reduce:animate-none"],
    {
        variants: {
            shape: {
                title: ["my-1 h-7 w-32", RADIUS_FULL_CLASS],
                subtitle: ["my-1 h-3 w-full max-w-md", RADIUS_FULL_CLASS],
                search: ["h-10 w-full sm:max-w-sm", RADIUS_CLASS.lg],
                segmented: ["h-10 w-full sm:w-72", RADIUS_CLASS.lg],
                tab: ["h-3 w-20", RADIUS_FULL_CLASS],
            },
        },
        defaultVariants: { shape: "tab" },
    }
);
