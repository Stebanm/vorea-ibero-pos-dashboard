/**
 * Rutas del backend
 *
 * El catálogo de todo lo que la aplicación le pide al backend. Cada servicio
 * traduce su dominio a llamadas HTTP, pero **ninguno escribe la ruta**: la toma
 * de aquí.
 *
 * El motivo es que una ruta escrita a mano dentro de un servicio no se puede
 * buscar. Si `/categories` vive en `categories.service.ts` y mañana el backend
 * la mueve a `/catalog/categories`, hay que abrir servicio por servicio para
 * saber a cuáles les afecta; y un literal repetido en dos archivos se cambia en
 * uno y se olvida en el otro, que es un fallo que sólo aparece al pulsar el
 * botón que usa el que quedó viejo. Reunidas en un objeto, la respuesta a
 * "¿qué le pedimos al backend?" es abrir este archivo.
 *
 * Cada clave es la ruta de una colección. Las rutas de un elemento concreto
 * —detalle, edición, baja— las compone el servicio añadiéndole el
 * identificador, porque son la misma ruta con distinto verbo.
 *
 * Qué **no** entra aquí:
 *
 * · El origen (`https://api…`). Cambia entre desarrollo y producción, así que
 *   sale de variables de entorno y lo pone el cliente HTTP en su `baseUrl`.
 *   Ver `src/lib/http/index.ts`.
 * · Los parámetros de consulta (filtros, paginación, inquilino). Son datos de
 *   la llamada concreta, no de la ruta; viajan en `config.params` y el cliente
 *   los serializa.
 * · Los tiempos de espera, reintentos y caché. Eso es `api.constants`.
 *
 * Los nombres van agrupados por módulo (`PRODUCTS_`, `ORDERS_`…) para que el
 * autocompletado del objeto los ordene juntos: escribir `ENDPOINTS.PRODUCTS_`
 * lista todo lo del módulo de productos sin tener que abrir el archivo.
 */
