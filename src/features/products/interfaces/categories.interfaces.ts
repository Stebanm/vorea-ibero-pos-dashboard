import type { ApiEnvelope, ApiResponseWithPagination, HttpRequestConfig, PaginationParams } from "@/interfaces";


/**
 * Estado de la categoría como lo escribe el backend. Solo dice si se ofrece
 * hoy en la carta.
 */
export type CategoryApiStatus = "ACTIVE" | "INACTIVE";


/** Categoría tal como la envía el backend. */
export interface CategoryListApiResponse {
    categoryId: string;

    /** Negocio dueño de la categoría. El panel no lo usa. */
    tenantId: string;

    name: string;

    /** Es opcional porque muchas categorías no necesitan descripción. */
    description?: string;

    /** En `INACTIVE` la categoría se retiró de la carta. */
    status: CategoryApiStatus;

    productCount: number;

    /** Fechas en formato ISO 8601. */
    updatedAt: string;
    createdAt: string;
}


/** Categoría ya convertida, que es la que usa la aplicación. */
export interface CategoryList {
    id: string;
    name: string;

    /** Queda vacía cuando la categoría no tiene descripción. */
    description: string;

    isActive: boolean;

    productCount: number;

    /** Fecha de la última actualización en ISO 8601. Se formatea al mostrarla. */
    updatedAt: string;
}


/**
 * Datos para crear una categoría. No incluye el estado porque el backend crea
 * todas las categorías activas.
 */
export interface CreateCategoryParams {
    name: string;

    /** No se envía si está vacía. */
    description?: string;
}


/**
 * Datos para editar una categoría. El backend espera el id en el cuerpo. Los
 * demás campos son opcionales porque solo se envían los que cambiaron.
 */
export interface UpdateCategoryParams {
    categoryId: string;

    name?: string;

    /** Con null el backend quita la descripción que tenía la categoría. */
    description?: string | null;

    status?: CategoryApiStatus;
}


/** Datos para eliminar una categoría. Igual que al editar, el id viaja en el cuerpo. */
export interface DeleteCategoryParams {
    categoryId: string;
}


/**
 * Filtros del listado, con los mismos nombres que usa el backend. El texto se
 * busca en el nombre y en la descripción. Un filtro sin elegir no se envía,
 * porque el backend lo tomaría como un filtro vacío y no devolvería nada.
 */
export interface CategoryFilters {
    text?: string;

    /** Con `ACTIVE` trae solo activas, con `INACTIVE` solo inactivas, y si falta trae todas. */
    status?: CategoryApiStatus;
}


/**
 * Página y filtros juntos. Se usan como clave de caché, porque cada
 * combinación es una respuesta distinta del backend.
 */
export type CategoryListParams = PaginationParams & CategoryFilters;


/**
 * Operaciones disponibles sobre las categorías de productos. El servicio
 * toma sus tipos de aquí, así que cualquier cambio en una firma se hace en
 * este archivo.
 */
export interface CategoriesService {
    /**
     * Devuelve una página del listado con los filtros ya aplicados. La página
     * es obligatoria porque el backend no permite pedir todas las categorías
     * de una vez. El total que llega es el de los resultados filtrados.
     */
    list(
        params: CategoryListParams,
        config?: HttpRequestConfig
    ): Promise<ApiResponseWithPagination<CategoryList[]>>;

    /** Crea una categoría. El backend responde sin datos. */
    create(
        payload: CreateCategoryParams,
        config?: HttpRequestConfig
    ): Promise<ApiEnvelope<null>>;

    /** Actualiza una categoría. El backend responde sin datos. */
    update(
        payload: UpdateCategoryParams,
        config?: HttpRequestConfig
    ): Promise<ApiEnvelope<null>>;

    /** Elimina una categoría. El backend responde sin datos. */
    delete(
        payload: DeleteCategoryParams,
        config?: HttpRequestConfig
    ): Promise<ApiEnvelope<null>>;
}
