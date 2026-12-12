import type {
    CashierCategory,
    CashierProduct,
    CatalogCategoryApiResponse,
    CatalogProductApiResponse,
} from "../interfaces";

/**
 * Conversiones del catálogo del backend al que usa la caja.
 */


/**
 * Convierte un producto del backend al de la caja.
 *
 * Siempre sale disponible porque la caja solo pide productos activos. La foto
 * todavía no se pasa por la misma razón que en el listado de productos: sin
 * subida de archivos no hay un origen fijo que declararle a Next, y la tarjeta
 * cae a las iniciales.
 */
export const toCashierProduct = (product: CatalogProductApiResponse): CashierProduct => ({
    id: product.id,
    name: product.name,
    categoryId: product.categoryId,
    category: product.categoryName ?? "",
    price: Number(product.price),
    status: "disponible",
});


/** Convierte todas las filas de una página de productos. */
export const toCashierProductList = (products: CatalogProductApiResponse[]): CashierProduct[] =>
    products.map(toCashierProduct);


/** Convierte una categoría del backend a la de la caja. */
export const toCashierCategory = (category: CatalogCategoryApiResponse): CashierCategory => ({
    id: category.categoryId,
    name: category.name,
});


/** Convierte todas las filas de una página de categorías. */
export const toCashierCategoryList = (categories: CatalogCategoryApiResponse[]): CashierCategory[] =>
    categories.map(toCashierCategory);
