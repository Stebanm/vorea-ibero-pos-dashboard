import type { MenuItem, PageId, RoleCode } from "@/interfaces";

import { MENU_TREE } from "./menu.constants";
import { getActiveMenuUrl } from "./menu.utils";
import { APP_PAGES } from "./pages.constants";
import { ROLE_ACCESS } from "./roles.constants";


const PAGE_ENTRIES = Object.entries(APP_PAGES) as [PageId, (typeof APP_PAGES)[PageId]][];
const PAGE_HREFS = PAGE_ENTRIES.map(([, page]) => page.href);
const PAGE_BY_HREF = new Map(PAGE_ENTRIES.map(([id, page]) => [page.href, id]));


/**
 * El `rolCode` del login, si es un rol que el panel sabe atender.
 *
 * Un código que no está en `ROLE_ACCESS` devuelve `null`, y ese usuario no ve
 * ninguna página: puede ser un rol que el backend sumó y aquí todavía no tiene
 * pantallas, o una sesión guardada antes de que el login mandara el código.
 */
export function resolveRoleCode(rolCode: string | null | undefined): RoleCode | null {
    if (!rolCode || !Object.hasOwn(ROLE_ACCESS, rolCode)) return null;

    return rolCode as RoleCode;
}


/**
 * La página del catálogo a la que pertenece una ruta. Gana la más específica,
 * igual que en el menú: `/products/create` es "Crear producto" y
 * `/products/edit/42` cae en la lista de productos.
 */
export function findPageByPath(pathname: string): PageId | null {
    const href = getActiveMenuUrl(pathname, PAGE_HREFS);

    return href === null ? null : (PAGE_BY_HREF.get(href) ?? null);
}


/**
 * Si el rol puede abrir una ruta.
 *
 * Una ruta fuera del catálogo no concede acceso. Las rutas públicas se
 * atienden fuera del panel; olvidar registrar una pantalla no debe habilitarla.
 */
export function canAccessPath(role: RoleCode | null, pathname: string): boolean {
    const page = findPageByPath(pathname);

    if (page === null) return false;

    return role !== null && ROLE_ACCESS[role].pages.includes(page);
}


export function getRoleHomeHref(role: RoleCode): string {
    return APP_PAGES[ROLE_ACCESS[role].home].href;
}


/**
 * A dónde entrar después del login.
 *
 * `from` llega ya validado por `resolvePostLoginHref`; aquí solo se mira si al
 * rol le corresponde. Así un cajero al que la sesión le caducó en la caja
 * vuelve a la caja, pero si el enlace apuntaba a Usuarios entra a su inicio. Sin
 * rol conocido se respeta `from`, y el guard enseña que no tiene páginas.
 */
export function resolveRoleLandingHref(role: RoleCode | null, from: string): string {
    if (role === null) return from;

    const pathname = from.split(/[?#]/)[0] ?? from;

    return canAccessPath(role, pathname) ? from : getRoleHomeHref(role);
}


function toMenuItem(page: PageId, withIcon: boolean): MenuItem {
    const { href, title, icon } = APP_PAGES[page];

    return { id: page, title, href, icon: withIcon ? (icon ?? null) : null, items: [] };
}


/**
 * El menú lateral de un rol: la lista completa sin las páginas que no tiene.
 * Un acordeón que se queda sin hijos desaparece entero.
 */
export function buildRoleMenu(role: RoleCode | null): MenuItem[] {
    if (role === null) return [];

    const allowed = new Set<PageId>(ROLE_ACCESS[role].pages);

    return MENU_TREE.flatMap((entry): MenuItem[] => {
        if ("page" in entry) {
            return allowed.has(entry.page) ? [toMenuItem(entry.page, true)] : [];
        }

        const children = entry.children
            .filter((page) => allowed.has(page))
            .map((page) => toMenuItem(page, false));

        if (children.length === 0) return [];

        return [{ id: entry.id, title: entry.title, href: null, icon: entry.icon, items: children }];
    });
}
