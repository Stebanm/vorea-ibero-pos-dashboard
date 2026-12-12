import type { InfiniteData } from "@tanstack/react-query";

import type { ApiResponseWithPagination, FilterTabItem, InputSelectorOption } from "@/interfaces";

import type { CategoryApiStatus, CategoryFormValues, CategoryList, CategoryListApiResponse, CreateCategoryParams, UpdateCategoryParams } from "../interfaces";

/**
 * Conversiones entre lo que manda el backend y lo que usa la aplicación. Aquí
 * se rellenan los campos que pueden faltar, para que las pantallas no tengan
 * que revisarlos. Cómo se muestra un campo vacío lo decide cada pantalla.
 */


/**
 * El backend escribe el estado como texto y el resto de la aplicación lo trata
 * como un sí o un no.
 */
const isActiveStatus = (status: CategoryApiStatus): boolean => status === "ACTIVE";

const toApiStatus = (isActive: boolean): CategoryApiStatus => (isActive ? "ACTIVE" : "INACTIVE");


/**
 * Convierte una categoría del backend al formato de la aplicación. Toda
 * categoría que llegue del backend pasa por aquí antes de guardarse en caché.
 */
export const toCategory = (category: CategoryListApiResponse): CategoryList => ({
    id: category.categoryId,
    name: category.name,

    // Se deja vacía y no con una raya, porque el formulario de edición la
    // mostraría y se guardaría como si fuera la descripción real.
    description: category.description ?? "",

    productCount: category.productCount,
    updatedAt: category.updatedAt,
    isActive: isActiveStatus(category.status),
});


/** Convierte todas las filas del listado. */
export const toCategoryList = (categories: CategoryListApiResponse[]): CategoryList[] =>
    categories.map(toCategory);


/**
 * Convierte las tandas de categorías cargadas en opciones del selector. El
 * valor es el id porque es lo que el alta de producto le envía al backend.
 */
export const toCategoryOptions = (
    data: InfiniteData<ApiResponseWithPagination<CategoryList[]>>
): InputSelectorOption[] =>
    data.pages.flatMap((page) => page.rows).map((category) => ({ label: category.name, value: category.id }));


/**
 * Convierte las tandas de categorías cargadas en las pestañas del listado de
 * productos. Tiene su propio mapper y no reutiliza las opciones del selector,
 * porque las pestañas muestran cuántos productos hay y el selector no.
 */
export const toCategoryTabs = (
    data: InfiniteData<ApiResponseWithPagination<CategoryList[]>>
): FilterTabItem[] =>
    data.pages.flatMap((page) => page.rows).map((category) => ({
        value: category.id,
        label: category.name,
        count: category.productCount,
    }));


/** Llena el formulario de edición con los datos de la categoría. */
export const toCategoryFormValues = (category: CategoryList): CategoryFormValues => ({
    name: category.name,
    description: category.description,
    isActive: category.isActive,
});


/**
 * Prepara los datos del formulario para crear una categoría. Quita los
 * espacios de los extremos y no envía la descripción si quedó vacía, porque
 * para el backend no es lo mismo no tener descripción que tener una vacía. El
 * estado no se envía porque al crear lo decide el servidor.
 */
export const toCreateCategoryParams = (
    values: CategoryFormValues
): CreateCategoryParams => {
    const description = values.description.trim();

    return {
        name: values.name.trim(),
        ...(description ? { description } : {}),
    };
};


/**
 * Prepara los datos del formulario para editar una categoría. Solo envía los
 * campos que cambiaron respecto a la categoría guardada, porque el backend
 * deja igual todo lo que no recibe. Se compara sin espacios en los extremos,
 * igual que al decidir si el formulario tiene cambios.
 */
export const toUpdateCategoryParams = (
    values: CategoryFormValues,
    current: CategoryList
): UpdateCategoryParams => {
    const name = values.name.trim();
    const description = values.description.trim();

    return {
        // El backend espera el id en el cuerpo, así que se toma de la
        // categoría que se está editando.
        categoryId: current.id,

        ...(name !== current.name.trim() ? { name } : {}),

        // Una descripción que se dejó vacía se envía como null. Si no se
        // enviara, el backend dejaría la que ya tenía y no habría forma de
        // quitarla.
        ...(description !== current.description.trim() ? { description: description || null } : {}),

        ...(values.isActive !== current.isActive ? { status: toApiStatus(values.isActive) } : {}),
    };
};
