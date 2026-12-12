"use client";

import React from "react";

import { useSuspenseQuery } from "@tanstack/react-query";

import { useHttpClient } from "@/context";

import { createUsersService, userDetailQueryOptions } from "../services";


/**
 * Un usuario para editarlo, o `null` si no existe.
 *
 * Es de suspenso porque la ruta ya lo dejó en la caché desde el servidor: el
 * formulario arranca con él en el primer render, sin un estado de carga.
 */
export function useUserDetail(userId: string) {
    const http = useHttpClient();

    const service = React.useMemo(() => createUsersService(http), [http]);

    return useSuspenseQuery(userDetailQueryOptions(service, userId)).data;
}
