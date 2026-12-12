"use client";

import React from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { collectMenuHrefs, getActiveMenuUrl } from "@/utils";
import { useSidebarLayout } from "@/context";
import { useRoleAccess } from "@/hooks";
import { CONTROL_SIZE, ICON_TOKENS } from "@/tokens";
import { cn } from "@/lib/utils";
import { messages } from "@/messages";

import SidebarAccount from "./SidebarAccount";
import SidebarGroup from "./SidebarGroup";
import SidebarNavItem from "./SidebarNavItem";
import {
    sidebarExpandButtonMotion,
    sidebarRevealMotion,
    useSidebarWidthStyle,
} from "./sidebar.motion";
import {
    sidebarExpandButtonVariants,
    sidebarHeaderActionsVariants,
    sidebarHeaderVariants,
    sidebarIconButtonVariants,
    sidebarLogoMarkVariants,
    sidebarLogoVariants,
    sidebarNavVariants,
    sidebarOverlayVariants,
    sidebarVariants,
    sidebarWordmarkVariants,
} from "./sidebar.style";


/**
 * Lado del logotipo.
 *
 * No sale de `ICON_SIZE`: es una marca, no un icono de interfaz. La escala de
 * iconos dimensiona glifos que acompañan a un texto, y aquí el glifo ES el
 * texto.
 */
const LOGO_SIZE = 28;


export default function Sidebar() {
    const pathname = usePathname();
    const prefersReducedMotion = useReducedMotion();
    // El menú es el árbol local filtrado por el rol de la sesión; mientras se
    // lee la sesión llega vacío y el panel se pinta sin entradas.
    const { menu, homeHref } = useRoleAccess();

    const {
        isRail,
        isDesktop,
        isMobileOpen,
        sidebarWidth,
        toggleCollapsed,
        closeMobile,
    } = useSidebarLayout();

    const widthStyle = useSidebarWidthStyle(sidebarWidth);
    const reveal = sidebarRevealMotion(prefersReducedMotion);

    const activeUrl = getActiveMenuUrl(pathname, collectMenuHrefs(menu));
    // Cierra el drawer móvil al cambiar de ruta
    React.useEffect(() => {
        closeMobile();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname]);

    // Escape cierra el drawer móvil
    React.useEffect(() => {
        if (!isMobileOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") closeMobile();
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isMobileOpen, closeMobile]);

    return (
        <>
            {isMobileOpen && (
                <div
                    onClick={closeMobile}
                    aria-hidden="true"
                    className={sidebarOverlayVariants()}
                />
            )}

            <motion.aside
                // Fuera de pantalla en móvil: se saca del orden de tabulación.
                inert={!isDesktop && !isMobileOpen}
                style={widthStyle}
                className={sidebarVariants({ open: isMobileOpen })}
            >
                {/* ── Encabezado ─────────────────────────────────────────── */}
                <div className={sidebarHeaderVariants()}>
                    <Link
                        href={homeHref ?? "/"}
                        aria-label={messages.navigation.sidebar.home}
                        className={sidebarLogoVariants()}
                    >
                        <span className={sidebarLogoMarkVariants()}>
                            <ICON_TOKENS.FLAME
                                size={LOGO_SIZE}
                                aria-hidden="true"
                                fill="var(--color-primary-main)"
                                stroke="var(--color-primary-main)"
                            />
                        </span>

                        <AnimatePresence initial={false}>
                            {!isRail && (
                                <motion.span key="wordmark" {...reveal} className={sidebarWordmarkVariants()}>
                                    {messages.navigation.app.name}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </Link>

                    <AnimatePresence initial={false}>
                        {!isRail && (
                            <motion.div key="actions" {...reveal} className={sidebarHeaderActionsVariants()}>
                                {/* Colapsar (escritorio) */}
                                <button
                                    type="button"
                                    onClick={toggleCollapsed}
                                    aria-label={messages.navigation.sidebar.collapse}
                                    className={cn(sidebarIconButtonVariants(), "hidden md:flex")}
                                >
                                    <ICON_TOKENS.PANEL_RIGHT_OPEN
                                        size={CONTROL_SIZE.sm.iconSize}
                                        aria-hidden="true"
                                    />
                                </button>

                                {/* Cerrar drawer (móvil) */}
                                <button
                                    type="button"
                                    onClick={closeMobile}
                                    aria-label={messages.navigation.sidebar.close}
                                    className={cn(sidebarIconButtonVariants(), "md:hidden")}
                                >
                                    <ICON_TOKENS.CLOSE
                                        size={CONTROL_SIZE.sm.iconSize}
                                        aria-hidden="true"
                                    />
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* ── Navegación ─────────────────────────────────────────── */}
                <nav
                    aria-label={messages.navigation.sidebar.primaryNav}
                    className={sidebarNavVariants()}
                >
                    <SidebarGroup>
                        {menu.map((item) => (
                            <SidebarNavItem
                                key={item.id}
                                item={item}
                                activeUrl={activeUrl}
                            />
                        ))}
                    </SidebarGroup>
                </nav>

                {/* ── Cuenta ─────────────────────────────────────────────── */}
                <SidebarAccount />

                {/* Expandir — mitad afuera del borde, a la altura del logo */}
                <AnimatePresence initial={false}>
                    {isRail && (
                        <motion.button
                            key="expand"
                            type="button"
                            onClick={toggleCollapsed}
                            aria-label={messages.navigation.sidebar.expand}
                            {...sidebarExpandButtonMotion(prefersReducedMotion)}
                            className={sidebarExpandButtonVariants()}
                        >
                            <ICON_TOKENS.PANEL_RIGHT_CLOSE
                                size={CONTROL_SIZE.xs.iconSize}
                                aria-hidden="true"
                            />
                        </motion.button>
                    )}
                </AnimatePresence>
            </motion.aside>
        </>
    );
};
