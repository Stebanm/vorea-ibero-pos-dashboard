import { cva } from "class-variance-authority";

import {
    ELEVATION,
    FOCUS_RING,
    RADIUS_CLASS,
    RADIUS_FULL_CLASS,
    RADIUS_SEMANTIC,
    SIDEBAR,
    SPACING_CLASS,
    TRANSITION,
    TYPOGRAPHY,
} from "@/tokens";


/**
 * Estilos de SidebarAccount
 *
 * El pie del sidebar: quién tiene la sesión abierta y la puerta para cerrarla.
 * Va fuera de la zona con scroll para que siempre esté en el mismo sitio, por
 * largo que sea el menú.
 *
 * Es un bloque discreto: avatar de 32px, el nombre con la misma letra que las
 * etiquetas del menú (`labelSm`, 12/16) y el usuario un paso por debajo
 * (`labelXs`, 11/16). Está siempre a la vista, así que no puede pesar más que
 * la navegación.
 *
 * Las dos líneas suman 32, lo mismo que el avatar, y eso es a propósito: si el
 * texto fuese más alto, el bloque mediría más desplegado que en el riel y el
 * avatar se movería en vertical al colapsar.
 */


/**
 * Pie: la línea lo aparta del menú sin cambiar de superficie. El
 * `overflow-hidden` recorta el nombre durante el instante en que el panel ya
 * encoge y el texto todavía se está desvaneciendo.
 */
export const sidebarAccountVariants = cva([
    "shrink-0 overflow-hidden border-t border-neutral-200",
    SIDEBAR.paddingXClass,
    SPACING_CLASS.paddingY.md,
]);


/**
 * Disparador del menú de cuenta: avatar, nombre, usuario y el kebab.
 *
 * Todo el bloque es el objetivo, no solo el kebab. Se porta como un botón
 * fantasma: sin caja en reposo, el fondo aparece al acercarse y se queda
 * mientras el panel está abierto, porque abrir es seguir tocando lo mismo.
 *
 * Se hunde a `scale-98` y no al 95 de los botones de icono: en un bloque de
 * 230px ese 5% serían 11px de golpe y se leería como un salto.
 *
 * El relleno es el mismo en los dos modos. Con 4px a la izquierda, el avatar
 * de 32 queda centrado en 32 (12 del pie + 4 + 16), la mitad del riel, y no
 * tiene que moverse al colapsar. En el riel el bloque mide 40x40, como los
 * items del menú. A la derecha deja 8 para que el kebab no toque el borde.
 */
export const sidebarAccountTriggerVariants = cva([
    "group/account flex w-full cursor-pointer items-center py-1 pr-2 pl-1 text-left select-none",
    SPACING_CLASS.gap.md,
    RADIUS_SEMANTIC.control,
    "transition-[color,background-color,scale] duration-150 ease-out motion-reduce:transition-none",
    "hover:bg-neutral-100 data-popup-open:bg-neutral-100",
    FOCUS_RING.default,
    "active:scale-98 motion-reduce:active:scale-100",
]);


/** Nombre, usuario y kebab: lo que entra y sale con el fundido. */
export const sidebarAccountDetailsVariants = cva([
    "flex min-w-0 flex-1 items-center",
    SPACING_CLASS.gap.md,
]);


/** Nombre y usuario: ocupan lo que sobra y se recortan antes que empujar. */
export const sidebarAccountTextVariants = cva(["flex min-w-0 flex-1 flex-col"]);


export const sidebarAccountNameVariants = cva([
    "truncate text-neutral-800",
    TYPOGRAPHY.labelSm,
]);


export const sidebarAccountUserNameVariants = cva([
    "truncate text-neutral-600",
    TYPOGRAPHY.labelXs,
]);


/**
 * Barras grises en el sitio del nombre y el usuario mientras la sesión no ha
 * llegado del almacenamiento. El servidor no puede pintar el nombre —solo ve
 * cookies que no se leen—, y una barra que late dice "cargando" donde un hueco
 * en blanco parece un fallo.
 *
 * Cada barra más su margen mide 16px, lo mismo que la línea que sustituye, así
 * que el texto real entra sin mover nada.
 */