export const ENDPOINTS = {

    // ── Productos ───────────────────────────────────────────────────────────

    /** Catálogo de productos. Pagina y filtra por texto, categoría y estado. */
    PRODUCTS: "products",

    /** Alta de un producto. */
    PRODUCTS_CREATE: "products/create",

    /**
     * Cálculo de rentabilidad: con el costo y el precio o el margen devuelve
     * el resto. No guarda nada; es la misma cuenta con la que el alta y la
     * edición revisan que precio, costo y margen cuadren.
     */
    PRODUCTS_PROFITABILITY: "products/profitability",

    /**
     * Edición parcial de un producto. El id viaja en el cuerpo y no en la
     * ruta, por eso tiene su propia entrada.
     */
    PRODUCTS_UPDATE: "products/update",

    /** Baja de un producto. Como en la edición, el id viaja en el cuerpo. */
    PRODUCTS_DELETE: "products/delete",

    /**
     * Categorías de producto.
     *
     * El inquilino no aparece en la ruta aunque el backend lo exija: viaja en
     * la query o en el cuerpo según el verbo, y de eso se encarga el servicio.
     */
    PRODUCTS_CATEGORY: "products/categories",
    PRODUCTS_CATEGORY_UPDATE: "products/categories/update",

    /** Baja de una categoría. Como en la edición, el id viaja en el cuerpo. */
    PRODUCTS_CATEGORY_DELETE: "products/categories/delete",

    // ── Órdenes ─────────────────────────────────────────────────────────────

    /**
     * Órdenes del negocio. Pagina y filtra por sucursal y estado de despacho;
     * sin sucursal devuelve las de todas.
     *
     * Las devuelve de la más reciente a la más antigua, así que las últimas
     * órdenes son siempre la primera página.
     *
     * Con `orderId` responde esa orden sola, completa y sin paginar: es el
     * detalle, porque el backend no tiene una ruta aparte para él.
     */
    ORDERS_LIST: "orders/list",

    /**
     * Cobro de la caja: crea la orden y registra su pago en un solo paso. Si
     * algo falla no se guarda ninguna de las dos cosas. La orden entra en la
     * caja abierta de quien cobra, y sin caja abierta el cobro se rechaza.
     */
    ORDERS_CHECKOUT: "orders/checkout",

    /**
     * Mueve una orden por el despacho. Entregar solo vale desde pendiente o
     * lista, y no hay vuelta atrás: cualquier otro paso, o una orden que otra
     * persona ya cambió, responde 1524. Responde sin datos.
     */
    ORDERS_STATUS: "orders/status",

    // ── Caja ────────────────────────────────────────────────────────────────

    /**
     * La caja que el usuario tiene abierta, en cualquier sucursal. Sin caja
     * abierta responde "sin resultados" con el contenido en null.
     */
    CASH_SESSIONS_CURRENT_OF_USER: "cash-sessions/current/me",

    /**
     * Apertura de caja en una sucursal. Falla si la sucursal ya tiene una
     * abierta, sea de quien sea, y devuelve la caja creada.
     */
    CASH_SESSIONS_OPEN: "cash-sessions/open",

    /**
     * Cierre de caja con el conteo y el esperado que vio quien cierra. Falla si
     * quedan órdenes de la caja sin pagar o si el esperado ya no es el del
     * backend, y devuelve el registro del cierre.
     */
    CASH_SESSIONS_CLOSE: "cash-sessions/close",

    /**
     * Cuadre del turno de una caja (`?cashSessionId=`): ventas por medio de
     * pago, efectivo esperado y órdenes sin cobrar. Responde con la caja
     * abierta o cerrada, pero solo a quien la abrió.
     */
    CASH_SESSIONS_SUMMARY: "cash-sessions/summary",

    // ── Autenticación ───────────────────────────────────────────────────────
    AUTH_LOGIN: "auth/login",
    AUTH_REFRESH: "auth/refresh",
    AUTH_LOGOUT: "auth/logout",
    // ── Usuarios ──────────────────────────────────────────────────────────

    /**
     * Usuarios del negocio. Pagina hasta 100 por página y filtra por sucursal,
     * rol, sexo, estado y texto, que busca en el usuario, el correo y cada
     * nombre por separado (no en el nombre completo). Sin sucursal devuelve
     * las de todas, y el inquilino lo saca de la sesión: si se manda como
     * parámetro responde 1000.
     *
     * Con `userId` responde ese usuario solo, todavía dentro de una página:
     * es el detalle, porque el backend no tiene una ruta aparte para él.
     */
    USERS_LIST: "user",

    /**
     * Alta de usuario. Es la misma ruta que el listado, con `POST`; va con
     * nombre propio para que el servicio diga qué operación hace. Pide el
     * `rolId` (no el nombre del rol) y la sucursal según el rol: obligatoria
     * para los operativos (1028) y prohibida para los administrativos (1027).
     */
    USERS_CREATE: "user",

    /**
     * Edición de los datos de la persona: usuario, correo, nombres, fecha de
     * nacimiento, sexo y teléfono. El id viaja en el cuerpo y todo lo demás es
     * opcional; un opcional en `null` lo borra, y un cuerpo sin cambios
     * responde 1030. El rol, la sucursal, el estado y la contraseña tienen
     * cada uno su ruta.
     */
    USERS_UPDATE: "user/update",

    /**
     * Cambio de rol y sucursal, siempre juntos porque la sucursal depende del
     * rol: obligatoria para los operativos (1028) y `null` para los
     * administrativos (1027).
     */
    USERS_REASSIGN: "user/reassign",

    /**
     * Activa o desactiva al usuario. No recibe el estado nuevo: lo alterna, así
     * que repetir la petición deshace la anterior.
     */
    USERS_STATUS: "user/status",

    /**
     * Cambio de contraseña. Sobre otra persona solo lo hace un rol
     * administrativo (1034); sobre uno mismo pide la actual (1033).
     */
    USERS_PASSWORD: "user/password",

    /**
     * Eliminación definitiva de un usuario (HU18). El id viaja en el cuerpo.
     * Si ya tiene cajas, órdenes o pagos a su nombre responde 1218 y sugiere
     * desactivarlo; si alguien intenta eliminarse a sí mismo, 1219.
     */
    USERS_DELETE: "user/delete",

    /**
     * Catálogo de roles (`rolId`, `code`, `name`). Es global, no depende del
     * negocio, y es de donde sale el `rolId` que pide el alta.
     */
    ROLES: "rol",
    // ── Sucursales ────────────────────────────────────────────────
    /**
     * Consulta las sucursales.
     */
    BRANCH: "/branch",
} as const;
