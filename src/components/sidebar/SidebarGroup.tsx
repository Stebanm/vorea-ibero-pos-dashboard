// ── Sección del Sidebar (primer nivel) ──────────────────────────────────────
// Sin cabecera visible: las secciones se separan con una línea y el nombre
// queda como etiqueta accesible de la lista. Con cinco entradas, un rótulo
// por grupo y su plegado añadían más lectura que orientación.

import type { SidebarGroupProps } from "@/interfaces";

import {
    sidebarGroupListVariants,
    sidebarGroupSeparatorVariants,
} from "./sidebar-group.style";


export default function SidebarGroup({
    label,
    showSeparator = false,
    children,
}: SidebarGroupProps) {
    return (
        <div>
            {showSeparator && (
                <div
                    aria-hidden="true"
                    className={sidebarGroupSeparatorVariants()}
                />
            )}

            <ul aria-label={label} className={sidebarGroupListVariants()}>
                {children}
            </ul>
        </div>
    );
};
