"use client";

import { useRouter } from "next/navigation";
import React from "react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useHttpClient } from "@/context";
import { messages } from "@/messages";

import type { UserFormValues } from "../interfaces";
import { USERS_LIST_HREF } from "../libs";
import { toCreateUserParams } from "../mappers";
import { createUsersService, resolveUserRolId, userKeys } from "../services";


/**
 * Alta de un usuario. Recibe el formulario tal cual y lo convierte aquí, así la
 * pantalla no sabe cómo espera el backend el cuerpo.
 *
 * El formulario elige el rol por nombre y el backend pide su `rolId`, así que
 * antes de enviar se busca en el catálogo `GET rol`. La primera alta lo pide y
 * las siguientes lo leen de la caché: los roles no cambian con la pestaña
 * abierta.
 *
 * El aviso de éxito es el mensaje del sobre y el de error lo pone el
 * `MutationCache`, también si falla el catálogo. Si el alta falla no se navega:
 * la persona se queda con su borrador para corregirlo.
 */
export function useCreateUser() {
    const http = useHttpClient();
    const queryClient = useQueryClient();
    const router = useRouter();

    const service = React.useMemo(() => createUsersService(http), [http]);

    return useMutation({
        mutationFn: async (values: UserFormValues) => {
            const rolId = await resolveUserRolId(queryClient, service, values.role);

            return service.create(toCreateUserParams(values, rolId));
        },

        onSuccess: () => {
            // Todas las páginas del listado: el usuario nuevo puede caer en
            // cualquiera según el orden.
            void queryClient.invalidateQueries({ queryKey: userKeys.lists() });

            router.push(USERS_LIST_HREF);
        },

        meta: { alertOnSuccess: true, loadingMessage: messages.users.pending.create },
    });
}
