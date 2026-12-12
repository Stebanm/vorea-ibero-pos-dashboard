import { cva } from "class-variance-authority";

import {
    CONTROL_SIZE,
    ELEVATION,
    FOCUS_RING,
    RADIUS_SEMANTIC,
    SIDEBAR,
    SPACING_CLASS,
    TRANSITION,
    TYPOGRAPHY,
    Z_INDEX_CLASS,
} from "@/tokens";


/**
 * Estilos del Sidebar
 *
 * El armazón sale entero de `SIDEBAR` y de `Z_INDEX`: ancho desplegado y de
 * riel, alto del encabezado, relleno de la zona de navegación y las capas del
 * velo y del drawer.
 *
 * El ancho en escritorio no es una clase sino `--sidebar-width`, que anima
 * framer-motion desde `SidebarLayoutContext`. El contenido lee la misma
 * variable para su relleno, así panel y página se mueven juntos.
 *
 * Las variantes con prefijo (`md:w-(--sidebar-width)`, `md:translate-x-0`) van
 * literales: una variante no se puede anteponer a una clase compuesta sin
 * salirse del escaneo de Tailwind.
 */


/** Velo que cubre la página cuando el drawer está abierto. */
export const sidebarOverlayVariants = cva([
    "fixed inset-0 bg-neutral-900/50 md:hidden",
    Z_INDEX_CLASS.overlay,
]);


/**
 * Panel.
 *
 * La transición solo nombra `translate`, que es lo que mueve el drawer en
 * móvil. El ancho no puede estar en la lista: lo escribe framer-motion en cada
 * fotograma y una transición CSS encima lo haría ir con retraso. En Tailwind
 * v4 `-translate-x-full` escribe la propiedad `translate`, no `transform`; ver
 * la trampa 4 de `docs/tailwind.md`.
 *
 * La curva es la de un cajón de iOS: sale rápido y se posa despacio.
 */
export const sidebarVariants = cva(
    [
        "fixed inset-y-0 left-0 flex flex-col border-r border-neutral-200 bg-white",
        SIDEBAR.widthClass,
        "md:w-(--sidebar-width)",
        Z_INDEX_CLASS.drawer,
        "transition-[translate] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
        "md:translate-x-0",
    ],
    {
        variants: {
            open: {
                true: "translate-x-0",
                false: "-translate-x-full",
            },
        },
        defaultVariants: { open: false },
    }
);


/**
 * Encabezado. Su alto cuadra con el de la barra superior.
 *
 * Tiene el mismo relleno que la navegación y no cambia al colapsar: el logo
 * queda centrado en el riel por geometría (ver `sidebarLogoMarkVariants`). El
 * `overflow-hidden` recorta los botones de la derecha durante el instante en
 * que el panel ya encoge y ellos todavía se están desvaneciendo.
 */
export const sidebarHeaderVariants = cva([
    "flex shrink-0 items-center overflow-hidden border-b border-neutral-200",
    SIDEBAR.headerHeightClass,
    SIDEBAR.paddingXClass,
]);


/** Enlace del logotipo. */
export const sidebarLogoVariants = cva([
    "flex min-w-0 items-center",
    RADIUS_SEMANTIC.control,
    FOCUS_RING.default,
]);


/**
 * Caja del logo, del mismo lado que un item del menú (40px).
 *
 * Con el relleno de 12 del encabezado, su centro cae en 32, la mitad del riel,
 * igual que los iconos y el avatar. Y su borde derecho cae en 52, justo donde
 * arrancan las etiquetas del menú, así la marca queda alineada con ellas.
 */
export const sidebarLogoMarkVariants = cva([
    "flex shrink-0 items-center justify-center",
    CONTROL_SIZE.md.squareClass,
]);


/**
 * Palabra de marca.
 *
 * Un escalón por encima de las etiquetas del menú: la marca encabeza la lista.
 * El tracking cerrado es de logotipo, no de la rampa.
 */
export const sidebarWordmarkVariants = cva([
    "min-w-0 truncate text-neutral-900",
    TYPOGRAPHY.h6,
    "tracking-tight",
]);


/**
 * Botones de icono del encabezado.
 *
 * Escalón `sm` (32px) y no el `md` de los de la Navbar: colapsar y cerrar son
 * acciones secundarias de una superficie que en móvil ni siquiera se ve, así
 * que no compiten por ser objetivo táctil.
 */
export const sidebarIconButtonVariants = cva([
    "flex shrink-0 cursor-pointer items-center justify-center text-neutral-600",
    CONTROL_SIZE.sm.squareClass,
    CONTROL_SIZE.sm.radiusClass,
    TRANSITION.colors,
    "hover:bg-neutral-100 hover:text-neutral-800",
    FOCUS_RING.default,
    "active:scale-95 motion-reduce:active:scale-100",
]);


/** Grupo de botones del encabezado, empujado a la derecha. */
export const sidebarHeaderActionsVariants = cva([
    "ml-auto flex shrink-0 items-center",
    SPACING_CLASS.gap.xs,
]);


/**
 * Zona de navegación.
 *
 * El eje horizontal va oculto a propósito. Con solo `overflow-y-auto` el
 * navegador pone el otro eje en `auto`, y mientras el panel encogía asomaba
 * una barra de desplazamiento horizontal justo encima del avatar.
 */
export const sidebarNavVariants = cva([
    "flex-1 overflow-x-hidden overflow-y-auto",
    SIDEBAR.paddingXClass,
    SPACING_CLASS.paddingY.lg,
]);


/**
 * Botón de expandir en modo riel.
 *
 * Va medio fuera del borde y a la altura del logo: `top-5` no sale de la
 * escala de espaciado sino de centrarlo en el encabezado (64/2 menos la mitad
 * de sus 24px de lado).
 */
export const sidebarExpandButtonVariants = cva([
    "absolute -right-3 top-5 hidden cursor-pointer items-center justify-center md:flex",
    Z_INDEX_CLASS.sticky,
    CONTROL_SIZE.xs.squareClass,
    RADIUS_SEMANTIC.pill,
    "border border-neutral-300 bg-white text-neutral-500",
    ELEVATION.sm.class,
    TRANSITION.colors,
    "hover:bg-neutral-100 hover:text-neutral-800",
    FOCUS_RING.default,
]);
