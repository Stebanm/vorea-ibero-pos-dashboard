"use client";

import React from "react";

/**
 * La hora actual, refrescada cada medio minuto mientras haga falta.
 *
 * Un solo intervalo por listado y no uno por tarjeta: así todos los "hace N
 * minutos" cambian a la vez y no se desfasan entre ellos. Con `enabled` en
 * falso —ninguna orden esperando— el intervalo no existe y la pantalla no se
 * vuelve a pintar para nada. Lo usan la caja y la página de órdenes.
 */


/**
 * Medio minuto: el texto cambia de minuto en minuto, y así llega tarde como
 * mucho 30 segundos sin pintar la pantalla cada segundo.
 */
const TICK_MS = 30_000;


export function useNow(enabled: boolean): number {
    const [now, setNow] = React.useState(() => Date.now());

    React.useEffect(() => {
        if (!enabled) return;

        const id = window.setInterval(() => setNow(Date.now()), TICK_MS);

        return () => window.clearInterval(id);
    }, [enabled]);

    return now;
}
