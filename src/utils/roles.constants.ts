import type { PageId, RoleAccess, RoleCode } from "@/interfaces";


/**
 * Obliga a que la página de inicio esté entre las del rol. Sin esto, un rol
 * podría entrar a una página que luego el guard le prohíbe, y se quedaría
 * rebotando entre las dos.
 */
function defineRole<const P extends PageId>(access: {
    home: NoInfer<P>;
    pages: readonly P[];
}): RoleAccess {
    return access;
}


/** Dueño y administrador gestionan el negocio y por ahora ven lo mismo. */
const ADMINISTRATIVE_ACCESS = defineRole({
    home: "orders",
    pages: [
        "products",
        "productCategories",
        "productCreate",
        "orders",
        "users",
    ],
});


/**
 * Qué páginas ve cada rol y dónde cae después del login.
 *
 * Es un `Record` sobre `RoleCode` a propósito: al agregar un código nuevo,
 * TypeScript no compila hasta que el rol tenga aquí sus páginas. Mesero y
 * cocina usan Órdenes mientras no existan sus propias pantallas.
 */
export const ROLE_ACCESS: Readonly<Record<RoleCode, RoleAccess>> = {
    OWNER: ADMINISTRATIVE_ACCESS,
    ADMIN: ADMINISTRATIVE_ACCESS,
    SUPERVISOR: defineRole({
        home: "orders",
        pages: ["cashier", "orders"],
    }),
    CASHIER: defineRole({
        home: "cashier",
        pages: ["cashier", "orders"],
    }),
    WAITER: defineRole({
        home: "orders",
        pages: ["orders"],
    }),
    KITCHEN: defineRole({
        home: "orders",
        pages: ["orders"],
    }),
};
