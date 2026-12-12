/**
 * Textos del módulo de órdenes
 *
 * El listado de órdenes del negocio, su detalle y los nombres de los estados
 * de despacho.
 *
 * Los montos y las fechas no se escriben aquí: entran ya formateados por los
 * huecos para que cada uno tenga un único formateador, el de `@/lib/format`.
 */

import type { Plural } from "../../types";


export const orders = {

    /* ====================================================================== */
    /*  Metadatos de la ruta                                                  */
    /* ====================================================================== */

    metadata: {
        title: "Órdenes · Vorea",
        description: "Consulta las órdenes de tus sucursales, su total y en qué punto del despacho van.",
    },


    /* ====================================================================== */
    /*  Dominio                                                               */
    /* ====================================================================== */

    /**
     * Estados de despacho.
     *
     * Las claves son los valores que publica el backend, no traducciones: el
     * día que llegue el inglés cambia el rótulo, no la clave.
     */
    statuses: {
        PENDING: "Pendiente",
        READY: "Lista",
        DELIVERED: "Entregada",
        CANCELLED: "Cancelada",
    },

    /** Número consecutivo de la orden, ya relleno con ceros: `#0012`. */
    number: "#{number}",

    /**
     * Medios de pago, con las claves del backend. Débito y crédito se nombran
     * aparte porque así llegan y así los cuadra el datáfono.
     */
    paymentMethods: {
        CASH: "Efectivo",
        DEBIT_CARD: "Tarjeta débito",
        CREDIT_CARD: "Tarjeta crédito",
        TRANSFER: "Transferencia",
    },

    /** Lo que dice la insignia del pago. Las órdenes se cobran al crearlas. */
    paid: "Pagada",

    /** `1 orden` · `40 órdenes` */
    count: {
        one: "{count} orden",
        other: "{count} órdenes",
    } satisfies Plural,

    /**
     * Cuánto lleva esperando una orden. Va redondeado hacia abajo y sin
     * segundos: en el mostrador importa si son cinco minutos o cuarenta, no
     * el segundo exacto.
     */
    waiting: {
        justNow: "¡Justo ahora!",
        minutes: {
            one: "Hace {count} minuto",
            other: "Hace {count} minutos",
        } satisfies Plural,
        hours: {
            one: "Hace {count} hora",
            other: "Hace {count} horas",
        } satisfies Plural,
        days: {
            one: "Hace {count} día",
            other: "Hace {count} días",
        } satisfies Plural,
    },


    /**
     * Lo que dice el loader mientras se entrega una orden. Los avisos de
     * éxito y de error son los mensajes del backend.
     */
    delivery: {
        pending: "Entregando la orden…",
    },


    /* ====================================================================== */
    /*  Listado                                                               */
    /* ====================================================================== */

    list: {
        title: "Órdenes",
        subtitle: "Todas las órdenes de la sucursal, de la más reciente a la más antigua.",

        /**
         * Cómo se llama lo que se pagina, en el pie del listado. Sin la
         * cantidad, que el pie ya escribe por su cuenta.
         */
        itemLabel: {
            one: "orden",
            other: "órdenes",
        } satisfies Plural,

        loading: "Cargando órdenes…",

        /**
         * Lo que se ve cuando no hay tarjetas. Hay un texto por cada estado,
         * más el de la búsqueda sin coincidencias y el del fallo.
         */
        empty: {
            error: {
                title: "No pudimos cargar las órdenes",
                message: "Revisa tu conexión y vuelve a intentarlo.",
            },
            search: {
                title: "No encontramos órdenes para «{query}»",
                message: "Revisa que el número, el nombre o el localizador estén bien escritos. La búsqueda solo incluye el filtro activo.",
                examplesLabel: "Ejemplos de búsqueda",
                examples: ["# de orden · 1043", "Cliente · Valentina", "Localizador · 07"],
            },
            views: {
                all: {
                    title: "Aún no hay órdenes hoy",
                    message: "Las órdenes del día aparecerán aquí desde que se cobran en la caja hasta que se entregan.",
                },
                pending: {
                    title: "Ninguna orden en espera",
                    message: "Las órdenes nuevas aparecen aquí hasta que se entregan.",
                },
                ready: {
                    title: "Ninguna orden lista",
                    message: "Las órdenes que cocina deja listas esperan aquí a que las entreguen.",
                },
                delivered: {
                    title: "Todavía no se ha entregado ninguna orden",
                    message: "Una orden pasa aquí cuando se entrega al cliente.",
                },
                cancelled: {
                    title: "Sin cancelaciones",
                    message: "Si se anula una orden, la verás aquí.",
                },
            },
            actions: {
                createOrder: "Crear orden",
                clearSearch: "Limpiar búsqueda",
                searchAll: "Buscar en todas las órdenes",
            },
        },

        /* ── Pestañas ───────────────────────────────────────────────────── */

        filters: {
            viewsLabel: "Filtrar órdenes por estado",
            views: {
                all: "Todos los estados",
                pending: "Pendientes",
                ready: "Listas",
                delivered: "Entregadas",
                cancelled: "Canceladas",
            },
        },

        /* ── Barra de búsqueda ──────────────────────────────────────────── */

        toolbar: {
            searchPlaceholder: "Buscar por # de orden, cliente o localizador.",
            searchLabel: "Buscar órdenes",
        },

        /* ── Tarjetas ───────────────────────────────────────────────────── */

        card: {
            /** Nombre accesible de la rejilla; el de la página lo pone el título. */
            listLabel: "Órdenes de la página, de la más reciente a la más antigua",

            /**
             * Rótulos del cliente y el localizador. Se escriben normal y la
             * tarjeta los pasa a mayúsculas; la fecha y el tiempo no llevan
             * rótulo porque se reconocen solos.
             */
            customer: "Cliente",
            buzzer: "Localizador",
            /** Solo para el lector de pantalla: el monto va sin rótulo visible. */
            total: "Total",

            /** Unidades pedidas, no líneas: dos aguapanelas son dos artículos. */
            itemCount: {
                one: "{count} artículo",
                other: "{count} artículos",
            } satisfies Plural,

            /** Etiqueta del número, que abre el detalle: "Ver detalle de la orden #0088". */
            openOrder: "Ver detalle de la orden {number}",

            /**
             * Huecos de la tarjeta.
             *
             * La raya se ve; esto es lo que se oye. Sin la etiqueta, un lector
             * de pantalla anuncia un guion suelto y quien lo escucha no sabe si
             * falta el dato o falló la carga.
             */
            noCustomer: "Sin nombre",
            noBuzzer: "Sin localizador",
        },
    },


    /* ====================================================================== */
    /*  Detalle                                                               */
    /* ====================================================================== */
    // El panel lateral que se abre al pulsar una orden. Tres bloques en el
    // orden en que se pregunta en el mostrador: cuál es, qué lleva y cómo se
    // pagó. Cada estado vive en la sección que describe: el del despacho con
    // la orden y el del cobro con el pago, y la bajada de cada título lo
    // cuenta en una frase.

    detail: {
        /** `Orden #0088` */
        title: "Orden {number}",
        /** Bajada del título: `Creada el Mié, Oct 28, 2026 - 8:48 a.m.` */
        createdAt: "Creada el {date}",
        closeLabel: "Cerrar el detalle de la orden",

        loading: "Cargando el detalle de la orden…",
        loadError: "No pudimos cargar el detalle de la orden. Revisa tu conexión y vuelve a intentarlo.",
        retry: "Reintentar",

        /** Los botones del pie del panel. Entregar sale en las pendientes y las listas. */
        actions: {
            deliver: "Entregar orden",
            /** Etiqueta de lector de pantalla en el listado, donde hay una fila por orden. */
            withOrder: "{action} de la orden {number}",
        },

        /* ── Sección de la orden ────────────────────────────────────────── */

        order: {
            title: "Detalle de la orden",
            /** Lo que antecede a la insignia para un lector de pantalla. */
            statusLabel: "Estado de la orden",

            /**
             * Bajada del título según el despacho. La insignia dice el estado
             * de un vistazo; esto dice qué significa para quien atiende.
             */
            statusHints: {
                PENDING: "En preparación en la cocina.",
                READY: "Lista para entregar al cliente.",
                DELIVERED: "Entregada al cliente.",
                CANCELLED: "Se canceló y no se despachará.",
            },

            /** Rótulos. Se escriben normal y el panel los pasa a mayúsculas. */
            customer: "Cliente",
            buzzer: "Localizador",
            notesLabel: "Nota general",
        },

        items: {
            title: "Artículos",
            /** `1 unidad` · `3 unidades` — cuántas cosas hay que entregar. */
            units: {
                one: "{count} unidad",
                other: "{count} unidades",
            } satisfies Plural,
            /** Cantidad delante del nombre: `2×`. */
            quantity: "{count}×",
            /** Precio por unidad bajo el nombre, solo cuando la línea lleva más de una. */
            unitPrice: "{price} c/u",
        },

        /* ── Sección del pago ───────────────────────────────────────────── */

        payment: {
            title: "Detalle del pago",
            statusLabel: "Estado del pago",

            /** Bajada del título: `Pagada el Mié, Oct 28, 2026 - 8:52 p.m.` */
            paidAt: "Pagada el {date}",
            /** Lo que se oye mientras llega la fecha del pago. */
            loadingHint: "Cargando la fecha del pago…",

            /** En el orden de un recibo, que cierra con el total. */
            method: "Método de pago",
            reference: "Referencia",
            received: "Recibido del cliente",
            change: "Cambio entregado",
            total: "Total de la orden",
        },
    },
} as const;