export const sidebarAccountPlaceholderVariants = cva(
    ["block my-1 h-2 bg-neutral-200 animate-pulse motion-reduce:animate-none", RADIUS_FULL_CLASS],
    {
        variants: {
            line: {
                name: "w-24",
                userName: "w-16",
            },
        },
    }
);


/** Kebab: dice que el bloque abre opciones. Apagado, para no competir con el nombre. */
export const sidebarAccountMoreIconVariants = cva([
    "shrink-0 text-neutral-400",
    TRANSITION.colors,
    "group-hover/account:text-neutral-600 group-data-popup-open/account:text-neutral-600",
]);


/* -------------------------------------------------------------------------- */
/*  Menú de cuenta                                                             */
/* -------------------------------------------------------------------------- */

/**
 * Panel del menú de cuenta.
 *
 * Misma piel que el panel de `FilterSelect` —borde, `ELEVATION.lg`, radio
 * `lg`— para que todo lo que se despliega en la app se lea como una familia.
 *
 * Crece desde el disparador (`--transform-origin`) y no desde su centro: sale
 * hacia arriba desde el pie, o hacia la derecha en modo riel. Escala de 95 a
 * 100 con fundido, nunca desde cero, y la salida va más rápida que la entrada
 * porque al cerrar la persona ya está mirando otra cosa. Son transiciones y no
 * keyframes para que abrir y cerrar seguido retome el gesto a mitad.
 *
 * Desplegado toma el ancho del disparador, así el panel se lee como su
 * continuación; en riel el disparador es solo el avatar y manda el mínimo.
 *
 * Con movimiento reducido se queda solo el fundido.
 */
export const sidebarAccountMenuPopupVariants = cva(
    [
        "max-w-(--available-width) origin-(--transform-origin) outline-none",
        "border border-neutral-200 bg-white",
        SPACING_CLASS.padding.xs,
        RADIUS_CLASS.lg,
        ELEVATION.lg.class,
        "transition-[opacity,scale] duration-150 ease-out",
        "data-starting-style:scale-95 data-starting-style:opacity-0",
        "data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-100",
        "motion-reduce:transition-opacity",
    ],
    {
        variants: {
            rail: {
                true: "min-w-56",
                false: "w-(--anchor-width)",
            },
        },
        defaultVariants: { rail: false },
    }
);


/**
 * Cabecera del panel: quién tiene la sesión abierta. Solo en riel, donde el
 * disparador es el avatar y el nombre no se lee en ningún otro sitio.
 */
export const sidebarAccountMenuHeaderVariants = cva([
    "flex min-w-0 flex-col px-3 py-2",
]);


/** Separa quién eres de lo que puedes hacer. Toca los bordes del relleno. */
export const sidebarAccountMenuSeparatorVariants = cva([
    "-mx-1 my-1 h-px bg-neutral-200",
]);


/**
 * Opción del menú.
 *
 * Medidas de la opción `md` de `FilterSelect`. El resaltado es el mismo tanto
 * con puntero como con flechas —Base UI marca `data-highlighted` en los dos
 * casos—, así que no hace falta un `:hover` aparte.
 *
 * Cerrar sesión no se pinta de rojo: no destruye nada y se puede volver a
 * entrar. El rojo se reserva para lo que no tiene vuelta atrás.
 */
export const sidebarAccountMenuItemVariants = cva([
    "flex w-full cursor-pointer items-center px-3 py-2 text-neutral-800 outline-none select-none",
    SPACING_CLASS.gap.sm,
    RADIUS_CLASS.md,
    TYPOGRAPHY.bodyMd,
    TRANSITION.colors,
    "[&_svg]:shrink-0 [&_svg]:text-neutral-500",
    "data-highlighted:bg-neutral-100 data-highlighted:[&_svg]:text-neutral-700",
    "data-disabled:cursor-not-allowed data-disabled:text-neutral-400 data-disabled:[&_svg]:text-neutral-400",
]);
