import { cva } from "class-variance-authority";

import { modalCloseVariants } from "@/components/modals/modal.style";
import {
    CONTROL_SIZE,
    FOCUS_RING,
    RADIUS_SEMANTIC,
    SPACING_CLASS,
    SURFACE_SIZE,
    TYPOGRAPHY,
} from "@/tokens";


/**
 * Estilos del modal de cobro
 *
 * Dos columnas. A la izquierda va lo que se escribe, en el orden en que pasa
 * en el mostrador: a nombre de quién, qué localizador se lleva, cómo paga y
 * cuánto entregó. A la derecha va lo que se lee, como un recibo: qué se lleva,
 * cuánto es, cuánto se recibió y cuánto se devuelve, y el botón de cobrar
 * justo debajo de la cifra que lo respalda.
 *
 * El resumen es un plano de tono (`neutral-100`) a sangre y sin borde: el
 * cambio de fondo basta para separar lo que se escribe de lo que se lee. Con
 * `neutral-50` la diferencia con el blanco no se alcanzaba a ver y el plano
 * parecía un descuido.
 *
 * Las dos columnas se reparten 3 a 2 desde `md`. Por debajo se apilan y el
 * panel entero hace scroll, con el resumen y el botón al final.
 */


/* ── Estructura ───────────────────────────────────────────────────────────── */

/**
 * El formulario es la rejilla. Así el botón de cobrar, que vive en la columna
 * del resumen, sigue siendo el `submit` y Enter cobra desde cualquier campo.
 */
export const checkoutLayoutVariants = cva([
    "grid min-h-0 flex-1 grid-cols-1 overflow-y-auto",
    "md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:overflow-hidden",
]);


/**
 * La equis va suelta en la esquina y no dentro de una columna: en escritorio
 * cae sobre el resumen y en el celular sobre el título, y en los dos casos
 * queda arriba a la derecha, donde se busca.
 */
export const checkoutCloseVariants = cva([
    modalCloseVariants(),
    "absolute top-6 right-6",
]);


/* ── Columna del pedido ───────────────────────────────────────────────────── */

export const checkoutFormColumnVariants = cva([
    "flex min-w-0 flex-col",
    SPACING_CLASS.gap.xl,
    SPACING_CLASS.paddingY.xl,
    SPACING_CLASS.paddingX.xl,
    "md:px-8 md:overflow-y-auto scrollbar-subtle",
]);


/**
 * `pr-10` le deja sitio a la equis en el celular, donde comparte fila.
 *
 * Título y bajada van sin `gap`: el interlineado de los dos ya los separa, y
 * con 4px más la bajada se leía como un bloque aparte y no como parte del
 * título.
 */
export const checkoutHeaderVariants = cva(["flex flex-col pr-10 md:pr-0"]);

export const checkoutTitleVariants = cva(["text-neutral-800", TYPOGRAPHY.h5]);

export const checkoutDescriptionVariants = cva(["text-neutral-600", TYPOGRAPHY.bodySm]);


/**
 * Nombre y localizador en la misma fila: los dos dicen de quién es el pedido.
 * El localizador solo necesita dos cifras, así que toma un ancho fijo y el
 * nombre se queda con el resto.
 */
export const checkoutOrderFieldsVariants = cva([
    "grid grid-cols-[minmax(0,1fr)_auto] items-start",
    SPACING_CLASS.gap.lg,
]);

export const checkoutBuzzerFieldVariants = cva(["w-28"]);

/** La nota va debajo del nombre y el localizador, a todo el ancho de los dos. */
export const checkoutNotesFieldVariants = cva(["col-span-full"]);


/**
 * La nota en solo lectura, con el mismo gris de los campos de texto bloqueados,
 * que el área de texto no trae. Sin el tirador, porque no hay qué agrandar.
 */
export const checkoutReadOnlyNotesVariants = cva([
    "cursor-default resize-none bg-neutral-100",
    "hover:border-neutral-300",
    "focus-visible:border-neutral-400 focus-visible:ring-neutral-400/20",
]);


/** Título del grupo de métodos, con el mismo aspecto que la etiqueta de un campo `md`. */
export const paymentMethodSectionVariants = cva(["flex flex-col"]);

export const paymentMethodTitleVariants = cva(["mb-1 select-none text-neutral-800", TYPOGRAPHY.labelSm]);


/* ── Cuerpo según el método ───────────────────────────────────────────────── */

