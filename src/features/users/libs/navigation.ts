// ── Las rutas del módulo ────────────────────────────────────────────────────
// A dónde lleva cada enlace interno de usuarios, escritas en un solo sitio.
// El alta y la edición no se registran en `APP_PAGES`: cuelgan de `/users` y
// heredan su acceso, así que quien ve la lista puede crear y editar.

/** El listado, que es a donde se vuelve desde el alta y la edición. */
export const USERS_LIST_HREF = "/users";


/** El alta de usuario. */
export const USER_CREATE_HREF = "/users/create";


/**
 * La edición de un usuario. El id va codificado porque llega de los datos, y
 * un carácter raro rompería la ruta en vez de dar 404.
 */
export const getUserEditHref = (userId: string): string =>
    `/users/edit/${encodeURIComponent(userId)}`;
