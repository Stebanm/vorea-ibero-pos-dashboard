"use client";

import React from "react";

import { usePathname, useRouter } from "next/navigation";

import { useLogout } from "@/features/auth/hooks";
import { useRoleAccess } from "@/hooks";
import { useBranch } from "@/context";
import type { RoleGuardProps } from "@/interfaces";
import { messages } from "@/messages";

import Alert from "../alerts/Alert";
import GenericButton from "../buttons/GenericButton";


const texts = messages.navigation.access;


/**
 * Deja pintar la pantalla solo si le corresponde al rol de la sesión.
 *
 * Si no le toca, se lleva a la persona a su inicio sin montar el contenido
 * cliente. Las precargas del servidor se ejecutan por separado: este guard
 * organiza la navegación y no sustituye los permisos de la API.
 */
export default function RoleGuard({ children }: RoleGuardProps) {
    const pathname = usePathname();
    const router = useRouter();
    const { isReady, hasSession, role, homeHref, canAccess } = useRoleAccess();
    const { hasBranchAccess } = useBranch();
    const { mutate: logout, isPending: isLoggingOut } = useLogout();

    const isAllowed = canAccess(pathname);
    const shouldRedirect = hasSession && !isAllowed && homeHref !== null;

    React.useEffect(() => {
        if (shouldRedirect) router.replace(homeHref);
    }, [shouldRedirect, homeHref, pathname, router]);

    // Hasta leer la sesión no se sabe quién es: mejor un instante en blanco que
    // montar una pantalla prohibida y desmontarla enseguida.
    if (!isReady || !hasSession || shouldRedirect) return null;

    if (role === null || !hasBranchAccess) {
        return (
            <Alert
                tone="warning"
                title={role === null ? texts.noPagesTitle : texts.noBranchTitle}
                description={role === null ? texts.noPagesDescription : texts.noBranchDescription}
                // Cerrarlo dejaría la pantalla vacía y sin salida.
                dismissible={false}
                actions={
                    <GenericButton
                        type="button"
                        variant="primary"
                        size="sm"
                        label={messages.navigation.account.logout}
                        disabled={isLoggingOut}
                        onClick={() => logout()}
                    />
                }
            />
        );
    }

    return <>{children}</>;
}
