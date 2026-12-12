import type { ApiResponseWithPagination, HttpRequestConfig, PaginationParams } from "@/interfaces";
import type { Product } from "@/lib/products";

import type { CashierCategory } from "./cashier.interfaces";


/**
 * Catálogo de la caja tal como lo manda el backend
 *
 * Son los mismos endpoints que usa el módulo de productos, pero la caja solo
 * lee una parte de la respuesta y declara solo esa parte. Así no depende de
 * los tipos de otro módulo y un campo nuevo del backend no la obliga a cambiar.
 */


/** Estado de un producto o una categoría como lo escribe el backend. */
export type CatalogApiStatus = "ACTIVE" | "INACTIVE";


/** Producto del listado. El precio llega como texto decimal, por ejemplo `"4500.00"`. */
export interface CatalogProductApiResponse {
    id: string;
    name: string;
    categoryId: string;
    /** El listado la completa, pero puede llegar vacía si la categoría no se encontró. */
    categoryName?: string;
    price: string;
    status: CatalogApiStatus;
}


/** Categoría del listado. */
export interface CatalogCategoryApiResponse {
    categoryId: string;
    name: string;
    status: CatalogApiStatus;
}


/**
 * Producto que vende la caja.
 *
 * Es el `Product` de siempre más el id de su categoría, que hace falta para
 * descartar los que pertenecen a una categoría inactiva: el nombre no sirve
 * porque dos categorías pueden llamarse igual.
 */
export interface CashierProduct extends Product {
    categoryId: string;
}


/**
 * Filtros del listado de productos, con los nombres del backend. El estado no
 * está porque la caja siempre pide solo los activos, y eso lo pone el servicio.
 */
export interface CashierProductFilters {
    text?: string;
    categoryId?: string;
}


/** Página y filtros juntos, como viajan en la petición. */
export type CashierProductListParams = PaginationParams & CashierProductFilters;


/** Página y estado de las categorías que se piden. */
export type CashierCategoryListParams = PaginationParams & { status: CatalogApiStatus };


/** Lo que la caja le pide al backend sobre su catálogo. */
export interface CashierCatalogService {
    /** Una página de productos activos con los filtros ya aplicados. */
    listProducts(
        params: CashierProductListParams,
        config?: HttpRequestConfig
    ): Promise<ApiResponseWithPagination<CashierProduct[]>>;

    /**
     * Cuántos productos activos hay en una categoría, o en todo el catálogo si
     * no se pasa ninguna.
     */
    countActiveProducts(
        categoryId: string | undefined,
        config?: HttpRequestConfig
    ): Promise<number>;

    /** Una página de categorías en el estado pedido. */
    listCategories(
        params: CashierCategoryListParams,
        config?: HttpRequestConfig
    ): Promise<ApiResponseWithPagination<CashierCategory[]>>;
}
