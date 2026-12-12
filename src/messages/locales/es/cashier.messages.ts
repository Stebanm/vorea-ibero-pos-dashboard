/**
 * Textos del módulo de caja
 *
 * El punto de venta: abrir la caja, vender desde el catálogo, cobrar y cuadrar
 * el efectivo al cerrar el turno.
 *
 * Los montos nunca se escriben aquí: entran ya formateados por los huecos
 * (`{amount}`, `{total}`) para que la moneda tenga un único formateador, el de
 * `@/lib/format`.
 */

import type { Plural } from "../../types";


export const cashier = {

    /* ====================================================================== */
    /*  Metadatos de la ruta                                                  */
    /* ====================================================================== */

    metadata: {
        title: "Punto de venta · Vorea",
        description: "Abre la caja, registra ventas y cuadra el efectivo del turno.",
    },

    title: "Punto de venta",


    /* ====================================================================== */
    /*  Apertura                                                              */
    /* ====================================================================== */

    open: {
        title: "La caja está cerrada",
        description:
            "Cuenta el efectivo con el que empiezas el turno y abre la caja para empezar a vender.",
        amountLabel: "Base inicial",
        amountHelper: "El efectivo que hay en el cajón antes de la primera venta.",
        presetsLabel: "Bases frecuentes",
        submit: "Abrir caja",
        pending: "Abriendo caja…",
        /**
         * La caja se abre en la sucursal del usuario. Sin una asignada no hay
         * dónde abrirla, y lo resuelve un administrador, no quien está en la
         * caja.
         */
        withoutBranch: {
            title: "Tu usuario no tiene una sucursal asignada",
            description: "Pide a un administrador que te asigne una para poder abrir la caja.",
        },
        /** Cuando la caja se cerró mientras se cobraba una venta. */
        pendingSale: "La venta que estabas cobrando sigue guardada. Abre la caja para cobrarla.",
    },


    /* ====================================================================== */
    /*  Encabezado con la caja abierta                                        */
    /* ====================================================================== */

    header: {
        /**
         * Los pasos de una venta, en el orden en que se hacen y con las mismas
         * palabras de los botones. Si cambia el flujo, cambia esta frase.
         */
        subtitle: "Elige los productos, asigna un localizador y procesa el pago.",
        closedStatus: "Caja cerrada",
        /** Mientras se pregunta al backend si el usuario ya tiene caja abierta. */
        checkingStatus: "Consultando la caja…",
        salesCount: {
            zero: "sin ventas",
            one: "{count} venta",
            other: "{count} ventas",
        } satisfies Plural,
        closeCash: "Cerrar caja",
        quickSale: "Crear orden",
        /**
         * El botón con una venta a medias: el número dice que el panel se
         * cerró, no que se perdió lo que había dentro.
         */
        quickSaleWithItems: "Crear orden · {count}",
    },


    /* ====================================================================== */
    /*  Catálogo                                                              */
    /* ====================================================================== */

    catalog: {
        searchLabel: "Buscar productos",
        searchPlaceholder: "Buscar producto…",
        tabsLabel: "Categorías",
        allCategories: "Todas",
        /** Nombre accesible de la rejilla: dice qué categoría se está viendo. */
        panelLabel: "Productos de {category}",
        allCategoriesLabel: "todas las categorías",
        /** Nombre accesible de cada tarjeta. El precio va porque es lo que se decide. */
        addLabel: "Agregar {name}, {price}",
        /** Se suma al nombre accesible cuando el producto ya está en la venta. */
        inSaleLabel: "{count} en la venta",
        unavailableLabel: "{name}, no disponible",
        unavailable: "No disponible",

        /** Cómo se llama lo que se lista, en el pie del scroll infinito. */
        itemLabel: {
            one: "producto",
            other: "productos",
        } satisfies Plural,

        empty: {
            title: "Sin coincidencias",
            withQuery: "Nada coincide con «{query}» en esta categoría.",
            withoutQuery: "Esta categoría todavía no tiene productos.",
            clear: "Limpiar filtros",
        },
    },


    /* ====================================================================== */
    /*  Crear orden                                                           */
    /* ====================================================================== */

    quickSale: {
        title: "Crear orden",

        /** El basurero: descarta la venta entera y cierra el panel. */
        discard: "Descartar venta",
        discardConfirm: {
            title: "Descartar venta",
            description: "Vas a quitar {items} de la venta. No se puede deshacer.",
            confirm: "Descartar",
            cancel: "Seguir vendiendo",
        },

        emptyTitle: "Aún no hay artículos",
        emptyDescription: "Toca un artículos del catálogo para agregarlo a la venta.",

        /** `3 productos` — cuenta unidades, no líneas. */
        itemCount: {
            zero: "Sin artículos",
            one: "{count} artículo",
            other: "{count} artículos",
        } satisfies Plural,

        /* ── Secciones ──────────────────────────────────────────────────── */

        itemsTitle: "Artículos de la orden",
        total: "Total a pagar",
        /** Abre el cobro: ahí se anotan el cliente, el localizador y el pago. */
        placeOrder: "Procesar pago",

        unitPrice: "{price} c/u",
        increase: "Agregar uno más de {name}",
        decrease: "Quitar uno de {name}",
        remove: "Quitar {name} de la venta",

        /**
         * Nota de un producto: lo que cocina tiene que saber al prepararlo.
         * El campo no lleva etiqueta visible; este es su nombre accesible.
         */
        noteLabel: "Nota para {name}",
        notePlaceholder: "Ej. Sin cebolla",

        /** Barra inferior en pantallas pequeñas, con el panel cerrado. */
        summaryBar: "Ver venta",
    },


    /* ====================================================================== */
    /*  Cobro                                                                 */
    /* ====================================================================== */

    payment: {
        title: "Procesar pago",
        description: "Completa los datos de la orden y elige cómo paga el cliente.",
        /** La acción principal, igual en los tres medios. */
        submit: "Procesar pago",
        pending: "Procesando pago…",

        /* ── La orden ────────────────────────────────────────────────────── */

        customerLabel: "Nombre del cliente",
        customerPlaceholder: "Ej. Laura Gómez",
        /** El número del aparato que vibra cuando el pedido está listo. */
        buzzerLabel: "Localizador",
        buzzerPlaceholder: "Ej. 12",
        buzzerRange: "Usa un número del 1 al 99.",
        notesLabel: "Nota de la orden",
        notesPlaceholder: "Ej. Para llevar, sin cubiertos",

        /* ── Cómo paga ───────────────────────────────────────────────────── */

        methodTitle: "Método de pago",

        methods: {
            cash: "Efectivo",
            transfer: "Transferencia",
            card: "Débito / crédito",
        },

        cash: {
            receivedLabel: "Efectivo recibido",
            quickLabel: "Montos rápidos",
            exact: "Exacto",
            /** Nombre accesible del botón: "Exacto" solo no dice qué hace. */
            exactLabel: "Recibir el monto exacto, {amount}",
        },

        /** Los medios electrónicos solo piden confirmar que el pago llegó. */
        transfer: {
            description: "Cobra cuando veas el dinero en la cuenta.",
        },

        card: {
            description: "Cobra cuando el datáfono apruebe el pago.",
        },

        /* ── Resumen ─────────────────────────────────────────────────────── */

        summary: {
            title: "Resumen",
            /** Bajo el título. Cuenta unidades: dos aguapanelas son dos artículos. */
            itemCount: {
                one: "{count} artículo",
                other: "{count} artículos",
            } satisfies Plural,
            /** `×2`, antes del nombre del producto. */
            quantity: "×{count}",
            total: "Total",
            received: "Recibido",
            change: "Cambio",
            /** Ocupa el sitio del cambio cuando lo recibido no alcanza. */
            missing: "Falta",
            /** Recibido y cambio antes de escribir el monto. */
            empty: "—",
            /** En transferencia y tarjeta, en lugar de recibido y cambio. */
            method: "Pago",
        },

        /**
         * Por qué el botón sigue apagado. Se muestra una sola, la primera que
         * falte, en el orden en que se llena el formulario.
         */
        blocked: {
            buzzer: "Asigna un localizador para procesar el pago.",
            received: "Escribe cuánto te entregó el cliente.",
            short: "Lo recibido no alcanza para el total.",
            /** El backend no deja repetir el localizador de una orden que sigue activa. */
            buzzerInUse: "Ese localizador lo tiene otra orden activa. Entrega otro.",
        },
    },


    /* ====================================================================== */
    /*  Orden creada                                                          */
    /* ====================================================================== */

    success: {
        title: "Orden creada",
        description: "La orden {number} quedó registrada correctamente.",
        /** Con nombre, la bajada dice para quién es: es lo que se repite en voz alta. */
        descriptionFor: "La orden {number} de {name} quedó registrada correctamente.",

        buzzer: "Localizador",
        total: "Total",
        /** En efectivo: la cifra que el cajero tiene que entregar ahora mismo. */
        change: "Cambio a entregar",
        method: "Pago",

        /**
         * Vuelven a imprimir lo que ya salió solo al crear la orden. El rótulo
         * corto cabe en el pie junto a "Nueva venta"; el largo es el que lee el
         * lector de pantalla.
         */
        printKitchen: "Imprimir comanda",
        printKitchenLabel: "Imprimir comanda",
        printReceipt: "Imprimir factura",
        printReceiptLabel: "Imprimir comprobante",
        /** Cerrar es empezar la siguiente venta, y el rótulo lo dice. */
        close: "Nueva venta",
    },


    /* ====================================================================== */
    /*  Cierre                                                                */
    /* ====================================================================== */

    close: {
        title: "Cerrar caja",
        description: "Cuenta el efectivo del cajón y compáralo con lo que debería haber.",

        /* ── Lo que tiene que haber en el cajón ─────────────────────────── */

        cashSection: "Efectivo en caja",
        openingAmount: "Base inicial",
        cashSales: "Ventas en efectivo",
        /** Delante de lo que se suma a la base: `+ $ 15.500`. */
        addition: "+ {amount}",
        expectedCash: "Efectivo esperado",
        /** Lo que anuncia el lector de pantalla mientras llega el cuadre del backend. */
        valuePending: "Calculando…",

        /* ── El cuadre no llegó ─────────────────────────────────────────── */

        summaryError: {
            title: "No se pudo calcular el cuadre del turno",
            description: "Sin él no hay contra qué contar el efectivo.",
            retry: "Reintentar",
        },

        /* ── Lo que impide cerrar o pide recontar ───────────────────────── */

        pendingOrders: {
            one: "Queda {count} orden por cobrar",
            other: "Quedan {count} órdenes por cobrar",
        } satisfies Plural,
        /** Cuando el backend rechazó el cierre pero el cuadre aún no dice cuántas. */
        pendingOrdersUnknown: "Quedan órdenes por cobrar",
        pendingOrdersDetail: "Cóbralas o cancélalas en Órdenes antes de cerrar la caja.",

        expectedChanged: {
            title: "El efectivo esperado cambió",
            description: "Entró una venta mientras contabas. Revisa la cifra nueva y vuelve a contar.",
        },

        /* ── Lo que entró por otros medios, que se informa y no se cuenta ─ */

        shiftSection: "Resumen del turno",
        transferSales: "Transferencias",
        cardSales: "Débito / crédito",
        salesCount: "Ventas del turno",
        totalSales: "Total vendido",

        /* ── El conteo ─────────────────────────────────────────────────── */

        countedLabel: "Efectivo contado",
        countedHelper: "Incluye la base inicial.",

        differenceLabel: "Diferencia",
        /** Mientras no se ha contado: el hueco se ve, pero no explica de más. */
        differenceEmpty: "—",
        balanced: "Cuadra",
        surplus: "Sobran {amount}",
        shortage: "Faltan {amount}",

        /** Solo aparece cuando el conteo no cuadra, que es cuando hay algo que explicar. */
        notesLabel: "Nota del cierre",
        notesPlaceholder: "Qué pasó con la diferencia, por ejemplo: faltaron vueltas.",
        notesHelper: "Opcional. Queda en el registro del cierre.",

        /* ── Segundo paso: cerrar con diferencia ───────────────────────── */

        confirmShortage: "Faltan {amount}. ¿Cerrar igual?",
        confirmSurplus: "Sobran {amount}. ¿Cerrar igual?",
        confirmShortageAction: "Cerrar con faltante",
        confirmSurplusAction: "Cerrar con sobrante",
        recount: "Volver a contar",

        pendingSale:
            "Hay una venta sin cobrar en el panel. Se descartará al cerrar la caja.",

        cancel: "Seguir vendiendo",
        confirm: "Cerrar caja",
        pending: "Cerrando caja…",
        /* ── El aviso final, con lo que guardó el backend ─────────────────── */

        successBalanced: "Caja cerrada · cuadró",
        successShortage: "Caja cerrada con faltante de {amount}",
        successSurplus: "Caja cerrada con sobrante de {amount}",
        /** Lo vendido en el turno, debajo del título. */
        successDetail: {
            zero: "Turno sin ventas.",
            one: "{count} venta por {total}.",
            other: "{count} ventas por {total}.",
        } satisfies Plural,
    },
};
