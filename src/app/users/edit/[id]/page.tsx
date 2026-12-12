import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";

import { messages } from "@/messages";

import EditUser from "@/features/users/page/EditUser";
import { createUsersService, userDetailQueryOptions } from "@/features/users/services";
import { isHttpError } from "@/lib/http";
import { createServerHttpClient } from "@/lib/http/server-http-client";
import { getQueryClient } from "@/lib/query/query-client";

export const metadata: Metadata = messages.users.metadata.edit;

interface EditUserPageProps {
    params: Promise<{ id: string }>;
}


/**
 * Ruta de la edición de usuario. El formulario arranca con el usuario, así que
 * se pide aquí y la pantalla lo encuentra en la caché; si no existe, la ruta
 * responde 404 antes de pintar nada. Mismo patrón que la edición de producto.
 */
export default async function EditUserPage({ params }: EditUserPageProps) {
    const { id: userId } = await params;

    const queryClient = getQueryClient();
    const http = await createServerHttpClient();

    // `fetchQuery` y no `prefetchQuery`: hace falta el usuario para decidir si
    // la página existe. Un 401 no dice nada del usuario, solo que el acceso
    // caducó, y el servidor no renueva; queda `undefined`, "sin comprobar", y
    // la pantalla lo pide en el navegador tras renovar.
    const user = await queryClient
        .fetchQuery(userDetailQueryOptions(createUsersService(http), userId))
        .catch((error: unknown) => {
            if (isHttpError(error) && error.isUnauthorized) return undefined;

            throw error;
        });

    if (user === null) notFound();

    // Sin comprobar, la pantalla intentaría pedirlo en el render del servidor
    // con el mismo acceso caducado. Dentro de un `Suspense` ese fallo se queda
    // en el límite y el navegador termina el render tras renovar.
    const screen = <EditUser userId={userId} />;

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            {user === undefined ? <Suspense>{screen}</Suspense> : screen}
        </HydrationBoundary>
    );
}
