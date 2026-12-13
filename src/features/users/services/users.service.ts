import { type QueryClient, queryOptions } from "@tanstack/react-query";

import type { ApiEnvelope, ApiResponseWithPagination, HttpClient, HttpRequestConfig, PaginationParams } from "@/interfaces";
import { DEFAULT_PAGE_SIZE, FIRST_PAGE, emptyPage } from "@/lib/pagination";
import { ENDPOINTS } from "@/utils";
import type {
    ChangeUserPasswordParams,
    CreateUserParams,
    ReassignUserParams,
    UserList,
    UserListApiResponse,
    UserListParams,
    UserRol,
    UserRolApiResponse,
    UserRole,
    UsersService,
    UpdateUserParams,
} from "../interfaces";
import { USER_ROLE_CODES } from "../libs";
import { toUser, toUserList, toUserRoles } from "../mappers";


/**
 * Acceso HTTP a los usuarios.
 *
 * Aquí se resuelve qué método y qué ruta corresponden a cada operación, y se
 * traduce la respuesta del backend al modelo del dominio. Las rutas salen de
 * `ENDPOINTS`.
 *
 * El cliente HTTP entra por parámetro en vez de importarse, así el mismo
 * servicio vale para un Server Component y para un hook. El archivo no lleva
 * `"use client"` ni importa React o TanStack Query porque la ruta lo usa desde
 * el servidor para precargar el listado.
 */



/**
 * Página y filtros como parámetros de la petición.
 *
 * Se vuelcan con un spread porque `UserListParams` ya usa los nombres del
 * backend (`pageNumber`, `pageSize`, `text`, `isActive`) y no hay nada que
 * traducir. Los filtros que no aplican no están en el objeto, así que tampoco
 * llegan a la URL.
 */
const withListParams = (
    params: UserListParams,
    config?: HttpRequestConfig
): HttpRequestConfig => ({
    ...config,
    params: { ...config?.params, ...params },
});


/**
 * La página que se pide cuando nadie indica otra cosa.
 *
 * La comparten la precarga del servidor y el primer render del navegador, y
 * tiene que ser la misma en los dos: la paginación forma parte de la clave de
 * caché, así que con valores distintos la hidratación no encontraría nada y la
 * tabla volvería a pedir el listado al cargar.
 */
export const DEFAULT_USERS_PAGINATION: PaginationParams = {
    pageNumber: FIRST_PAGE,
    pageSize: DEFAULT_PAGE_SIZE,
};


/**
 * Claves de caché del recurso.
 *
 * Están en el servicio y no junto a los hooks porque el Server Component que
 * precarga el listado también las necesita, y no puede importar un módulo
 * `"use client"`.
 *
 * La jerarquía permite invalidar por prefijo: `all` alcanza listado y detalles,
 * `lists()` refresca todas las páginas sin saber en cuál está el usuario.
 *
 * La página y los filtros entran en la clave del listado porque cada
 * combinación es una respuesta distinta del backend. Eso además abarata la
 * búsqueda: borrar una letra vuelve a una clave ya pedida y la respuesta sale
 * de caché.
 */
export const userKeys = {
    all: ["users"] as const,
    lists: () => [...userKeys.all, "users_list"] as const,
    list: (params: UserListParams) => [...userKeys.lists(), params] as const,
    detail: (id: string) => [...userKeys.all, "users_detail", id] as const,
    roles: () => [...userKeys.all, "users_roles"] as const,
};