/**
 * Lo que pide el método elegido. El alto se anima al cambiar de método para
 * que la columna no crezca de golpe. Recorta solo mientras se mueve; quieto, el
 * anillo de foco del campo y de los atajos no puede quedar cortado.
 */
export const paymentMethodBodyVariants = cva("", {
    variants: {
        clipping: {
            true: "overflow-hidden",
            false: "",
        },
    },
    defaultVariants: { clipping: false },
});

/**
 * Lo de debajo del selector. El espacio que lo separa va dentro y no en el
 * `gap` de la columna: sin método elegido el bloque está vacío, y como hueco
 * de la columna dejaría 24px de blanco sin nada debajo.
 */
export const paymentMethodDetailVariants = cva(["pt-6"]);

/** Efectivo: el campo con "Exacto" al lado y los billetes debajo. */
export const paymentCashVariants = cva(["flex flex-col pt-6", SPACING_CLASS.gap.sm]);

/**
 * El campo y "Exacto" comparten la rejilla de tres columnas de los billetes de
 * abajo: el campo ocupa dos y el botón una, con el mismo ancho de un billete.
 * Así las dos filas quedan alineadas y el botón no depende de lo que mida su
 * texto.
 *
 * El botón se alinea con el borde inferior del campo y no con su etiqueta: los
 * dos tienen el alto de un control `md` y forman una sola línea.
 */
export const paymentReceivedRowVariants = cva(["grid grid-cols-3 items-end", SPACING_CLASS.gap.sm]);

export const paymentReceivedFieldVariants = cva(["col-span-2 min-w-0"]);


/**
 * "Exacto". En verde y no en gris como los billetes ni en el morado de la
 * selección, para que se distinga de un vistazo; es el mismo tono de la
 * cambio, que con el monto exacto queda en cero. Pulsado se llena con el
 * verde oscuro, que es el que mantiene el texto blanco legible.
 *
 * El ancho lo pone su columna de la rejilla, no el relleno.
 */
export const paymentExactButtonVariants = cva([
    "inline-flex w-full cursor-pointer select-none items-center justify-center",
    CONTROL_SIZE.md.heightClass,
    CONTROL_SIZE.md.paddingXClass,
    CONTROL_SIZE.md.radiusClass,
    TYPOGRAPHY.labelMd,
    "bg-success-lighter text-success-main",
    "transition-[color,background-color,scale] duration-150 ease-out motion-reduce:transition-none",
    "hover:bg-success-light/50",
    "active:scale-[0.97]",
    "data-[selected=true]:bg-success-main data-[selected=true]:text-white",
    FOCUS_RING.default,
]);


/**
 * Los billetes, repartidos a lo ancho para que cada uno sea fácil de tocar.
 * Con tres, cada uno mide lo mismo que "Exacto" y quedan en columna con él.
 */
export const paymentChipsVariants = cva(["flex", SPACING_CLASS.gap.sm]);


/**
 * Transferencia y tarjeta: una sola indicación, en un bloque hundido para que
 * se lea como nota y no como otro campo.
 */
export const paymentNoteVariants = cva([
    "flex items-center bg-neutral-100 text-neutral-600",
    "min-h-14",
    SURFACE_SIZE.lg.paddingClass,
    RADIUS_SEMANTIC.control,
    TYPOGRAPHY.bodyMd,
]);


/* ── Columna del resumen ──────────────────────────────────────────────────── */

export const checkoutSummaryColumnVariants = cva([
    "flex min-w-0 flex-col bg-neutral-100",
    SPACING_CLASS.gap.xl,
    SPACING_CLASS.paddingY.xl,
    SPACING_CLASS.paddingX.xl,
    "md:min-h-0 md:px-8",
]);


/** Sin `gap` entre título y bajada, igual que en la cabecera de "Procesar pago". */
export const checkoutSummaryHeadVariants = cva(["flex flex-col pr-10"]);

export const checkoutSummaryTitleVariants = cva(["text-neutral-800", TYPOGRAPHY.subtitleMd]);

/** Con el mismo aspecto que la bajada de "Procesar pago", que queda a su altura. */
export const checkoutSummaryCountVariants = cva(["tabular-nums text-neutral-600", TYPOGRAPHY.bodySm]);


/**
 * Los productos. En escritorio son lo único que cede alto: con un pedido largo
 * la lista se desplaza y el total y el botón no se mueven de su sitio.
 */
export const checkoutItemsVariants = cva([
    "flex flex-col",
    SPACING_CLASS.gap.md,
    "md:min-h-0 md:flex-1 md:overflow-y-auto scrollbar-subtle",
]);

