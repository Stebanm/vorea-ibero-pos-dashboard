"use client";

import { useState } from "react";

import { Bell, MapPin, Menu as MenuIcon, X } from "lucide-react";

import { useSidebarLayout } from "@/context";
import { cn } from "@/lib/utils";
import { messages } from "@/messages";
import { ICON_SIZE, ICON_STROKE } from "@/tokens";

import { InputSelector } from "../inputs/InputSelector";
import {
    navbarBranchOverlayVariants,
    navbarBranchSelectorVariants,
    navbarIconButtonVariants,
    navbarInnerVariants,
    navbarNotificationDotVariants,
    navbarSectionVariants,
    navbarVariants,
} from "./navbar.style";

import { useBranches } from "@/features/auth/hooks";


/**
 * Peso de los iconos de la barra.
*
* 20px con trazo fino: es chrome, no contenido. Es justo el trazo que
* `ICON_STROKE_BY_SIZE` recomienda a este tamaño.
*/
const CHROME_ICON_SIZE = ICON_SIZE.xl;
const CHROME_ICON_STROKE = ICON_STROKE.light;


export default function Navbar() {
    const { toggleMobileOpen } = useSidebarLayout();
    const [isSelectorOpen, setIsSelectorOpen] = useState(false);

    const { data: branches, branchId, setBranchId, canSelectBranch } = useBranches();
    const showBranchSelector = canSelectBranch && branches.length > 1;

    const sucursales = branches.map((branch) => ({
        label: branch.name,
        value: branch.id,
    }));

    return (
        <header className={navbarVariants()}>
            <nav
                aria-label={messages.navigation.navbar.label}
                className={navbarInnerVariants()}
            >
                {/* ─── Izquierda: menú móvil + selector ─────────────────────── */}
                <div className={cn(navbarSectionVariants(), "min-w-0")}>
                    <button
                        type="button"
                        onClick={toggleMobileOpen}
                        aria-label={messages.navigation.navbar.openMenu}
                        className={cn(navbarIconButtonVariants(), "md:hidden")}
                    >
                        <MenuIcon
                            size={CHROME_ICON_SIZE}
                            strokeWidth={CHROME_ICON_STROKE}
                            aria-hidden="true"
                        />
                    </button>

                    {/* Selector de sucursal (≥640px) */}
                    {showBranchSelector && (
                        <div className={navbarBranchSelectorVariants()}>
                            <InputSelector
                                leftIcon={<MapPin strokeWidth={CHROME_ICON_STROKE} />}
                                placeholder={messages.navigation.navbar.branchPlaceholder}
                                options={sucursales}
                                size="sm"
                                className="w-full"
                                value={branchId ?? ""}
                                onChange={(value) => setBranchId(value || null)}
                            />
                        </div>
                    )}
                </div>

                {/* ─── Derecha: acciones (la cuenta vive en el pie del sidebar) */}
                <div className={cn(navbarSectionVariants(), "shrink-0")}>
                    {/* Selector colapsado en icono (<640px) */}
                    {showBranchSelector && <button
                        type="button"
                        onClick={() => setIsSelectorOpen(true)}
                        aria-label={messages.navigation.navbar.selectBranch}
                        aria-expanded={isSelectorOpen}
                        className={cn(navbarIconButtonVariants(), "sm:hidden")}
                    >
                        <MapPin
                            size={CHROME_ICON_SIZE}
                            strokeWidth={CHROME_ICON_STROKE}
                            aria-hidden="true"
                        />
                    </button>}

                    {/* Notificaciones */}
                    <button
                        type="button"
                        onClick={() => console.log('Hola!')}
                        aria-label={messages.navigation.navbar.notifications}
                        className={cn(navbarIconButtonVariants(), "relative")}
                    >
                        <Bell
                            size={CHROME_ICON_SIZE}
                            strokeWidth={CHROME_ICON_STROKE}
                            aria-hidden="true"
                        />
                        <span
                            aria-hidden="true"
                            className={navbarNotificationDotVariants()}
                        />
                    </button>
                </div>

                {/* ─── Overlay del selector en móvil ──────────────────────── */}
                {showBranchSelector && isSelectorOpen && (
                    <div
                        onKeyDown={(event) => {
                            if (event.key === "Escape") setIsSelectorOpen(false);
                        }}
                        className={navbarBranchOverlayVariants()}
                    >
                        <div className="min-w-0 flex-1">
                                <InputSelector
                                    leftIcon={<MapPin strokeWidth={CHROME_ICON_STROKE} />}
                                    placeholder={messages.navigation.navbar.branchPlaceholder}
                                    options={sucursales}
                                    size="sm"
                                    value={branchId ?? ""}
                                    onChange={(value) => setBranchId(value || null)}
                                />
                        </div>

                        <button
                            type="button"
                            autoFocus
                            onClick={() => setIsSelectorOpen(false)}
                            aria-label={messages.navigation.navbar.closeBranchSelector}
                            className={navbarIconButtonVariants()}
                        >
                            <X
                                size={CHROME_ICON_SIZE}
                                strokeWidth={CHROME_ICON_STROKE}
                                aria-hidden="true"
                            />
                        </button>
                    </div>
                )}
            </nav>
        </header>
    );
}
