import type { MenuTreeEntry } from "@/interfaces";
import { messages } from "@/messages";


const { items } = messages.navigation.menu;


/**
 * El menú lateral completo, como lo vería alguien que tuviera todas las
 * páginas.
 *
 * Es una sola lista, sin secciones ni separadores. Aquí solo se decide el
 * orden y qué cuelga de qué. Lo que ve cada persona sale de filtrar esta lista
 * con las páginas de su rol (`buildRoleMenu`), así que un rol nuevo no
 * necesita su propio menú: basta con decir qué páginas tiene.
 */
export const MENU_TREE: readonly MenuTreeEntry[] = [
    { page: "cashier" },
    { page: "orders" },
    {
        id: "productsGroup",
        title: items.products,
        icon: "PRODUCTS",
        children: ["productCategories", "products", "productCreate"],
    },
    { page: "users" },
];
