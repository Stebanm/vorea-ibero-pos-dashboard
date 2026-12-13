import { ApiEnvelope, ApiResponseWithPagination, HttpRequestConfig } from "@/interfaces";
import {
    ChangeUserPasswordParams,
    CreateUserParams,
    ReassignUserParams,
    UpdateUserParams,
    UserList,
    UserListParams,
    UserRol,
} from "../interfaces";

export interface UsersService {
    /**
     * Una página del listado, con los filtros ya aplicados por el backend.
     *
     * La paginación es obligatoria y va aparte de `config`: pedir "todos los
     * usuarios" no es una opción que este servicio ofrezca, porque tampoco la
     * ofrece el backend. El contenido que devuelve trae `total` —el de los
     * resultados, no el del catálogo—, que es de donde sale el número de
     * páginas del pie.
     */
    list(
        params: UserListParams,
        config?: HttpRequestConfig
    ): Promise<ApiResponseWithPagination<UserList[]>>;

    /** Un usuario suelto, o `null` si el backend no lo encuentra. */
    detail(
        id: string,
        config?: HttpRequestConfig
    ): Promise<UserList | null>;

    create(
        payload: CreateUserParams,
        config?: HttpRequestConfig
    ): Promise<ApiEnvelope<null>>;

    /** Los datos de la persona. El id viaja dentro del cuerpo. */
    update(
        payload: UpdateUserParams,
        config?: HttpRequestConfig
    ): Promise<ApiEnvelope<null>>;

    /** El rol y la sucursal, juntos. */
    reassign(
        payload: ReassignUserParams,
        config?: HttpRequestConfig
    ): Promise<ApiEnvelope<null>>;

    /** Activa al inactivo y desactiva al activo: no recibe el estado nuevo. */
    toggleStatus(
        userId: string,
        config?: HttpRequestConfig
    ): Promise<ApiEnvelope<null>>;

    changePassword(
        payload: ChangeUserPasswordParams,
        config?: HttpRequestConfig
    ): Promise<ApiEnvelope<null>>;

    /** Borra al usuario. El backend lo rechaza si ya tiene historial. */
    delete(
        userId: string,
        config?: HttpRequestConfig
    ): Promise<ApiEnvelope<null>>;

    /** El catálogo de roles del sistema, de donde sale el `rolId` del alta. */
    roles(config?: HttpRequestConfig): Promise<UserRol[]>;
}
