"use client";

import { messages } from "@/messages";

import { UserFormLayout } from "../components";
import { useCreateUser } from "../hooks";
import { EMPTY_USER_FORM_VALUES } from "../libs";


/**
 * Pantalla de alta de usuario. Arranca vacía y al guardar crea el usuario y
 * vuelve a la lista; todo lo demás lo comparte con la edición.
 */
export default function CreateUser() {
    const createUser = useCreateUser();

    return (
        <UserFormLayout
            formMessages={messages.users.create}
            mode="create"
            defaultValues={EMPTY_USER_FORM_VALUES}
            onSave={createUser.mutate}
            isSaving={createUser.isPending}
        />
    );
}
