/**
 * Textos del armazón y de la navegación
 *
 * La marca, la barra superior, el menú lateral y los rótulos de sus entradas.
 * Es lo primero que se lee en cualquier pantalla y lo único que no cambia al
 * cambiar de módulo.
 *
 * Los rótulos del menú están aquí y no en `menu.constants.ts` porque
 * `MENU_TREE` y `APP_PAGES` describen la **estructura** (qué cuelga de qué, con
 * qué icono, hacia qué ruta) y eso no se traduce. El texto sí, y mantenerlo
 * mezclado con la estructura obligaría a duplicar el árbol entero por idioma
 * para cambiar seis palabras.
 */


export const navigation = {

    /* ── Marca ──────────────────────────────────────────────────────────── */

    app: {
        name: "Vorea",
        description:
            "Panel de control para la gestión de sucursales, ventas e inventario.",
    },


    /* ── Menú lateral ───────────────────────────────────────────────────── */

    sidebar: {
        home: "Vorea — ir al inicio",
        primaryNav: "Navegación principal",
        collapse: "Colapsar menú lateral",
        expand: "Expandir menú lateral",
        close: "Cerrar menú",
    },


    /* ── Barra superior ─────────────────────────────────────────────────── */

    navbar: {
        label: "Barra superior",
        openMenu: "Abrir menú",
        branchPlaceholder: "Seleccionar sucursal",
        selectBranch: "Seleccionar sucursal",
        closeBranchSelector: "Cerrar selector de sucursal",
        notifications: "Ver notificaciones",
    },


    /* ── Cuenta (pie del menú lateral) ──────────────────────────────────── */

    account: {
        label: "Cuenta",
        labelOf: "Cuenta de {name}",
        logout: "Cerrar sesión",
    },


    /* ── Acceso por rol ─────────────────────────────────────────────────── */
    // Lo ve quien entra con un rol que el panel no conoce, o con una sesión
    // guardada de antes de que el login mandara el código del rol.

    access: {
        noPagesTitle: "Tu rol no tiene pantallas en el panel",
        noPagesDescription:
            "Cierra sesión y vuelve a entrar. Si sigue igual, pide a un administrador que revise tu rol.",
        noBranchTitle: "No tienes una sucursal asignada",
        noBranchDescription:
            "Pide a un administrador que te asigne una sucursal y vuelve a iniciar sesión para operar.",
    },


    /* ── Entradas del menú ──────────────────────────────────────────────── */
    // Las claves nombran el concepto, no la ruta: `productsList` sigue
    // significando lo mismo si mañana la lista se mueve de `/products` a
    // `/catalog`. El orden y el anidamiento los decide `MENU_TREE`.

    menu: {
        items: {
            home: "Inicio",
            cashier: "Punto de venta",
            products: "Productos",
            categories: "Categorías",
            productsList: "Lista de productos",
            createProduct: "Crear producto",
            orders: "Órdenes",
            users: "Usuarios",
        },
    },
} as const;
