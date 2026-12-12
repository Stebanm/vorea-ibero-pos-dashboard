"use client";

import { useRouter } from "next/navigation";
import React from "react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useHttpClient } from "@/context";
import type { ApiEnvelope } from "@/interfaces";
import { messages } from "@/messages";

import type { UserFormValues } from "../interfaces";
import { USERS_LIST_HREF } from "../libs";
import { toUserEditPlan } from "../mappers";
import { createUsersService, resolveUserRolId, userKeys } from "../services";


/**
 * Edición de un usuario.
 *
 * El backend reparte la edición en cuatro rutas —datos, rol y sucursal,
 * contraseña y estado— y la pantalla tiene un solo botón, así que aquí se
 * llama solo a las que tienen algo que guardar, una detrás de otra.
 *
 * Recibe los valores con los que se abrió el formulario porque qué cambió se
 * decide contra lo que vio la persona, no contra una caché que pudo
 * refrescarse mientras editaba.
 */
export function useUpdateUser(userId: string, initialValues: UserFormValues) {
    const http = useHttpClient();
    const queryClient = useQueryClient();
    const router = useRouter();

    const service = React.useMemo(() => createUsersService(http), [http]);

    return useMutation({
        mutationFn: async (values: UserFormValues): Promise<ApiEnvelope<null> | null> => {
            const plan = toUserEditPlan(userId, values, initialValues);

            // El rol se resuelve antes de escribir nada: si el catálogo falla,
            // mejor que no se haya guardado la mitad.
            const rolId = plan.reassign
                ? await resolveUserRolId(queryClient, service, plan.reassign.role)
                : null;

            const envelopes: ApiEnvelope<null>[] = [];

            if (plan.update) envelopes.push(await service.update(plan.update));

            if (plan.reassign && rolId) {
                envelopes.push(await service.reassign({ userId, rolId, branchId: plan.reassign.branchId }));
            }

            if (plan.password) envelopes.push(await service.changePassword(plan.password));

            // El estado va al final porque la ruta lo alterna. Si algo de lo
            // anterior falla, se corta antes de llegar aquí y reintentar es
            // seguro: datos, rol y contraseña dejan lo mismo si se repiten, el
            // estado volvería a cambiar.
            if (plan.toggleStatus) envelopes.push(await service.toggleStatus(userId));

            const last = envelopes.at(-1);

            if (!last) return null;

            // Con una sola ruta, su propio mensaje. Con varias, cada una
            // cuenta solo lo suyo, así que el aviso dice que se guardó todo.
            return envelopes.length === 1 ? last : { ...last, message: messages.users.edit.saved };
        },

        onSuccess: () => {
            router.push(USERS_LIST_HREF);
        },

        // También si falla: lo que se guardó antes del error ya está en el
        // backend, y el listado y este detalle tienen que enterarse.
        onSettled: () => {
            void queryClient.invalidateQueries({ queryKey: userKeys.all });
        },

        meta: { alertOnSuccess: true, loadingMessage: messages.users.pending.update },
    });
}
