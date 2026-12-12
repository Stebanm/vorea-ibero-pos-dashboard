"use client";

import React from "react";

import { useAuthStore } from "@/store";
import { buildRoleMenu, canAccessPath, getRoleHomeHref, resolveRoleCode } from "@/utils";


function subscribeToHydration(onChange: () => void) {
    return useAuthStore.persist.onFinishHydration(onChange);
}

const isStoreHydrated = () => useAuthStore.persist.hasHydrated();

// En el servidor no hay localStorage, así que todavía no se sabe quién es.
const isHydratedOnServer = () => false;


/**
 * El rol de la sesión y lo que puede hacer con él: su menú, su página de inicio
 * y si una ruta le corresponde.
 *
 * El usuario vive en localStorage, así que en el servidor y en el primer
 * render del cliente todavía no existe. `isReady` avisa cuándo ya se leyó: sin
 * esa espera el guard vería un usuario sin rol y lo sacaría de una página a la
 * que sí tiene acceso.
 */
export function useRoleAccess() {
    const isReady = React.useSyncExternalStore(
        subscribeToHydration,
        isStoreHydrated,
        isHydratedOnServer,
    );

    const user = useAuthStore((state) => state.user);

    // Hasta leer la sesión se responde como el servidor, sin rol: así el primer
    // render del cliente pinta lo mismo que llegó en el HTML y React no se queja
    // al hidratar. El menú aparece en el render siguiente.
    const role = isReady ? resolveRoleCode(user?.rolCode) : null;

    return {
        isReady,
        hasSession: isReady && user !== null,
        role,
        menu: buildRoleMenu(role),
        homeHref: role === null ? null : getRoleHomeHref(role),
        canAccess: (pathname: string) => canAccessPath(role, pathname),
    };
}
