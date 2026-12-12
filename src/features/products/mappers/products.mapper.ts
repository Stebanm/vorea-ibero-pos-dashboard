import type { Product, ProductStatus } from "@/lib/products";

import type {
    CreateProductParams,
    ProductApiResponse,
    ProductApiStatus,
    ProductFormValues,
    UpdateProductParams,
} from "../interfaces";
import { DEFAULT_PRODUCT_FORM_VALUES } from "../libs";

/**
 * Conversiones entre el producto del backend y el que usa la aplicación.
 */


/**
 * El backend escribe el estado como texto y el resto de la aplicación lo trata
 * como un sí o un no. La traducción vive solo aquí para que el literal no se
 * repita por las pantallas.
 */
const isActiveStatus = (status: ProductApiStatus): boolean => status === "ACTIVE";

const toApiStatus = (isActive: boolean): ProductApiStatus => (isActive ? "ACTIVE" : "INACTIVE");


/** El backend solo dice si el producto está activo. */
const toProductStatus = (isActive: boolean): ProductStatus => (isActive ? "disponible" : "inactivo");


/**
 * Convierte un producto del backend al formato de la aplicación.
 *
 * La foto todavía no se pasa: Next solo descarga imágenes de orígenes
 * declarados, y mientras no exista la subida de archivos no hay un origen
 * fijo que declarar. La tarjeta cae a las iniciales.
 */
export const toProduct = (product: ProductApiResponse): Product => {
    return {
        id: product.id,
        name: product.name,
        category: product.categoryName ?? "",
        price: Number(product.price),
        status: toProductStatus(isActiveStatus(product.status)),

    };
};


/** Convierte todas las filas del listado. */
export const toProductList = (products: ProductApiResponse[]): Product[] =>
    products.map(toProduct);


/**
 * Convierte el formulario del alta en el cuerpo que espera el backend.
 *
 * Solo se llama después de validar el formulario entero, así que costo,
 * precio y margen ya no pueden estar vacíos; el `?? 0` es solo para el tipo.
 *
 * La foto y la disponibilidad se quedan fuera: la foto porque todavía no hay
 * dónde subir el archivo, y la disponibilidad porque el backend no la recibe
 * al crear.
 */
export const toCreateProductParams = (values: ProductFormValues): CreateProductParams => {
    const description = values.description.trim();

    return {
        categoryId: values.categoryId,
        name: values.name.trim(),
        ...(description && { description }),
        price: String(values.price ?? 0),
        cost: String(values.cost ?? 0),
        targetMargin: String(values.margin ?? 0),
    };
};


/**
 * Llena el formulario con un producto que ya existe, para editarlo.
 *
 * El backend manda los montos y el margen como texto decimal y el formulario
 * trabaja con números. La foto y las sucursales se quedan como en un alta
 * nueva porque el formulario todavía no las sabe cargar.
 */
export const toProductFormValues = (product: ProductApiResponse): ProductFormValues => ({
    ...DEFAULT_PRODUCT_FORM_VALUES,
    name: product.name,
    categoryId: product.categoryId,
    description: product.description ?? "",
    cost: Number(product.cost),
    price: Number(product.price),
    margin: Number(product.targetMargin),
    isAvailable: isActiveStatus(product.status),
});


/**
 * Lo que cambió en el formulario respecto a como empezó, ya en el formato
 * del backend. Es la base del cuerpo de la edición y también lo que decide si
 * el botón de guardar se habilita, así los dos nunca opinan distinto.
 *
 * Los dos lados se pasan primero al formato del backend y se comparan ya
 * convertidos. Así un espacio de más al final del nombre o un `22000` contra
 * un `22000.00` no cuentan como cambio.
 *
 * Precio, costo y margen van los tres o ninguno. El backend completa los que
 * falten con lo guardado y exige que cuadren, y como los tres salen juntos del
 * mismo cálculo, mezclar uno nuevo con dos viejos puede no cuadrar por un
 * redondeo. El estado solo viaja si se activó o se desactivó: mandarlo igual
 * hace que el backend rechace toda la edición.
 *
 * La descripción sí se manda vacía cuando se borra. Si se omitiera, el
 * backend dejaría la anterior y no habría forma de quitarla.
 */
const getProductChanges = (
    values: ProductFormValues,
    initial: ProductFormValues
): Omit<UpdateProductParams, "productId"> => {
    const current = toCreateProductParams(values);
    const before = toCreateProductParams(initial);

    const description = current.description ?? "";

    const isPricingChanged =
        current.price !== before.price ||
        current.cost !== before.cost ||
        current.targetMargin !== before.targetMargin;

    return {
        ...(current.name !== before.name && {
            name: current.name,
        }),
        ...(current.categoryId !== before.categoryId && {
            categoryId: current.categoryId,
        }),
        ...(description !== (before.description ?? "") && {
            description,
        }),
        ...(isPricingChanged && {
            price: current.price,
            cost: current.cost,
            targetMargin: current.targetMargin,
        }),
        ...(values.isAvailable !== initial.isAvailable && {
            status: toApiStatus(values.isAvailable),
        }),
    };
};


/** Arma el cuerpo de la edición: el id del producto y solo lo que cambió. */
export const toUpdateProductParams = (
    productId: string,
    values: ProductFormValues,
    initial: ProductFormValues
): UpdateProductParams => ({
    productId,
    ...getProductChanges(values, initial),
});


/**
 * Si el formulario cambió en algo que el backend guarda. Sin cambios no vale
 * la pena llamarlo, porque respondería que no hay nada que guardar.
 */
export const hasProductChanges = (values: ProductFormValues, initial: ProductFormValues): boolean =>
    Object.keys(getProductChanges(values, initial)).length > 0;
