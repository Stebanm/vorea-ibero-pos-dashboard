import type { ReactNode } from "react";

import type { VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";

import { sidebarButtonVariants } from "@/components";
import type { MenuItem } from "../auth/role.interfaces";


/* ── SidebarButton ─────────────────────────────────────────────────────────── */

/** Nivel jerárquico: item con icono o sub-item de solo texto. */
export type SidebarButtonLevel = NonNullable<
    VariantProps<typeof sidebarButtonVariants>["level"]
>;

/**
 * Escalón del item: solo cambia el alto. `md` (36px) es el de
 * `SIDEBAR.itemHeight` y el que usan items y sub-items por igual; `sm` y `lg`
 * son los de `CONTROL_SIZE`.
 */
export type SidebarButtonSize = NonNullable<
    VariantProps<typeof sidebarButtonVariants>["size"]
>;


export interface SidebarButtonProps {
    label: string;
    icon?: LucideIcon | undefined;
    /** Presente → se renderiza como `<Link>`. Ausente → como `<button>`. */
    href?: string | undefined;
    level?: SidebarButtonLevel | undefined;
    size?: SidebarButtonSize | undefined;
    /** La ruta de este item es la ruta actual. */
    selected?: boolean | undefined;
    /** Alguna de sus páginas hijas es la ruta actual. */
    highlighted?: boolean | undefined;
    /** Muestra el chevron que indica que el item agrupa más menús. */
    expandable?: boolean | undefined;
    expanded?: boolean | undefined;
    disabled?: boolean | undefined;
    isNew?: boolean | undefined;
    onClick?: (() => void) | undefined;
    className?: string | undefined;
    "aria-controls"?: string | undefined;
};


/* ── SidebarNavItem ────────────────────────────────────────────────────────── */

export interface SidebarNavItemProps {
    item: MenuItem;
    /** Url del menú que corresponde a la ruta actual (la más específica). */
    activeUrl: string | null;
};


/* ── SidebarGroup ──────────────────────────────────────────────────────────── */

export interface SidebarGroupProps {
    /**
     * Nombre accesible de la lista: el título ya no se pinta. Se omite cuando
     * la lista es todo el menú, porque la `<nav>` que la envuelve ya la nombra.
     */
    label?: string | undefined;
    /** Línea sobre la sección; la llevan todas menos la primera. */
    showSeparator?: boolean;
    children: ReactNode;
};
