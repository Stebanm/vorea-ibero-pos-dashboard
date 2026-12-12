import type { AppPage, PageId } from "@/interfaces";
import { messages } from "@/messages";


const { items } = messages.navigation.menu;


/**
 * Catálogo de las pantallas del panel.
 *
 * Es la única lista de rutas que conocen el menú y el control de acceso: si una
 * pantalla nueva no se registra aquí, ningún rol la tiene y tampoco aparece en
 * el menú. Las rutas que cuelgan de otra, como `/products/edit/:id`, no se
 * registran: heredan el acceso de la página cuyo `href` es su prefijo.
 */
export const APP_PAGES: Record<PageId, AppPage> = {
    cashier: { href: "/cashier", title: items.cashier, icon: "CASHIER" },
    orders: { href: "/orders", title: items.orders, icon: "ORDERS" },
    products: { href: "/products", title: items.productsList },
    productCategories: { href: "/products/categories", title: items.categories },
    productCreate: { href: "/products/create", title: items.createProduct },
    users: { href: "/users", title: items.users, icon: "USERS" },
};
