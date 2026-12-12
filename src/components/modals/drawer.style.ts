import { cva } from "class-variance-authority";

import {
    DURATION_CLASS,
    EASING_CLASS,
    ELEVATION,
    SPACING_CLASS,
    TYPOGRAPHY,
    Z_INDEX_CLASS,
} from "@/tokens";

import { modalCloseVariants } from "./modal.style";


/**
 * Estilos de Drawer
 *
 * El panel lateral comparte con el Modal la anatomía —cabecera fija, cuerpo
 * con scroll propio, pie fijo— y la capa, pero no la entrada: no aparece en el
 * centro sino que llega desde el borde, porque es la continuación de la fila
 * que se pulsó y no una pregunta nueva.
 *
 * La entrada y la salida son transiciones y no animaciones con fotogramas.
 * Base UI marca el primer y el último fotograma con `data-starting-style` y
 * `data-ending-style`, y una transición se puede interrumpir: quien abre y
 * cierra rápido ve el panel dar la vuelta desde donde está, no saltar al
 * principio de la animación.
 */


/**
 * Velo de fondo. Más claro que el del Modal: detrás sigue la tabla de la que
 * salió el panel y conviene que se vea, aunque apagada.
 */
export const drawerBackdropVariants = cva([
    "fixed inset-0 isolate",
    Z_INDEX_CLASS.modal,
    "bg-neutral-900/30",

    "transition-opacity",
    DURATION_CLASS.slow,
    EASING_CLASS.out,
    "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
    "data-[ending-style]:duration-200",
    "motion-reduce:transition-none",
]);


/**
 * Panel.
 *
 * Ocupa todo el alto y entra desde la derecha. En móvil se queda a 32px del
 * borde izquierdo para que asome la pantalla de detrás y se entienda que es
 * una capa que se puede cerrar; desde `sm` toma el ancho de su tamaño.
 *
 * Entra en 300ms con la curva de hoja y sale en 200ms: abrir es la respuesta a
 * un clic y se acompaña, cerrar es quitarlo de en medio y no hay nada que
 * mirar. Con movimiento reducido no se desliza, solo aparece.
 */
export const drawerPopupVariants = cva([
    "fixed inset-y-0 right-0",
    Z_INDEX_CLASS.modal,

    "flex w-[calc(100%-2rem)] flex-col",

    "border-l border-neutral-200 bg-white text-neutral-800",
    ELEVATION["2xl"].class,
    TYPOGRAPHY.bodyMd,
    "outline-none",

    "transition-[translate,opacity]",
    DURATION_CLASS.slow,
    EASING_CLASS.drawer,
    "data-[starting-style]:translate-x-full data-[ending-style]:translate-x-full",
    "data-[ending-style]:duration-200",
    "motion-reduce:data-[starting-style]:translate-x-0 motion-reduce:data-[ending-style]:translate-x-0",
    "motion-reduce:data-[starting-style]:opacity-0 motion-reduce:data-[ending-style]:opacity-0",
], {
    variants: {
        size: {
            /** Por defecto: una ficha corta, una lista de datos. */
            md: "sm:max-w-md",
            /**
             * Contenido en secciones con una acción en el pie: cabe la
             * explicación al lado del botón sin que se peguen.
             */
            lg: "sm:max-w-lg",
        },
    },
    defaultVariants: { size: "md" },
});


/**
 * Cabecera: textos a la izquierda, botón de cerrar a la derecha.
 *
 * Las tres franjas usan 16px de margen lateral en el teléfono y 24px desde
 * `sm`: en un panel de 340px, 24px a cada lado se comen el sitio de una fecha
 * completa junto a su etiqueta.
 */
export const drawerHeaderVariants = cva([
    "flex shrink-0 items-start justify-between",
    SPACING_CLASS.gap.lg,
    SPACING_CLASS.paddingX.lg,
    "sm:px-6",
    "pt-6 pb-4",
    "border-b border-neutral-200",
]);


/** Columna de título, bajada y contenido extra de la cabecera. */
export const drawerHeadingVariants = cva([
    "flex min-w-0 flex-col",
    SPACING_CLASS.gap.xs,
]);


/** Título. El mismo escalón que el del Modal: un panel no compite con la página. */
export const drawerTitleVariants = cva([
    "text-neutral-800",
    TYPOGRAPHY.h5,
]);


export const drawerDescriptionVariants = cva([
    "text-neutral-600",
    TYPOGRAPHY.bodySm,
]);


/** Insignias y demás bajo la bajada, separadas de ella para que no se lean como texto. */
export const drawerHeaderContentVariants = cva([
    "flex flex-wrap items-center pt-2",
    SPACING_CLASS.gap.sm,
]);


/** Botón de cerrar: el mismo del Modal, para que la salida se vea igual en las dos capas. */
export const drawerCloseVariants = modalCloseVariants;


/**
 * Cuerpo. Es la única franja que se desplaza; `min-h-0` deja que se encoja
 * por debajo de su contenido y el desborde se quede dentro.
 *
 * Hundido baja un tono para que lo que va encima en blanco se lea como
 * bloques sueltos sin necesidad de rayas entre ellos. La cabecera y el pie se
 * quedan en blanco, así el cuerpo se ve como el fondo sobre el que descansa
 * el contenido.
 */
export const drawerBodyVariants = cva(
    [
        "flex min-h-0 min-w-0 flex-1 flex-col",
        SPACING_CLASS.paddingX.lg,
        "sm:px-6",
        SPACING_CLASS.paddingY.xl,
        "overflow-y-auto overscroll-contain",
    ],
    {
        variants: {
            // Entre bloques basta menos aire que entre grupos sueltos: el
            // cambio de tono ya los separa.
            surface: {
                plain: SPACING_CLASS.gap.xl,
                sunken: ["bg-neutral-200", SPACING_CLASS.gap.lg],
            },
        },
        defaultVariants: { surface: "plain" },
    }
);


/** Pie de acciones, fijo abajo como en el Modal. */
export const drawerFooterVariants = cva([
    "flex shrink-0 flex-col-reverse sm:flex-row sm:justify-end",
    SPACING_CLASS.gap.md,
    SPACING_CLASS.paddingX.lg,
    "sm:px-6",
    "pt-4 pb-6",
    "border-t border-neutral-200",
]);
