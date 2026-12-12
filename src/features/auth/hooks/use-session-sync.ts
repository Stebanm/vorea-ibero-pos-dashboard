"use client";

import React from "react";

import { useAuthStore } from "@/store";
import type { UserData } from "@/interfaces";
import {
  DEFAULT_HOME_HREF,
  LOGIN_HREF,
  SESSION_STORAGE_KEY,
  resolveRoleCode,
  resolveRoleLandingHref,
} from "@/utils";


/** Campos cuyo cambio invalida los datos y permisos de la pantalla actual. */
function sessionContext(user: UserData | null | undefined): string | null {
  if (!user) return null;

  return JSON.stringify([user.tenantId, user.userId, user.branchId, user.rolCode, user.rolScope]);
}

/** Cambia de documento antes de publicar una identidad distinta en el store. */
async function followStoredSession(onRedirect: () => void): Promise<void> {
  const storage = useAuthStore.persist.getOptions().storage;
  if (!storage) return;

  let nextUser: UserData | null;
  try {
    const stored = await storage.getItem(SESSION_STORAGE_KEY);
    nextUser = stored?.state?.user ?? null;
  } catch {
    // Una lectura fallida no prueba que la sesión se haya eliminado. Conserva
    // el estado actual, igual que la rehidratación de persist ante un error.
    return;
  }
  const currentUser = useAuthStore.getState().user;
  const isOnLogin = window.location.pathname === LOGIN_HREF;

  // Comparar antes de rehidratar: publicar el usuario nuevo en este documento
  // lo mezclaría con la caché, la sucursal y los formularios del anterior.
  const contextChanged = sessionContext(currentUser) !== sessionContext(nextUser);
  if (contextChanged || (nextUser === null && !isOnLogin) || (nextUser !== null && isOnLogin)) {
    onRedirect();
    const from = isOnLogin
      ? DEFAULT_HOME_HREF
      : window.location.pathname + window.location.search;
    window.location.replace(nextUser === null
      ? LOGIN_HREF
      : resolveRoleLandingHref(resolveRoleCode(nextUser.rolCode), from));
    return;
  }

  // Una renovación de la misma identidad solo actualiza las fechas.
  await useAuthStore.persist.rehydrate();
}


/**
 * Mantiene la sesión igual en todas las pestañas y en el historial.
 *
 * Las pestañas comparten el `localStorage` pero no la memoria: sin esto, la
 * que no cerró sesión seguiría enseñando al usuario hasta recargar, y la que
 * no renovó el token lo renovaría otra vez con su fecha vieja. El evento
 * `storage` solo llega a las otras pestañas, nunca a la que escribió.
 *
 * El botón "atrás" tiene el mismo problema dentro de una pestaña. El navegador
 * guarda la página entera en la bfcache y la restaura sin pedirla: no pasa por
 * el proxy ni vuelve a montar nada, así que tras cerrar sesión enseñaría los
 * datos de la pantalla anterior sin cookies. `pageshow` con `persisted` es el
 * único aviso de que eso acaba de pasar.
 */
export function useSessionSync() {
  const [isRedirecting, setIsRedirecting] = React.useState(false);

  React.useEffect(() => {
    let redirecting = false;
    const follow = () => {
      if (redirecting) return;
      void followStoredSession(() => {
        redirecting = true;
        setIsRedirecting(true);
      });
    };

    const onStorage = (event: StorageEvent) => {
      // `key` llega a `null` cuando se vacía el almacenamiento entero.
      if (event.key !== null && event.key !== SESSION_STORAGE_KEY) return;

      follow();
    };

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) follow();
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onPageShow);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  return isRedirecting;
}
