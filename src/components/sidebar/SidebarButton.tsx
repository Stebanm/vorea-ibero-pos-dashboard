"use client";

// ── Botón de navegación exclusivo para el Sidebar ───────────────────────────
// Renderiza un <Link> cuando recibe `href` y un <button> cuando actúa como
// disparador de acordeón (`expandable`) — nunca uno dentro del otro.
//
// Dos niveles jerárquicos:
//   • secondary → item con icono (segundo nivel del menú).
//   • tertiary  → sub-item de sólo texto, sangrado hasta la etiqueta del padre.
//
// Estados: default, hover, selected, highlighted (padre con hijo activo)
// y disabled. "selected" es un velo suave del primario, sin indicador lateral.
//
// En modo riel el icono se queda donde está; la etiqueta y el chevron salen
// con un fundido mientras el panel encoge.

import Link from "next/link";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";

import { useSidebarLayout } from "@/context";
import type { SidebarButtonProps } from "@/interfaces";
import { cn } from "@/lib/utils";
import { ICON_SIZE, ICON_STROKE, ICON_STROKE_BY_SIZE } from "@/tokens";

import { sidebarRevealMotion } from "./sidebar.motion";
import {
    sidebarButtonBadgeVariants,
    sidebarButtonChevronVariants,
    sidebarButtonIconVariants,
    sidebarButtonLabelVariants,
    sidebarButtonTrailingVariants,
    sidebarButtonVariants,
} from "./sidebar-button.style";


/**
 * Lado del icono del item.
 *
 * Forma parte de la cadena horizontal: con él se centran los iconos en el
 * riel y se calcula la sangría de los sub-items (`ml-7` en
 * `sidebar-nav-item.style.ts`). Cambiarlo obliga a recalcular las dos cosas y
 * `SIDEBAR.railWidth`.
 *
 * Trazo fino: con la letra a 12/500, un icono a trazo 2 se ve más oscuro que
 * su propia etiqueta.
 */
const ITEM_ICON_SIZE = ICON_SIZE.md;
const ITEM_ICON_STROKE = ICON_STROKE.light;

const CHEVRON_SIZE = ICON_SIZE.sm;
const CHEVRON_STROKE = ICON_STROKE_BY_SIZE.sm;


export default function SidebarButton({
    label,
    icon: Icon,
    href,
    level = "secondary",
    size = "md",
    selected = false,
    highlighted = false,
    expandable = false,
    expanded = false,
    disabled = false,
    isNew = false,
    onClick,
    className,
    "aria-controls": ariaControls,
}: SidebarButtonProps) {
    const { isRail } = useSidebarLayout();
    const prefersReducedMotion = useReducedMotion();

    const reveal = sidebarRevealMotion(prefersReducedMotion);
    const hasTrailing = isNew || expandable;

    const content = (
        <>
            {Icon && (
                <Icon
                    size={ITEM_ICON_SIZE}
                    strokeWidth={ITEM_ICON_STROKE}
                    aria-hidden="true"
                    className={sidebarButtonIconVariants()}
                />
            )}

            <AnimatePresence initial={false}>
                {!isRail && (
                    <motion.span key="label" {...reveal} className={sidebarButtonLabelVariants()}>
                        {label}
                    </motion.span>
                )}

                {!isRail && hasTrailing && (
                    <motion.span key="trailing" {...reveal} className={sidebarButtonTrailingVariants()}>
                        {isNew && (
                            <span className={sidebarButtonBadgeVariants()}>Nuevo</span>
                        )}

                        {expandable && (
                            <ChevronDown
                                size={CHEVRON_SIZE}
                                strokeWidth={CHEVRON_STROKE}
                                aria-hidden="true"
                                className={sidebarButtonChevronVariants({ expanded })}
                            />
                        )}
                    </motion.span>
                )}
            </AnimatePresence>
        </>
    );

    const sharedProps = {
        className: cn(sidebarButtonVariants({ level, size, rail: isRail }), className),
        "data-selected": selected,
        "data-highlighted": highlighted,
        // En modo riel el label desaparece: se conserva como tooltip nativo y
        // como nombre accesible del control.
        title: isRail ? label : undefined,
        "aria-label": isRail ? label : undefined,
    };

    if (href) {
        return (
            <Link
                href={href}
                {...(onClick ? { onClick } : {})}
                aria-current={selected ? "page" : undefined}
                aria-disabled={disabled || undefined}
                tabIndex={disabled ? -1 : undefined}
                {...sharedProps}
            >
                {content}
            </Link>
        );
    };

    return (
        <button
            type="button"
            disabled={disabled}
            onClick={onClick}
            aria-expanded={expandable ? expanded : undefined}
            aria-controls={ariaControls}
            {...sharedProps}
        >
            {content}
        </button>
    );
};
