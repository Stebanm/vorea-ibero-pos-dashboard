// ── El alta de un producto ──────────────────────────────────────────────────
// Los límites de cada campo y las reglas que dicen
// si un valor sirve. Vive fuera de la pantalla por el mismo motivo que
// `products.ts`: cuando el alta la valide también el backend, las dos partes
// tienen que estar mirando los mismos números, y una constante compartida es
// más barata de sincronizar que un `if` repetido en dos sitios.
//
// Aquí no hay una sola clase de Tailwind ni un solo componente: es texto y
// reglas. La pantalla decide cómo se pintan.

import { formatMessage, messages } from "@/messages";

import type {
    ProductFieldRules,
    ProductFormValues,
} from "../interfaces";


const message = messages.products.create;



export const DEFAULT_PRODUCT_FORM_VALUES: ProductFormValues = {
    name: "",
    categoryId: "",
    description: "",
    imageUrl: null,
    cost: null,
    margin: null,
    price: null,
    isAvailable: true,
}



/** Título y pista del bloque de datos básicos del formulario. */
export const BASICS_STEP = {
    title: message.steps.basics.label,
    subtitle: message.steps.basics.hint,
} as const;



export const PRODUCT_VALIDATION = {
    name: { min: 3, max: 60 },
    description: { min: 0, max: 280 }
} as const;



export const PRODUCT_FORM_RULES = {
    name: {
        required: message.validation.nameRequired,
        maxLength: {
            value: PRODUCT_VALIDATION.name.max,
            message: formatMessage(message.validation.nameMax, {
                max: PRODUCT_VALIDATION.name.max
            }),
        },

        validate: (value: string) =>
            value.trim().length >= PRODUCT_VALIDATION.name.min ||
            formatMessage(message.validation.nameMin, {
                min: PRODUCT_VALIDATION.name.min
            })
    } satisfies ProductFieldRules<"name">,

    category: {
        required: message.validation.categoryRequired
    } satisfies ProductFieldRules<"categoryId">,

    description: {
        maxLength: {
            value: PRODUCT_VALIDATION.description.max,
            message: formatMessage(message.validation.descriptionMax, {
                max: PRODUCT_VALIDATION.description.max
            }),
        },
    } satisfies ProductFieldRules<"description">
} as const;