export const checkoutItemVariants = cva([
    "grid grid-cols-[minmax(0,1fr)_auto] items-baseline",
    SPACING_CLASS.gap.lg,
    TYPOGRAPHY.bodySm,
]);

export const checkoutItemTextVariants = cva(["flex min-w-0 flex-col"]);

export const checkoutItemNameVariants = cva(["line-clamp-2 text-neutral-800"]);

/** La nota del producto, debajo del nombre y en segundo plano, como en una comanda. */
export const checkoutItemNoteVariants = cva(["line-clamp-2 break-words text-neutral-600", TYPOGRAPHY.bodyXs]);

/** Va antes del nombre, como en una comanda: lo primero que se lee es cuántos. */
export const checkoutItemQuantityVariants = cva(["mr-1 tabular-nums text-neutral-600"]);

export const checkoutItemAmountVariants = cva(["tabular-nums text-neutral-800"]);


/**
 * Las cifras del cobro. La raya de arriba es la del recibo: cierra la lista de
 * productos y abre las cuentas.
 */
export const checkoutTotalsVariants = cva([
    "flex shrink-0 flex-col border-t border-neutral-200 pt-4",
    SPACING_CLASS.gap.sm,
]);

export const checkoutTotalsRowVariants = cva(["flex items-baseline justify-between", SPACING_CLASS.gap.lg]);

export const checkoutTotalsLabelVariants = cva(["text-neutral-600", TYPOGRAPHY.bodyMd]);


/**
 * El valor de cada fila. El total es la cifra mayor del modal porque es la que
 * se le dice al cliente; el cambio le sigue porque es el que se le entrega.
 */
export const checkoutTotalsValueVariants = cva(["tabular-nums"], {
    variants: {
        emphasis: {
            total: TYPOGRAPHY.h3,
            change: TYPOGRAPHY.h5,
            plain: TYPOGRAPHY.labelLg,
        },
        tone: {
            neutral: "text-neutral-800",
            muted: "text-neutral-500",
            success: "text-success-darker",
            error: "text-error-dark",
        },
    },
    defaultVariants: { emphasis: "plain", tone: "neutral" },
});


/** El botón y la razón por la que sigue apagado, si la hay. */
export const checkoutActionsVariants = cva(["flex shrink-0 flex-col", SPACING_CLASS.gap.sm]);

export const checkoutBlockedVariants = cva(["text-center text-neutral-600", TYPOGRAPHY.bodySm]);


/* ── Método de pago ───────────────────────────────────────────────────────── */

/**
 * Selector segmentado: un carril de tono con las tres opciones dentro. Es un
 * grupo de radios de verdad —se elige uno y las flechas del teclado lo
 * mueven— dibujado como un solo control y no como tres tarjetas sueltas.
 */
export const paymentMethodGroupVariants = cva([
    "grid grid-cols-3 bg-neutral-100",
    SPACING_CLASS.padding.xs,
    SPACING_CLASS.gap.xs,
    RADIUS_SEMANTIC.control,
]);


/**
 * Una opción. La elegida toma el color de marca en su versión clara; el cambio
 * de color dura 150ms y no hay más movimiento, porque se toca en cada venta.
 *
 * El foco del teclado cae en el radio oculto, así que el anillo se pinta en la
 * etiqueta con `has-focus-visible`.
 */
export const paymentMethodOptionVariants = cva([
    "flex min-w-0 cursor-pointer select-none flex-col items-center justify-center text-center",
    "min-h-14",
    SPACING_CLASS.gap.xs,
    SPACING_CLASS.paddingX.xs,
    SPACING_CLASS.paddingY.sm,
    CONTROL_SIZE.sm.radiusClass,
    TYPOGRAPHY.labelSm,
    "text-neutral-600",
    "transition-colors duration-150 ease-out motion-reduce:transition-none",
    "hover:bg-neutral-200 hover:text-neutral-800",
    "has-checked:bg-primary-lighter has-checked:text-primary-darker has-checked:hover:bg-primary-lighter",
    "has-focus-visible:ring-2 has-focus-visible:ring-primary-main/30",
    "has-disabled:cursor-not-allowed has-disabled:text-neutral-400 has-disabled:hover:bg-transparent",
]);

/** El radio nativo se oculta a la vista pero sigue en el teclado y el lector. */
export const paymentMethodInputVariants = cva(["sr-only"]);
