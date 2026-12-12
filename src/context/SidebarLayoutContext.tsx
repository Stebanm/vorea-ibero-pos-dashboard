"use client";

import React from "react";

import { animate, useMotionValue, useReducedMotion, type MotionValue } from "framer-motion";

import { DURATION, SIDEBAR } from "@/tokens";

interface SidebarLayoutContextValue {
    isCollapsed: boolean;
    /**
     * Ancho del sidebar en escritorio, en píxeles y animado. Lo leen a la vez
     * el panel y el relleno del contenido, así los dos se mueven en el mismo
     * fotograma y nunca queda un hueco ni un solape entre ellos.
     */
    sidebarWidth: MotionValue<number>;
    toggleCollapsed: () => void;
    expandSidebar: () => void;
    isMobileOpen: boolean;
    toggleMobileOpen: () => void;
    closeMobile: () => void;
    /** ≥768px. El colapso sólo existe en desktop; en móvil el sidebar es un drawer. */
    isDesktop: boolean;
    /**
     * Modo riel: sidebar reducido a iconos. Es `isCollapsed` acotado a desktop,
     * para que el drawer móvil nunca herede el estado colapsado.
     */
    isRail: boolean;
};


const SidebarLayoutContext = React.createContext<SidebarLayoutContextValue | undefined>(undefined);

const DESKTOP_MEDIA_QUERY = "(min-width: 768px)";

/**
 * Muelle sin rebote para el ancho. Se para con suavidad, como un panel que se
 * desliza, y si se pulsa otra vez a mitad de camino conserva la velocidad y da
 * la vuelta sin tirón, cosa que una transición CSS no hace: esa vuelve a
 * empezar desde cero.
 */
const WIDTH_TRANSITION = {
    type: "spring",
    duration: DURATION.slow / 1000,
    bounce: 0,
} as const;

function subscribeToDesktop(onStoreChange: () => void) {
    const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
    mediaQuery.addEventListener("change", onStoreChange);

    return () => mediaQuery.removeEventListener("change", onStoreChange);
};

function useIsDesktop(): boolean {
    return React.useSyncExternalStore(
        subscribeToDesktop,
        () => window.matchMedia(DESKTOP_MEDIA_QUERY).matches,
        () => false, // En el servidor asumimos móvil: el drawer arranca cerrado.
    );
};


export function SidebarLayoutProvider({ children }: { children: React.ReactNode }) {
    const [isCollapsed, setIsCollapsed] = React.useState<boolean>(false);
    const [isMobileOpen, setIsMobileOpen] = React.useState<boolean>(false);

    const isDesktop = useIsDesktop();
    const prefersReducedMotion = useReducedMotion();

    // Arranca desplegado igual que `isCollapsed`, así el servidor pinta el
    // mismo ancho que el cliente y no hay animación al cargar.
    const sidebarWidth = useMotionValue<number>(SIDEBAR.width);

    React.useEffect(() => {
        const controls = animate(
            sidebarWidth,
            isCollapsed ? SIDEBAR.railWidth : SIDEBAR.width,
            prefersReducedMotion ? { duration: 0 } : WIDTH_TRANSITION
        );

        return () => controls.stop();
    }, [isCollapsed, prefersReducedMotion, sidebarWidth]);

    const value = React.useMemo<SidebarLayoutContextValue>(
        () => ({
            isCollapsed,
            sidebarWidth,
            isMobileOpen,
            isDesktop,
            isRail: isCollapsed && isDesktop,
            toggleCollapsed: () => setIsCollapsed((prev: boolean) => !prev),
            expandSidebar: () => setIsCollapsed(false),
            toggleMobileOpen: () => setIsMobileOpen((prev: boolean) => !prev),
            closeMobile: () => setIsMobileOpen(false),
        }),
        [isCollapsed, isMobileOpen, isDesktop, sidebarWidth]
    );

    return (
        <SidebarLayoutContext.Provider value={value}>
            {children}
        </SidebarLayoutContext.Provider>
    );
};


export function useSidebarLayout() {
    const context = React.useContext(SidebarLayoutContext);

    if (!context) {
        throw new Error("useSidebarLayout debe usarse dentro de <SidebarLayoutProvider>");
    };

    return context;
};
