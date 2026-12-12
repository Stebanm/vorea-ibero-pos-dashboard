import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";

import type { ApiResponseWithPagination, HttpClient } from "@/interfaces";
import { DEFAULT_PAGE_SIZE, FIRST_PAGE, emptyPage, getNextPageNumber } from "@/lib/pagination";
import { ENDPOINTS } from "@/utils";

import type {
    CashierCatalogService,
    CashierProductFilters,
    CatalogCategoryApiResponse,
    CatalogProductApiResponse,
} from "../interfaces";
import { toCashierCategoryList, toCashierProductList } from "../mappers";

/**
 * Peticiones al backend para el catálogo de la caja. Como en productos, el
 * cliente HTTP llega por parámetro para que el mismo archivo sirva a la
 * precarga del servidor y al navegador.
 *
 * La caja no vende nada inactivo: ni productos inactivos ni productos de una
 * categoría inactiva. Lo primero lo filtra el backend con `status`, pero lo
 * segundo no, porque el producto no trae el estado de su categoría. Por eso se
 * piden aparte los ids de las categorías inactivas y la caja descarta esos
 * productos al recibirlos.
 *
 * Por lo mismo hay consultas de conteo: el `productCount` de una categoría
 * suma activos e inactivos, y la caja necesita saber cuántos activos tiene
 * para mostrar el número y esconder las pestañas que no tienen nada que
 * vender. Si algún día el backend da ese conteo, o filtra productos por el
 * estado de su categoría, esas consultas sobran.
 */


/** Productos por tanda del scroll infinito, los mismos que en el listado de productos. */
export const CASHIER_PRODUCTS_PAGE_SIZE = DEFAULT_PAGE_SIZE;


/** Categorías por tanda en el carril de pestañas, igual que en productos. */
export const CASHIER_CATEGORY_BATCH_SIZE = 8;


/**
 * Las categorías inactivas se traen enteras porque cualquiera puede tener
 * productos en la pestaña "Todas". Se piden de a 100, el máximo que acepta el
 * backend, y casi siempre basta una petición.
 */
export const CATEGORY_IDS_PAGE_SIZE = 100;


/**
 * Sin filtros. La precarga del servidor y la caja usan la misma constante para
 * que el navegador encuentre la primera página en la caché.
 */
export const NO_CASHIER_PRODUCT_FILTERS: CashierProductFilters = {};


/**
 * Claves de caché del catálogo de la caja. Son propias y no las de productos:
 * aquí solo se guardan activos, y mezclarlas haría que el listado de productos
 * encontrara en caché páginas a las que les faltan filas.
 */
export const cashierCatalogKeys = {
    all: ["cashier_catalog"] as const,
    products: () => [...cashierCatalogKeys.all, "products"] as const,
    productList: (filters: CashierProductFilters) =>
        [...cashierCatalogKeys.products(), "list", filters] as const,
    activeCount: (categoryId: string | undefined) =>
        [...cashierCatalogKeys.products(), "active_count", categoryId ?? null] as const,
    categories: () => [...cashierCatalogKeys.all, "categories"] as const,
    activeCategories: () => [...cashierCatalogKeys.categories(), "active"] as const,
    inactiveCategoryIds: () => [...cashierCatalogKeys.categories(), "inactive_ids"] as const,
};


export function createCashierCatalogService(http: HttpClient): CashierCatalogService {
    return {
        listProducts: async (params, config) => {
            const { content } = await http.get<ApiResponseWithPagination<CatalogProductApiResponse[]> | null>(
                ENDPOINTS.PRODUCTS,
                {
                    ...config,
                    params: { ...config?.params, ...params, status: "ACTIVE" },
                }
            );

            // Sin resultados el backend no manda página.
            const page = content ?? emptyPage(params);

            return { ...page, rows: toCashierProductList(page.rows) };
        },

        // Una página de un solo producto basta: lo que interesa es el total.
        countActiveProducts: async (categoryId, config) => {
            const { content } = await http.get<ApiResponseWithPagination<CatalogProductApiResponse[]> | null>(
                ENDPOINTS.PRODUCTS,
                {
                    ...config,
                    params: {
                        ...config?.params,
                        ...(categoryId ? { categoryId } : {}),
                        status: "ACTIVE",
                        pageNumber: FIRST_PAGE,
                        pageSize: 1,
                    },
                }
            );

            return content?.total ?? 0;
        },

        listCategories: async (params, config) => {
            const { content } = await http.get<ApiResponseWithPagination<CatalogCategoryApiResponse[]> | null>(
                ENDPOINTS.PRODUCTS_CATEGORY,
                {
                    ...config,
                    params: { ...config?.params, ...params },
                }
            );

            const page = content ?? emptyPage(params);

            return { ...page, rows: toCashierCategoryList(page.rows) };
        },
    };
}


/** Productos activos en tandas para la rejilla de la caja. */
export function cashierProductsInfiniteQueryOptions(
    service: CashierCatalogService,
    filters: CashierProductFilters = NO_CASHIER_PRODUCT_FILTERS
) {
    return infiniteQueryOptions({
        queryKey: cashierCatalogKeys.productList(filters),
        queryFn: ({ pageParam, signal }) =>
            service.listProducts(
                { ...filters, pageNumber: pageParam, pageSize: CASHIER_PRODUCTS_PAGE_SIZE },
                { signal }
            ),
        initialPageParam: FIRST_PAGE,
        getNextPageParam: getNextPageNumber,
    });
}


/** Categorías activas en tandas para el carril de pestañas. */
export function activeCategoriesInfiniteQueryOptions(service: CashierCatalogService) {
    return infiniteQueryOptions({
        queryKey: cashierCatalogKeys.activeCategories(),
        queryFn: ({ pageParam, signal }) =>
            service.listCategories(
                { status: "ACTIVE", pageNumber: pageParam, pageSize: CASHIER_CATEGORY_BATCH_SIZE },
                { signal }
            ),
        initialPageParam: FIRST_PAGE,
        getNextPageParam: getNextPageNumber,
    });
}


/**
 * Los ids de todas las categorías inactivas. Se recorren las páginas una tras
 * otra dentro de la misma consulta, porque a la caja solo le sirve la lista
 * completa: con una a medias se colarían productos que no se pueden vender.
 */
export function inactiveCategoryIdsQueryOptions(service: CashierCatalogService) {
    return queryOptions({
        queryKey: cashierCatalogKeys.inactiveCategoryIds(),
        queryFn: async ({ signal }) => {
            const ids: string[] = [];
            let pageNumber: number | undefined = FIRST_PAGE;

            while (pageNumber !== undefined) {
                const page = await service.listCategories(
                    { status: "INACTIVE", pageNumber, pageSize: CATEGORY_IDS_PAGE_SIZE },
                    { signal }
                );

                ids.push(...page.rows.map((category) => category.id));
                pageNumber = getNextPageNumber(page);
            }

            return ids;
        },
    });
}


/** Cuántos productos activos tiene una categoría, o el catálogo entero sin categoría. */
export function activeProductCountQueryOptions(
    service: CashierCatalogService,
    categoryId?: string
) {
    return queryOptions({
        queryKey: cashierCatalogKeys.activeCount(categoryId),
        queryFn: ({ signal }) => service.countActiveProducts(categoryId, { signal }),
    });
}
