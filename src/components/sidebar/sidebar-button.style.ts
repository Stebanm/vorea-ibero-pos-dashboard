import { cva } from "class-variance-authority";

import {
    BADGE_SIZE,
    CONTROL_SIZE,
    FOCUS_RING,
    RADIUS_FULL_CLASS,
    RADIUS_SEMANTIC,
    SIDEBAR,
    SPACING_CLASS,
    TRANSITION,
    TYPOGRAPHY,
} from "@/tokens";


/**
 * Estilos de SidebarButton
 *
 * Dos niveles jerárquicos: `secondary` —item con icono— y `tertiary`, el
 * sub-item de solo texto que cuelga de un acordeón.
 *
 * Los dos niveles llevan la misma letra y el mismo alto. La jerarquía la marca
 * la sangría, no el tamaño: una lista donde cada nivel tiene su letra se lee
 * como dos menús pegados. Y el grosor no cambia al seleccionar, porque una
 * etiqueta que engorda empuja el chevron y se nota el salto.
 *
 * La letra es `labelSm` (12/16/500), proporcionada al icono de 16. La Plus
 * Jakarta tiene la x alta, y a 14/600 pesaba demasiado para un menú que está
 * siempre a la vista.
 *
 * ── La cadena horizontal ────────────────────────────────────────────────────
 * El texto del sub-item tiene que arrancar en la misma vertical que el de su
 * padre. Esa vertical es `SIDEBAR.paddingX` (12) + el icono (16) + el
 * `gap.md` (12) = 40px. El sub-item lleva el mismo relleno de 12 que el padre,
 * y los 28 que faltan los pone la lista del submenú (`ml-7` en
 * `sidebar-nav-item.style.ts`). Así el fondo del sub-item seleccionado empieza
 * donde empieza el sub-item y no en el borde del padre. Cambiar el icono, el
 * relleno o la separación obliga a recalcular ese margen.
 *
 * Esa misma cadena centra el icono en el riel: 12 + 12 + 16/2 = 32, la mitad
 * de `SIDEBAR.railWidth`. Al colapsar se va la etiqueta y el icono no se mueve.
 *
 * En el riel el cuadro de hover y selección es cuadrado, del alto de la fila
 * (36), para que no ocupe todo el ancho del riel. Empieza 2 más adentro
 * (`ml-0.5`) y su relleno baja 2 (`px-2.5`), así el icono sigue en el mismo
 * sitio: 12 + 2 + 10 = 24, centro en 32.
 */


export const sidebarButtonVariants = cva(
    // ── Base ────────────────────────────────────────────────────────────────
    [
        "group relative flex w-full cursor-pointer select-none items-center text-neutral-700",
        SIDEBAR.paddingXClass,
        SPACING_CLASS.gap.md,
        TYPOGRAPHY.labelSm,
        RADIUS_SEMANTIC.control,
        TRANSITION.colors,
        FOCUS_RING.default,

        // ── hover ─────────────────────────────────────────────────────────
        "hover:bg-neutral-100 hover:text-neutral-900",

        // ── selected ──────────────────────────────────────────────────────
        // Un velo del primario apenas visible: basta para decir "estás
        // aquí" sin que el item activo se convierta en un botón.
        "data-[selected=true]:bg-primary-main/8",
        "data-[selected=true]:text-primary-main",
        "data-[selected=true]:hover:bg-primary-main/12",
        "data-[selected=true]:hover:text-primary-main",

        // ── highlighted: padre con una página hija activa ─────────────────
        "data-[highlighted=true]:text-neutral-900",

        // ── disabled ──────────────────────────────────────────────────────
        "disabled:pointer-events-none disabled:bg-transparent disabled:text-neutral-400",
        "aria-disabled:pointer-events-none aria-disabled:bg-transparent aria-disabled:text-neutral-400",
    ],
    {
        variants: {
            // ── Nivel jerárquico: hoy se diferencian solo por la sangría,
            // que pone la lista del submenú ─────────────────────────────
            level: {
                secondary: "",
                tertiary: "",
            },

            // ── Tamaño: solo alto, la tipografía es la misma siempre. `md` es
            // el alto de fila del menú (`SIDEBAR.itemHeight`) ──────────────
            size: {
                sm: CONTROL_SIZE.sm.heightClass,
                md: SIDEBAR.itemHeightClass,
                lg: CONTROL_SIZE.lg.heightClass,
            },

            // ── Modo riel: cuadro de 36 alineado con el icono, ver arriba.
            // Pisa el ancho y el relleno de la base; el `cn` del componente
            // deja solo la última de cada pareja ──────────────────────────
            rail: {
                true: "ml-0.5 w-9 px-2.5",
                false: "",
            },
        },

        defaultVariants: { level: "secondary", size: "md", rail: false },
    }
);


/**
 * Icono del item.
 *
 * Más claro que la etiqueta en reposo, para que el ojo lea primero la palabra;
 * se oscurece con ella al pasar por encima o al estar seleccionado.
 */
export const sidebarButtonIconVariants = cva([
    "shrink-0 text-neutral-500",
    TRANSITION.colors,
    "group-hover:text-neutral-700",
    "group-data-[selected=true]:text-primary-main",
    "group-data-[highlighted=true]:text-neutral-800",
    "group-disabled:text-neutral-400 group-aria-disabled:text-neutral-400",
]);


/** Etiqueta. `min-w-0` deja que se recorte dentro del flex en vez de empujar. */
export const sidebarButtonLabelVariants = cva(["min-w-0 truncate"]);


/** Zona derecha: insignia "Nuevo" y el chevron del acordeón. */
export const sidebarButtonTrailingVariants = cva([
    "ml-auto flex shrink-0 items-center",
    SPACING_CLASS.gap.sm,
]);


/** Insignia "Nuevo" — la misma receta que cualquier otro contador del sistema. */
export const sidebarButtonBadgeVariants = cva([
    "inline-flex items-center justify-center",
    BADGE_SIZE.xs.heightClass,
    BADGE_SIZE.xs.paddingXClass,
    BADGE_SIZE.xs.typographyClass,
    RADIUS_FULL_CLASS,
    "bg-primary-main text-white",
]);


/**
 * Chevron del acordeón.
 *
 * Apunta abajo cerrado y gira hacia arriba al abrir, siguiendo al submenú que
 * se despliega. Va apagado para no competir con la etiqueta.
 *
 * La lista de la transición nombra `rotate` y no `transform`: en Tailwind v4
 * `rotate-180` escribe la propiedad `rotate`, y sin nombrarla el giro sería
 * instantáneo. Ver la trampa 4 de `docs/tailwind.md`.
 */
export const sidebarButtonChevronVariants = cva(
    [
        "text-neutral-400 group-hover:text-neutral-600",
        "transition-[rotate,color] duration-200 ease-out",
        "motion-reduce:transition-none",
    ],
    {
        variants: {
            expanded: {
                true: "rotate-180",
                false: "rotate-0",
            },
        },
        defaultVariants: { expanded: false },
    }
);
