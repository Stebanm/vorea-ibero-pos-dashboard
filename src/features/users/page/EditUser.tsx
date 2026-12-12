"use client";

import { notFound } from "next/navigation";
import * as React from "react";

import { useRoleAccess } from "@/hooks";
import { formatMessage, messages } from "@/messages";
import { useAuthStore } from "@/store";

import { UserFormLayout } from "../components";
import { useUpdateUser, useUserDetail } from "../hooks";
import type { UserList } from "../interfaces";
import { formatUserFullName } from "../libs";
import { toUserFormValues } from "../mappers";


interface EditUserProps {
    userId: string;
}


/**
 * Pantalla de edición de usuario: el formulario del alta, arrancado con el
 * usuario cargado. La ruta ya comprobó en el servidor que existe; el
 * `notFound` de aquí cubre que lo borren mientras la pantalla está abierta.
 */
export default function EditUser({ userId }: EditUserProps) {
    const user = useUserDetail(userId);

    if (!user) notFound();

    return <EditUserForm user={user} />;
}


function EditUserForm({ user }: { user: UserList }) {
    // Se congela tal como llegó. Si la caché se refresca mientras se edita, el
    // formulario no cambia, y lo que se envía se sigue comparando contra lo
    // mismo que vio la persona al abrirlo.
    const [initialValues] = React.useState(() => toUserFormValues(user));

    const updateUser = useUpdateUser(user.id, initialValues);

    // La sesión vive en localStorage: hasta leerla se responde como el
    // servidor, sin el campo de la contraseña actual, para que la hidratación
    // pinte lo mismo que llegó en el HTML.
    const { isReady } = useRoleAccess();
    const sessionUserId = useAuthStore((state) => state.user?.userId);
    const isSelf = isReady && sessionUserId === user.id;

    return (
        <UserFormLayout
            formMessages={{
                ...messages.users.edit,
                subtitle: formatMessage(messages.users.edit.subtitle, {
                    name: formatUserFullName(user) || user.userName,
                }),
            }}
            defaultValues={initialValues}
            onSave={updateUser.mutate}
            isSaving={updateUser.isPending}
            requireChanges
            mode="edit"
            isSelf={isSelf}
            user={user}
        />
    );
}
