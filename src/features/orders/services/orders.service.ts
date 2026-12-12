import { queryOptions, type QueryClient } from "@tanstack/react-query";

import type { ApiResponseWithPagination, HttpClient, PaginationParams } from "@/interfaces";
import { DEFAULT_PAGE_SIZE, FIRST_PAGE, emptyPage } from "@/lib/pagination";
import { ENDPOINTS } from "@/utils";

import type { OrderDetailApiResponse, OrderListApiResponse, OrderListParams, OrdersService } from "../interfaces";
import { toOrderDetail, toOrderListRows } from "../mappers";

/**
 * Peticiones al backend para el listado de órdenes. El cliente HTTP llega por
 * parámetro para que el mismo servicio sirva al servidor y al navegador.
 *
 * El backend ya las devuelve de la más reciente a la más antigua, así que la
 * primera página es siempre la de las últimas órdenes y no se vuelve a ordenar.
 */


/** Página que se pide al entrar. */
export const DEFAULT_ORDERS_PAGINATION: PaginationParams = {
    pageNumber: FIRST_PAGE,
    pageSize: DEFAULT_PAGE_SIZE,
};


/**
 * Claves de caché del listado. Cada combinación de página y filtros guarda su
 * propia respuesta, y todas cuelgan de `lists()` para refrescarlas juntas
 * cuando una orden cambia de estado: la tarjeta puede salir de una página
 * filtrada y entrar en otra.
 */
export const orderKeys = {
    all: ["orders"] as const,
    lists: () => [...orderKeys.all, "orders_list"] as const,
    list: (params: OrderListParams) => [...orderKeys.lists(), params] as const,
    detail: (orderId: string) => [...orderKeys.all, "orders_detail", orderId] as const,
};


export function createOrdersService(http: HttpClient): OrdersService {
    return {
        list: async (params, config) => {
            const { content } = await http.get<ApiResponseWithPagination<OrderListApiResponse[]> | null>(
                ENDPOINTS.ORDERS_LIST,
                {
                    ...config,
                    params: { ...config?.params, ...params },
                }
            );

            // Sin resultados el backend no manda página.
            const page = content ?? emptyPage(params);

            return { ...page, rows: toOrderListRows(page.rows) };
        },

        // El backend no tiene una ruta de detalle: el mismo listado, con el id
        // de la orden, responde esa orden sola y sin paginar.
        findById: async (orderId, config) => {
            const { content } = await http.get<OrderDetailApiResponse>(ENDPOINTS.ORDERS_LIST, {
                ...config,
                params: { ...config?.params, orderId },
            });

            return toOrderDetail(content);
        },

        changeStatus: (payload, config) =>
            http.patch<null>(ENDPOINTS.ORDERS_STATUS, payload, config),
    };
}


/**
 * Vuelve a pedir lo que muestra una orden que cambió: todas las páginas, porque
 * con los filtros la orden sale de una y entra en otra, y su detalle por si
 * se vuelve a abrir.
 */
export const invalidateOrder = (queryClient: QueryClient, orderId: string) => Promise.all([
    queryClient.invalidateQueries({ queryKey: orderKeys.lists() }),
    queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) }),
]);


/** Configuración del listado para TanStack Query. Si la consulta se cancela, también la petición. */
export function ordersQueryOptions(
    service: OrdersService,
    params: OrderListParams = DEFAULT_ORDERS_PAGINATION
) {
    return queryOptions({
        queryKey: orderKeys.list(params),
        queryFn: ({ signal }) => service.list(params, { signal }),
    });
}


/**
 * Detalle de una orden para el panel lateral. Vive fuera de `lists()` porque
 * no es una página del listado: cuando la orden cambia de estado se refresca
 * con su propia clave.
 */
export function orderDetailQueryOptions(service: OrdersService, orderId: string) {
    return queryOptions({
        queryKey: orderKeys.detail(orderId),
        queryFn: ({ signal }) => service.findById(orderId, { signal }),
    });
}

