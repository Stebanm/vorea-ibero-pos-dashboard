import { RegisterOptions } from "react-hook-form";

import type { InputSelectorOption } from "@/interfaces";

export interface ProductFormValues {
    name: string;
    categoryId: string;
    description: string;
    imageUrl: File | null;
    /** Lo que cuesta preparar una porción. Lo escribe la persona. */
    cost: number | null;
    /** Precio de venta global, en pesos. */
    price: number | null;
    /**
     * Parte del precio que es ganancia, en porcentaje de 0 a menos de 100.
     * Es sobre el precio, como lo mide el backend, y no sobre el costo.
     */
    margin: number | null;
    /** Si el producto se publica en la carta. */
    isAvailable: boolean;
}



/**
 * Lo que necesita el asistente para funcionar en cualquier modo: con qué
 * valores empieza y qué hacer al guardar. El alta lo arranca vacío y la
 * edición con el producto cargado.
 */
export interface ProductFormOptions {
    defaultValues: ProductFormValues;
    /** Recibe el formulario entero, ya validado. */
    onSave: (values: ProductFormValues) => void;
    /** Mientras sea `true`, el botón de guardar se bloquea. */
    isSaving: boolean;
    /**
     * Bloquea el botón de guardar mientras el formulario siga igual a como
     * empezó. Lo usa la edición; en el alta no tiene sentido, porque se parte
     * de un formulario vacío que igual hay que llenar.
     */
    requireChanges?: boolean | undefined;
}


/**
 * Los mensajes que cambian entre crear y editar. Tienen la misma forma que
 * los bloques `create` y `edit` de `messages.products`, así que la pantalla
 * recibe el bloque tal cual.
 */
export interface ProductFormMessages {
    title: string;
    subtitle: string;
    backLabel: string;
    submit: string;
}


export interface ProductFormLayoutProps extends ProductFormOptions {
    formMessages: ProductFormMessages;

    /**
     * La categoría con su nombre, solo al editar. El formulario guarda el id y
     * el selector necesita la etiqueta, que puede no estar entre las cargadas.
     */
    currentCategory?: InputSelectorOption | undefined;

    /**
     * Muestra el interruptor de disponibilidad. Solo lo usa la edición: un
     * producto nuevo se crea a la venta, y apagarlo es algo que se decide
     * después, sobre uno que ya existe.
     */
    showAvailability?: boolean | undefined;
}



export type ProductFieldRules<K extends keyof ProductFormValues> = RegisterOptions<
    ProductFormValues,
    K
>;
