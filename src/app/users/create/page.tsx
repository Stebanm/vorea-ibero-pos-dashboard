import type { Metadata } from "next";

import { messages } from "@/messages";

import CreateUser from "@/features/users/page/CreateUser";

export const metadata: Metadata = messages.users.metadata.create;


/**
 * Ruta del alta de usuario. No precarga nada: el formulario parte vacío y los
 * roles y sexos son listas fijas del cliente.
 */
export default function CreateUserPage() {
    return <CreateUser />;
}
