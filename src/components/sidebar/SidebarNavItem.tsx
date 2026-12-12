"use client";

// ── Item de segundo nivel del Sidebar ───────────────────────────────────────
// Sin `items` → enlace directo a su página.
// Con `items` → acordeón: un chevron indica que agrupa más menús, y sus
// páginas (tercer nivel) se sangran hasta la etiqueta del padre.

import React from "react";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { useSidebarLayout } from "@/context";
import type { SidebarNavItemProps } from "@/interfaces";
import { DURATION, ICON_TOKENS } from "@/tokens";

import SidebarButton from "./SidebarButton";
import {
  sidebarSubmenuVariants,
  sidebarSubmenuWrapperVariants,
} from "./sidebar-nav-item.style";

/** framer-motion pide segundos; los tokens guardan milisegundos. */
const seconds = (ms: number) => ms / 1000;

/**
 * Ease-out fuerte: arranca rápido, así el acordeón responde en el primer
 * fotograma, que es el que se está mirando. Ningún token de `EASING` es tan
 * marcado.
 */
const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

// Plegar va más rápido que desplegar: al cerrar, la persona ya está mirando
// otra cosa y no hay nada que seguir con la vista.
const ENTER_TRANSITION = { duration: seconds(DURATION.normal), ease: EASE_OUT };
const EXIT_TRANSITION = { duration: seconds(DURATION.fast), ease: EASE_OUT };
const NO_TRANSITION = { duration: 0 };

export default function SidebarNavItem({ item, activeUrl }: SidebarNavItemProps) {
  const { isRail, expandSidebar } = useSidebarLayout();
  const prefersReducedMotion = useReducedMotion();

  const submenuId = React.useId();
  // El menú ya trae el icono en `null` para el segundo nivel, que va sin él.
  const Icon = item.icon ? ICON_TOKENS[item.icon] : undefined;

  const subItems = item.items;
  const hasSubItems = subItems.length > 0;

  const isSelected = item.href === activeUrl;
  const hasActiveSubItem = subItems.some(
    (subItem) =>
      subItem.href === activeUrl ||
      subItem.items.some((child) => child.href === activeUrl),
  );

  // El estado por defecto lo dicta la ruta: si la página activa cuelga de este
  // item, el acordeón aparece abierto. El usuario puede sobreescribirlo, y esa
  // decisión sólo caduca cuando la ruta entra o sale de este item — así no
  // hace falta un efecto que sincronice estado con la navegación.
  const [manualState, setManualState] = React.useState<{
    open: boolean;
    forActive: boolean;
  } | null>(null);

  const isOpen =
    manualState !== null && manualState.forActive === hasActiveSubItem
      ? manualState.open
      : hasActiveSubItem;

  const setOpen = (open: boolean) => setManualState({ open, forActive: hasActiveSubItem });

  // ── Item simple ──────────────────────────────────────────────────────────
  if (!hasSubItems) {
    return (
      <li>
        <SidebarButton
          href={item.href ?? undefined}
          icon={Icon}
          label={item.title}
          selected={isSelected}
        />
      </li>
    );
  }

  // En modo riel no hay sitio para el submenú: pulsar el padre despliega el
  // sidebar y deja el acordeón abierto, en vez de dejar el item sin efecto.
  const handleToggle = () => {
    if (isRail) {
      expandSidebar();
      setOpen(true);
      return;
    }

    setOpen(!isOpen);
  };

  return (
    <li>
      <SidebarButton
        icon={Icon}
        label={item.title}
        expandable={!isRail}
        expanded={isOpen && !isRail}
        // En modo riel el submenú no se ve: el propio item toma el
        // estado activo para no perder el "estás aquí".
        selected={isRail && hasActiveSubItem}
        highlighted={!isRail && hasActiveSubItem}
        onClick={handleToggle}
        {...(isRail ? {} : { "aria-controls": submenuId })}
      />

      <AnimatePresence initial={false}>
        {isOpen && !isRail && (
          <motion.div
            id={submenuId}
            key="submenu"
            initial={{ height: 0, opacity: 0 }}
            animate={{
              height: "auto",
              opacity: 1,
              transition: prefersReducedMotion
                ? NO_TRANSITION
                : ENTER_TRANSITION,
            }}
            exit={{
              height: 0,
              opacity: 0,
              transition: prefersReducedMotion
                ? NO_TRANSITION
                : EXIT_TRANSITION,
            }}
            className={sidebarSubmenuWrapperVariants()}
          >
            <ul className={sidebarSubmenuVariants()}>
              {subItems.map((subItem) => (
                <SidebarNavItem
                  key={subItem.id}
                  item={subItem}
                  activeUrl={activeUrl}
                />
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
