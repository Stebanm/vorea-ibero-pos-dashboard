"use client";

import React from "react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useHttpClient } from "@/context";
import { messages } from "@/messages";

import { createUsersService, userKeys } from "../services";


/**
 * Baja definitiva de un usuario (HU18). El aviso de éxito es el mensaje del
 * sobre y el de error lo pone el `MutationCache`, así que la pantalla solo
 * decide cuándo cerrar el diálogo.
 *
 * El backend es quien decide si se puede borrar: con historial responde 1218
 * y sugiere desactivarlo, y a uno mismo no se puede eliminar (1219).
 */
export function useDeleteUser() {
    const http = useHttpClient();
    const queryClient = useQueryClient();

    const service = React.useMemo(() => createUsersService(http), [http]);

    return useMutation({
        mutationFn: (userId: string) => service.delete(userId),

        onSuccess: (_response, userId) => {
            // Todas las páginas del listado, porque cambia el total.
            void queryClient.invalidateQueries({ queryKey: userKeys.lists() });

            // El detalle se quita en vez de refrescarse: volver a pedirlo
            // solo traería un usuario que ya no existe.
            queryClient.removeQueries({ queryKey: userKeys.detail(userId) });
        },

        meta: { alertOnSuccess: true, loadingMessage: messages.users.pending.delete },
    });
}
