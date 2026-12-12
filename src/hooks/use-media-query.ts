"use client";

/**
 * Media query desde JavaScript
 *
 * Para cuando el ancho no cambia solo el aspecto sino la estructura: un panel
 * que en escritorio vive en la página y en el celular es una hoja con su propio
 * foco y su capa. Eso no se resuelve con clases, porque son dos árboles.
 *
 * El número sale de `BREAKPOINT` en `@/tokens`; una media query escrita a mano
 * aquí se desincronizaría del CSS al primer cambio.
 *
 *     const isWide = useMediaQuery(`(min-width: ${BREAKPOINT.lg}px)`);
 */

import * as React from "react";


/**
 * @param query Media query completa, con paréntesis.
 * @param serverValue Lo que se asume antes de hidratar. Por defecto `false`: la
 *   versión de pantalla pequeña es la que menos se rompe si resulta equivocada.
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
    const subscribe = React.useCallback(
        (onStoreChange: () => void) => {
            const mediaQuery = window.matchMedia(query);
            mediaQuery.addEventListener("change", onStoreChange);

            return () => mediaQuery.removeEventListener("change", onStoreChange);
        },
        [query],
    );

    return React.useSyncExternalStore(
        subscribe,
        () => window.matchMedia(query).matches,
        () => serverValue,
    );
};
