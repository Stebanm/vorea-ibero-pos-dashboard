import type { MenuItem } from "@/interfaces";

function collectItemHrefs(item: MenuItem): string[] {
    return [...(item.href ? [item.href] : []), ...item.items.flatMap(collectItemHrefs)];
}

/** Todas las urls navegables del menú, incluidas las de los acordeones. */
export function collectMenuHrefs(menu: MenuItem[]): string[] {
    return menu.flatMap(collectItemHrefs);
}

/**
 * Resuelve qué url del menú está activa para un pathname dado.
 *
 * Gana siempre la coincidencia más específica: con `/products` (Lista de
 * productos) y `/products/create` (Crear producto) en el menú, estar en
 * `/products/create` marca sólo "Crear producto". Y una ruta de detalle como
 * `/orders/42` sigue marcando "Órdenes" (`/orders`).
 */
export function getActiveMenuUrl(pathname: string, urls: string[]): string | null {
    let activeUrl: string | null = null;

    for (const url of urls) {
        const matches =
            url === "/"
                ? pathname === "/"
                : pathname === url || pathname.startsWith(`${url}/`);

        if (matches && (activeUrl === null || url.length > activeUrl.length)) {
            activeUrl = url;
        }
    }

    return activeUrl;
}
