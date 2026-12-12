"use client";

import { Dialog } from "@base-ui/react/dialog";

import type { DrawerProps } from "@/interfaces";
import { cn } from "@/lib/utils";
import { messages } from "@/messages";
import { CONTROL_SIZE, ICON_STROKE_BY_SIZE, ICON_TOKENS } from "@/tokens";

import {
    drawerBackdropVariants,
    drawerBodyVariants,
    drawerCloseVariants,
    drawerDescriptionVariants,
    drawerFooterVariants,
    drawerHeaderContentVariants,
    drawerHeaderVariants,
    drawerHeadingVariants,
    drawerPopupVariants,
    drawerTitleVariants,
} from "./drawer.style";


/**
 * Drawer
 *
 * Panel lateral sobre el mismo primitivo de diálogo que el Modal: el foco
 * atrapado, el bloqueo del scroll, `Escape` y el cierre con clic fuera son de
 * Base UI. Aquí solo cambia de dónde sale y cómo se reparte la cabecera.
 *
 * Siempre controlado, y quien lo usa decide qué contenido conserva mientras se
 * cierra: si se vacía el contenido al cerrar, el panel sale en blanco.
 */
export default function Drawer({
    open,
    onOpenChange,
    title,
    description,
    headerContent,
    closeLabel = messages.components.modal.close,
    size,
    surface,
    footer,
    children,
    className,
}: DrawerProps) {
    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Backdrop className={drawerBackdropVariants()} />

                <Dialog.Popup className={cn(drawerPopupVariants({ size }), className)}>
                    {/* ── Cabecera ─────────────────────────────────────────── */}
                    <div className={drawerHeaderVariants()}>
                        <div className={drawerHeadingVariants()}>
                            <Dialog.Title className={drawerTitleVariants()}>
                                {title}
                            </Dialog.Title>

                            {description && (
                                <Dialog.Description className={drawerDescriptionVariants()}>
                                    {description}
                                </Dialog.Description>
                            )}

                            {headerContent && (
                                <div className={drawerHeaderContentVariants()}>{headerContent}</div>
                            )}
                        </div>

                        <Dialog.Close aria-label={closeLabel} className={drawerCloseVariants()}>
                            <ICON_TOKENS.CLOSE
                                size={CONTROL_SIZE.sm.iconSize}
                                strokeWidth={ICON_STROKE_BY_SIZE.sm}
                                aria-hidden="true"
                            />
                        </Dialog.Close>
                    </div>

                    {/* ── Cuerpo ───────────────────────────────────────────── */}
                    {children && <div className={drawerBodyVariants({ surface })}>{children}</div>}

                    {/* ── Pie ──────────────────────────────────────────────── */}
                    {footer && <div className={drawerFooterVariants()}>{footer}</div>}
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