/** Crea el servicio sobre un cliente HTTP concreto. */
export function createUsersService(http: HttpClient): UsersService {
    return {
        /*
         * La página y los filtros son un argumento propio y no una entrada más
         * de `config.params`: es lo único que el llamante decide siempre, y con
         * tipo propio olvidarlo no compila. Una petición sin página devuelve lo
         * que el backend considere por defecto, que no tiene por qué coincidir
         * con lo que la tabla está enseñando.
         */
        list: async (
            params: UserListParams,
            config: HttpRequestConfig | undefined
        ): Promise<ApiResponseWithPagination<UserList[]>> => {
            const { content } = await http.get<ApiResponseWithPagination<UserListApiResponse[]> | null>(
                ENDPOINTS.USERS_LIST,
                withListParams(params, config)
            );

            // Una búsqueda sin coincidencias no trae página: llega como "sin
            // resultados" y con el contenido en null.
            const page = content ?? emptyPage(params);

            // Sólo se traducen las filas; el resto del contenido (`pageNumber`,
            // `pageSize`, `total`) se conserva tal cual porque el pie necesita
            // el total para calcular cuántas páginas hay. Con filtros puestos
            // ese total es el de los resultados, que es lo que se pagina.
            return { ...page, rows: toUserList(page.rows) };
        },

        // El backend no tiene ruta de detalle: el listado con `userId` responde
        // una página con ese usuario solo, o "sin resultados" si no existe.
        detail: async (id: string, config: HttpRequestConfig | undefined): Promise<UserList | null> => {
            const { content } = await http.get<ApiResponseWithPagination<UserListApiResponse[]> | null>(
                ENDPOINTS.USERS_LIST,
                { ...config, params: { ...config?.params, userId: id } }
            );

            const user = content?.rows[0];

            return user ? toUser(user) : null;
        },

        // El inquilino sale de la sesión: el cuerpo va tal cual lo arma el
        // mapper, y el aviso de éxito es el mensaje del sobre.
        create: async (payload: CreateUserParams, config: HttpRequestConfig | undefined): Promise<ApiEnvelope<null>> =>
            http.post<null>(
                ENDPOINTS.USERS_CREATE,
                payload,
                config
            ),

        /*
         * Las cuatro rutas de la edición llevan el id en el cuerpo, responden
         * sin datos y su aviso de éxito es el mensaje del sobre. Cuál se llama
         * y en qué orden lo decide el hook de la edición.
         */
        update: (payload: UpdateUserParams, config: HttpRequestConfig | undefined): Promise<ApiEnvelope<null>> =>
            http.patch<null>(ENDPOINTS.USERS_UPDATE, payload, config),

        reassign: (payload: ReassignUserParams, config: HttpRequestConfig | undefined): Promise<ApiEnvelope<null>> =>
            http.patch<null>(ENDPOINTS.USERS_REASSIGN, payload, config),

        toggleStatus: (userId: string, config: HttpRequestConfig | undefined): Promise<ApiEnvelope<null>> =>
            http.patch<null>(ENDPOINTS.USERS_STATUS, { userId }, config),

        changePassword: (payload: ChangeUserPasswordParams, config: HttpRequestConfig | undefined): Promise<ApiEnvelope<null>> =>
            http.patch<null>(ENDPOINTS.USERS_PASSWORD, payload, config),

        // El id va en el cuerpo, como en la edición. Si el usuario tiene
        // historial el backend responde 1218 y el aviso de error lo pone el
        // `MutationCache` con el mensaje del sobre.
        delete: (userId: string, config: HttpRequestConfig | undefined): Promise<ApiEnvelope<null>> =>
            http.delete<null>(ENDPOINTS.USERS_DELETE, { userId }, config),

        // El catálogo no pagina: llega entero, con todos los roles del sistema.
        roles: async (config: HttpRequestConfig | undefined): Promise<UserRol[]> => {
            const { content } = await http.get<UserRolApiResponse[] | null>(
                ENDPOINTS.ROLES,
                config
            );

            return toUserRoles(content ?? []);
        },
    };
};


/**
 * Clave y función de consulta del listado, para TanStack Query.
 *
 * El servidor la usa para precargar y el cliente para leer. Al salir de una
 * sola función la clave es idéntica en los dos lados, que es lo que hace que la
 * hidratación encuentre los datos en vez de volver a pedirlos.
 *
 * Recibe el servicio ya creado y no el cliente HTTP porque quien llama suele
 * tener uno a mano —el hook lo memoiza para sus mutaciones—, y construirlo aquí
 * dentro dejaría dos instancias distintas del mismo servicio en la misma
 * pantalla.
 *
 * `signal` viene de TanStack Query y llega hasta `fetch`, así que una consulta
 * que deja de interesar cancela su petición de verdad.
 */
export function usersQueryOptions(
    service: UsersService,
    params: UserListParams = DEFAULT_USERS_PAGINATION
) {
    return {
        queryKey: userKeys.list(params),
        queryFn: ({ signal }: { signal: AbortSignal }) =>
            service.list(params, { signal }),
    };
}

/**
 * Un usuario para editarlo, o `null` si no existe.
 *
 * La ruta de edición lo pide en el servidor para decidir si responde 404 y la
 * pantalla lo lee de la caché con la misma clave, así que no se pide dos veces.
 */
export function userDetailQueryOptions(service: UsersService, userId: string) {
    return queryOptions({
        queryKey: userKeys.detail(userId),
        queryFn: ({ signal }) => service.detail(userId, { signal }),
    });
}


/**
 * El catálogo de roles, para resolver el `rolId` que piden el alta y el
 * cambio de rol.
 *
 * Los roles son del sistema y no cambian mientras la pestaña está abierta, así
 * que se piden una vez y no caducan. Sin aviso propio: solo se lee al guardar,
 * dentro del alta, y si falla el aviso lo pone la mutación; con los dos la
 * persona vería el mismo error dos veces.
 */
export function userRolesQueryOptions(service: UsersService) {
    return queryOptions({
        queryKey: userKeys.roles(),
        queryFn: ({ signal }) => service.roles({ signal }),
        staleTime: Infinity,
        meta: { alertOnError: false },
    });
}


/**
 * El `rolId` de un rol del formulario.
 *
 * El formulario elige el rol por nombre y el backend pide su id, así que se
 * busca en el catálogo por código. La primera vez lo pide y las siguientes lo
 * leen de la caché.
 *
 * Que el catálogo no traiga un rol del formulario es un desajuste del sistema,
 * no algo que la persona pueda corregir; sin el id el backend respondería un
 * 1000 que no dice nada, así que se corta aquí.
 */
export async function resolveUserRolId(
    queryClient: QueryClient,
    service: UsersService,
    role: UserRole | ""
): Promise<string> {
    const roles = await queryClient.ensureQueryData(userRolesQueryOptions(service));

    const code = role === "" ? null : USER_ROLE_CODES[role];
    const rol = roles.find((candidate) => candidate.code === code);

    if (!rol) throw new Error(`El catálogo de roles no trae el rol ${code ?? "(vacío)"}.`);

    return rol.id;
}
