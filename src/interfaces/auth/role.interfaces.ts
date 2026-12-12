import type { IconToken } from "@/tokens";


/**
 * Roles fijos del sistema. Son los mismos códigos que usa el backend
 * (`RolCodeEnum`) y que devuelve el login en `rolCode`.
 */
export type RoleCode =
    | "OWNER"
    | "ADMIN"
    | "SUPERVISOR"
    | "CASHIER"
    | "WAITER"
    | "KITCHEN";


/**
 * Las pantallas del panel que se pueden dar o quitar a un rol. La clave nombra
 * la pantalla, no la ruta, para que mover una URL no obligue a tocar los roles.
 */
export type PageId =
    | "cashier"
    | "orders"
    | "products"
    | "productCategories"
    | "productCreate"
    | "users";


export interface AppPage {
    href: string;
    title: string;
    /** Solo lo pinta el menú cuando la página va en el primer nivel. */
    icon?: IconToken;
}


/** Qué páginas ve un rol y en cuál cae al entrar. */
export interface RoleAccess {
    home: PageId;
    pages: readonly PageId[];
}


/* ── Árbol del menú tal como se escribe ────────────────────────────────────── */

/** Una página suelta en el primer nivel del menú. */
export interface MenuTreePage {
    page: PageId;
}

/** Un acordeón que agrupa varias páginas y no tiene ruta propia. */
export interface MenuTreeAccordion {
    id: string;
    title: string;
    icon: IconToken;
    children: readonly PageId[];
}

export type MenuTreeEntry = MenuTreePage | MenuTreeAccordion;


/* ── Menú ya filtrado para un rol, que es lo que pinta el sidebar ─────────── */

export interface MenuItem {
    id: string;
    title: string;
    /** `null` en un acordeón: lo navegable son sus hijos. */
    href: string | null;
    /** `null` en el segundo nivel, que va sin icono. */
    icon: IconToken | null;
    items: MenuItem[];
}
