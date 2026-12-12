"use client";

// ── Cuenta en el pie del Sidebar ────────────────────────────────────────────
// Quién tiene la sesión abierta y el menú para cerrarla. Desplegado muestra
// avatar, nombre y usuario; en modo riel queda solo el avatar y el panel abre
// hacia la derecha con el nombre en su cabecera.

import { Menu } from "@base-ui/react/menu";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { EllipsisVertical, LogOut } from "lucide-react";

import { useSidebarLayout } from "@/context";
import { useLogout } from "@/features/auth/hooks";
import { formatMessage, messages } from "@/messages";
import { useAuthStore } from "@/store";
import { ICON_SIZE, ICON_STROKE, Z_INDEX_CLASS } from "@/tokens";
import { getInitials } from "@/utils";
import { cn } from "@/lib/utils";

import {
    Avatar,
    AvatarBadge,
    AvatarFallback,
    AvatarImage,
} from "../avatars/Avatar";
import { sidebarRevealMotion } from "./sidebar.motion";
import {
    sidebarAccountDetailsVariants,
    sidebarAccountMenuHeaderVariants,
    sidebarAccountMenuItemVariants,
    sidebarAccountMenuPopupVariants,
    sidebarAccountMenuSeparatorVariants,
    sidebarAccountMoreIconVariants,
    sidebarAccountNameVariants,
    sidebarAccountPlaceholderVariants,
    sidebarAccountTextVariants,
    sidebarAccountTriggerVariants,
    sidebarAccountUserNameVariants,
    sidebarAccountVariants,
} from "./sidebar-account.style";


/** Separación entre el disparador y el panel: la misma que el resto de menús. */
const MENU_OFFSET = 8;


export default function SidebarAccount() {
    const user = useAuthStore((state) => state.user);
    const { isRail } = useSidebarLayout();
    const { mutate: logout, isPending: isLoggingOut } = useLogout();
    const prefersReducedMotion = useReducedMotion();

    const reveal = sidebarRevealMotion(prefersReducedMotion);

    const userName = `${user?.firstName ?? ""} ${user?.firstLastName ?? ""}`.trim();
    const userAvatarUrl = "";

    return (
        <div className={sidebarAccountVariants()}>
            {/* Sin modal, como `FilterSelect`: bloquear el scroll de la página
                por un menú de una opción haría saltar la barra de
                desplazamiento al abrirlo. */}
            <Menu.Root modal={false}>
                <Menu.Trigger
                    // El nombre va en la etiqueta para que coincida con lo que
                    // se ve; en riel, donde solo queda el avatar, es lo único
                    // que lo nombra.
                    aria-label={
                        userName
                            ? formatMessage(messages.navigation.account.labelOf, { name: userName })
                            : messages.navigation.account.label
                    }
                    className={sidebarAccountTriggerVariants()}
                >
                    <Avatar size="sm">
                        <AvatarImage src={userAvatarUrl} alt="" />

                        <AvatarFallback>
                            {getInitials(userName)}
                        </AvatarFallback>

                        <AvatarBadge className="bg-success-main" />
                    </Avatar>

                    <AnimatePresence initial={false}>
                        {!isRail && (
                            <motion.span key="details" {...reveal} className={sidebarAccountDetailsVariants()}>
                                <span className={sidebarAccountTextVariants()}>
                                    {user ? (
                                        <>
                                            <span className={sidebarAccountNameVariants()}>
                                                {userName}
                                            </span>

                                            <span className={sidebarAccountUserNameVariants()}>
                                                {user.userName}
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <span aria-hidden="true" className={sidebarAccountPlaceholderVariants({ line: "name" })} />
                                            <span aria-hidden="true" className={sidebarAccountPlaceholderVariants({ line: "userName" })} />
                                        </>
                                    )}
                                </span>

                                <EllipsisVertical
                                    size={ICON_SIZE.sm}
                                    strokeWidth={ICON_STROKE.regular}
                                    aria-hidden="true"
                                    className={sidebarAccountMoreIconVariants()}
                                />
                            </motion.span>
                        )}
                    </AnimatePresence>
                </Menu.Trigger>

                <Menu.Portal>
                    <Menu.Positioner
                        sideOffset={MENU_OFFSET}
                        // Desplegado sube desde el pie; en riel no hay sitio
                        // arriba con el ancho del avatar y sale hacia el
                        // contenido, apoyado en el borde inferior.
                        side={isRail ? "right" : "top"}
                        align={isRail ? "end" : "start"}
                        className={cn("isolate outline-none", Z_INDEX_CLASS.dropdown)}
                    >
                        <Menu.Popup className={sidebarAccountMenuPopupVariants({ rail: isRail })}>
                            <Menu.Group>
                                {isRail && user && (
                                    <>
                                        <Menu.GroupLabel className={sidebarAccountMenuHeaderVariants()}>
                                            <span className={sidebarAccountNameVariants()}>
                                                {userName}
                                            </span>

                                            <span className={sidebarAccountUserNameVariants()}>
                                                {user.userName}
                                            </span>
                                        </Menu.GroupLabel>

                                        <Menu.Separator className={sidebarAccountMenuSeparatorVariants()} />
                                    </>
                                )}

                                <Menu.Item
                                    onClick={() => logout()}
                                    disabled={isLoggingOut}
                                    className={sidebarAccountMenuItemVariants()}
                                >
                                    <LogOut
                                        size={ICON_SIZE.md}
                                        strokeWidth={ICON_STROKE.regular}
                                        aria-hidden="true"
                                    />
                                    {messages.navigation.account.logout}
                                </Menu.Item>
                            </Menu.Group>
                        </Menu.Popup>
                    </Menu.Positioner>
                </Menu.Portal>
            </Menu.Root>
        </div>
    );
};
