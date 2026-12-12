import type { BadgeTone } from "@/interfaces";
import { formatMessage, formatPlural, messages } from "@/messages";

import { UserFilters, UserList, UserSex } from "../interfaces";
import {
    DEFAULT_USER_STATUS_FILTER,
    USER_SEX_LABELS,
    USER_STATUS_LABELS,
    USER_STATUS_PLURAL_LABELS,
    USER_STATUS_TONES,
    USER_STATUS_TO_IS_ACTIVE,
    type UserStatusFilter,
} from "./users-const.libs";


/** `Activo` · `Inactivo` */
export const formatUserStatus = (isActive: boolean): string =>
    isActive ? USER_STATUS_LABELS.active : USER_STATUS_LABELS.inactive;

export const getUserStatusTone = (isActive: boolean): BadgeTone =>
    isActive ? USER_STATUS_TONES.active : USER_STATUS_TONES.inactive;


/**
 * Rótulo legible de un valor de sexo del backend.
 *
 * Si el backend manda un valor que la aplicación no conoce, se devuelve el
 * valor crudo en lugar de un rótulo vacío: una columna que no sabe decir qué es
 * un dato nuevo debe mostrar el dato, no un hueco que parece un fallo de carga.
 */
export const formatUserSex = (sex: string): string =>
    USER_SEX_LABELS[sex as UserSex] ?? sex;


/**
 * Nombre completo para leer y para las etiquetas accesibles.
 *
 * Se compone saltando los huecos: sin segundo nombre o segundo apellido, la
 * frase no deja espacios dobles ni "—" a medias. Es el mismo nombre que se
 * usaría en voz alta, por eso sirve también de `aria-label`.
 */
export const formatUserFullName = (user: UserList): string =>
    [
        user.firstName,
        user.secondName,
        user.firstLastName,
        user.secondLastName,
    ]
        .map((part) => part.trim())
        .filter((part) => part.length > 0)
        .join(" ");


/** `1 usuario` · `8 usuarios` */
export const formatUserCount = (count: number): string =>
    formatPlural(messages.users.count, count);


/**
 * Traduce la barra de filtros a lo que entiende el backend.
 *
 * Es el único punto donde "lo que el usuario eligió" se convierte en "lo que se
 * pide", y por eso concentra las dos reglas:
 *
 * · **Se omite lo que no filtra.** Un texto vacío o el estado "Todos" no viajan
 *   como `?text=` ni `?isActive=`: para el backend eso no es "sin filtro", es
 *   un valor, y devolvería cero resultados.
 *
 * · **El texto va recortado.** Buscar `"luna "` y `"luna"` es la misma
 *   intención; sin recortar serían dos entradas distintas en la caché y dos
 *   peticiones para la misma respuesta.
 */
export function toUserFilters(
    query: string,
    status: UserStatusFilter
): UserFilters {
    const text = query.trim();
    const isActive = USER_STATUS_TO_IS_ACTIVE[status];

    return {
        ...(text.length > 0 ? { text } : {}),
        ...(isActive !== null ? { isActive } : {}),
    };
}


/**
 * Huella de los filtros aplicados, para `usePagination`.
 *
 * Dos filtros distintos son dos listados distintos, y estar en la página 4 de
 * uno no significa nada en el otro. Esta cadena es lo que se compara para saber
 * que hay que volver a la primera página; da igual cómo se lea, sólo tiene que
 * cambiar exactamente cuando cambie lo que se pide.
 */
export const getUserFiltersKey = (
    query: string,
    status: UserStatusFilter
): string => `${query.trim()}|${status}`;


/**
 * Qué dice la tabla cuando no pinta ni una fila.
 *
 * Cinco situaciones distintas y la diferencia importa: se está cargando, la
 * petición falló, no hay equipo, la búsqueda no encontró nada, o el estado
 * elegido no tiene a nadie. Ver `getEmptyMessage` de categorías: es el mismo
 * razonamiento, con las palabras del usuario.
 */
export function getUserEmptyMessage({
    isPending,
    isError,
    query,
    status,
}: {
    isPending: boolean;
    isError: boolean;
    query: string;
    status: UserStatusFilter;
}): string {
    const userCopy = messages.users;

    if (isPending) return userCopy.loading;
    if (isError) return userCopy.loadError;

    const term = query.trim();

    // `null` cuando el selector está en "Todos": no es un estado, es la
    // ausencia de filtro, y no tiene rótulo que meter en ninguna frase.
    const statusLabel =
        status === DEFAULT_USER_STATUS_FILTER
            ? null
            : USER_STATUS_PLURAL_LABELS[status];

    if (term.length > 0 && statusLabel !== null) {
        return formatMessage(userCopy.emptyFiltered.withBoth, {
            query: term,
            status: statusLabel,
        });
    }

    if (term.length > 0) {
        return formatMessage(userCopy.emptyFiltered.withQuery, { query: term });
    }

    if (statusLabel !== null) {
        return formatMessage(userCopy.emptyFiltered.withStatus, {
            status: statusLabel,
        });
    }

    // Sin filtros y sin filas: no es que no se encuentre, es que no hay.
    return userCopy.emptyCatalog;
}