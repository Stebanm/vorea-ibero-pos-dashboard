import { cva } from "class-variance-authority";

import {
    CONTROL_SIZE,
    FOCUS_RING,
    FONT_WEIGHT_CLASS,
    RADIUS_SEMANTIC,
    SPACING_CLASS,
    SURFACE_SIZE,
    TYPOGRAPHY,
} from "@/tokens";


/**
 * Estilos de CashierProductTile
 *
 * La tarjeta entera es el botón: en el mostrador se toca rápido y sin apuntar,
 * así que el área útil es toda la tarjeta y no un "+" pequeño en una esquina.
 *
 * El hundimiento al pulsar (`scale-[0.97]`, 150ms) es la confirmación de que el
 * toque llegó; se ve decenas de veces por turno, así que es corto y no rebota.
 * El hover solo oscurece el borde: Tailwind v4 ya lo limita a dispositivos con
 * puntero, de modo que en una tableta no se queda pegado tras el toque.
 */


export const cashierProductTileVariants = cva(
    [
        "group relative flex w-full min-w-0 flex-col overflow-hidden text-left",
        "cursor-pointer select-none bg-white",
        "border",
        RADIUS_SEMANTIC.surface,
        "transition-[border-color,background-color,scale] duration-150 ease-out motion-reduce:transition-none",
        "active:scale-[0.97]",
        FOCUS_RING.default,
        "disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:active:scale-100",
    ],
    {
        variants: {
            /** Ya está en la venta: el borde de marca lo distingue de un vistazo. */
            inSale: {
                true: "border-primary-main",
                false: "border-neutral-200 hover:border-neutral-300",
            },
        },
        defaultVariants: { inSale: false },
    }
);


/** Marco de la foto. El 4:3 reserva el hueco antes de que llegue la imagen. */
export const cashierProductTileMediaVariants = cva(
    ["relative aspect-4/3 overflow-hidden"],
    {
        variants: {
            dimmed: {
                true: "bg-neutral-200",
                false: "bg-neutral-100",
            },
        },
        defaultVariants: { dimmed: false },
    }
);


/**
 * Cuántas unidades lleva la venta.
 *
 * Mismo alto que un control `xs` y `min-w` igual al alto: con un dígito es un
 * círculo y con dos se estira en píldora sin recortar el número.
 */
export const cashierProductTileCountVariants = cva([
    "absolute top-2 right-2 inline-flex items-center justify-center",
    CONTROL_SIZE.xs.heightClass,
    "min-w-6",
    SPACING_CLASS.paddingX.sm,
    RADIUS_SEMANTIC.pill,
    "bg-primary-main text-white tabular-nums",
    TYPOGRAPHY.labelXs,
]);


/** Nombre y precio. */
export const cashierProductTileBodyVariants = cva([
    "flex min-w-0 flex-1 flex-col",
    SURFACE_SIZE.md.paddingClass,
    SPACING_CLASS.gap.xs,
]);


/**
 * Categoría, encima del nombre, como en la tarjeta del listado de productos.
 *
 * `overline` en 600 y no en su 700: en negrita las mayúsculas le seguían
 * robando la vista al nombre, y 11px ya es el escalón más pequeño de la escala.
 *
 * `neutral-600` y no `500`: a 11px necesita los 4.5:1 sobre blanco que el gris
 * claro no alcanza.
 *
 * Una sola línea: si no cabe, se recorta antes que empujar el nombre hacia abajo.
 */
export const cashierProductTileCategoryVariants = cva([
    "truncate text-neutral-600",
    TYPOGRAPHY.overline,
    FONT_WEIGHT_CLASS.semibold,
]);


/** Dos líneas como máximo: así los precios de una fila quedan a la misma altura. */
export const cashierProductTileNameVariants = cva([
    "line-clamp-2 text-neutral-900",
    TYPOGRAPHY.subtitleMd,
]);


/**
 * Precio, anclado abajo con cifras tabulares para compararlos en columna.
 *
 * `subtitle-sm` y no `body-sm`: mismo tamaño e interlineado, pero en 600 para
 * que el precio se encuentre de un vistazo. Sigue por debajo del nombre porque
 * es más pequeño y más claro.
 */
export const cashierProductTilePriceVariants = cva(
    ["mt-auto tabular-nums", TYPOGRAPHY.subtitleSm],
    {
        variants: {
            unavailable: {
                true: "text-neutral-600",
                false: "text-neutral-700",
            },
        },
        defaultVariants: { unavailable: false },
    }
);
