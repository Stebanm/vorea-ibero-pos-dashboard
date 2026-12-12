import { cva } from "class-variance-authority";

import { RADIUS_FULL_CLASS, RADIUS_SEMANTIC, SPACING_CLASS, SURFACE_SIZE, TYPOGRAPHY } from "@/tokens";


/**
 * Estilos del listado de órdenes en tarjetas.
 *
 * Cada tarjeta se lee de arriba abajo en el orden en que se pregunta en el
 * mostrador: cuál es y en qué va, de quién es, desde cuándo y cuánto lleva, y
 * cuánto cuesta. Solo el cliente y el localizador llevan rótulo, porque son
 * los dos datos que se confunden entre sí; la fecha y el tiempo se reconocen
 * por su forma.
 *
 * Las tarjetas van directo sobre el fondo de la página y no dentro de un
 * panel, porque una tarjeta dentro de otra solo añade bordes.
 */


/* ── Rejilla ─────────────────────────────────────────────────────────────── */

/**
 * Columnas de 20rem como mínimo: caben la etiqueta y la fecha completa en una
 * línea, y el número de columnas lo decide el ancho y no un punto de corte,
 * porque el sidebar plegado o abierto cambia el sitio que queda.
 *
 * Mientras llega otra página, la que se ve se apaga un poco: dice que algo
 * cambia sin vaciar la pantalla.
 */
export const ordersGridVariants = cva(
    [
        "grid grid-cols-[repeat(auto-fill,minmax(min(20rem,100%),1fr))]",
        SPACING_CLASS.gap.lg,
        "transition-opacity duration-150 ease-out motion-reduce:transition-none",
    ],
    {
        variants: {
            stale: {
                true: "opacity-60",
                false: "opacity-100",
            },
        },
        defaultVariants: { stale: false },
    }
);


/**
 * Celda de la rejilla. Las tarjetas entran con un fundido corto y escalonado
 * (el retraso lo pone el componente) al cargar o al cambiar de página; es lo
 * único que se mueve.
 */
export const ordersGridItemVariants = cva([
    "flex min-w-0",
    "transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none",
    "starting:translate-y-1 starting:opacity-0",
]);


/* ── Tarjeta ─────────────────────────────────────────────────────────────── */

/**
 * Raíz.
 *
 * Toda la tarjeta abre el detalle: el botón del número se estira por encima
 * con un pseudoelemento, así el blanco es grande y sigue habiendo un solo
 * control para el teclado y el lector de pantalla. Por eso el foco se pinta
 * en la tarjeta y no en el número.
 *
 * Borde y no sombra, como las demás superficies fijas. Al pasar el cursor se
 * oscurece el borde y al pulsar la tarjeta cede un poco, que es lo que dice
 * que se puede pulsar. Una cancelada no baja el contraste del texto: solo se
 * apaga la superficie.
 */
export const orderCardVariants = cva(
    [
        "relative flex w-full min-w-0 flex-col border",
        RADIUS_SEMANTIC.surface,
        SURFACE_SIZE.lg.paddingClass,
        SPACING_CLASS.gap.lg,
        "transition-[border-color,scale] duration-150 ease-out motion-reduce:transition-none",
        "hover:border-neutral-300 active:scale-[0.99]",
        "has-focus-visible:ring-2 has-focus-visible:ring-primary-main/30",
    ],
    {
        variants: {
            cancelled: {
                true: "border-neutral-200 bg-neutral-100",
                false: "border-neutral-200 bg-white",
            },
        },
        defaultVariants: { cancelled: false },
    }
);


/** Número e insignias en una línea. */
export const orderCardHeaderVariants = cva([
    "flex min-w-0 items-center justify-between",
    SPACING_CLASS.gap.md,
]);


/**
 * El cobro y el estado, juntos en el borde derecho. No ceden: un número largo
 * se recorta antes que ellos.
 */
export const orderCardBadgesVariants = cva([
    "flex shrink-0 items-center",
    SPACING_CLASS.gap.sm,
]);


/**
 * Número de la orden, el título de la tarjeta. Es por lo que se pregunta en
 * el mostrador, así que es lo que más pesa arriba, y con cifras del mismo
 * ancho las tarjetas quedan alineadas aunque cambie el número.
 */
export const orderCardTitleVariants = cva([
    "min-w-0 truncate text-neutral-900 tabular-nums",
    TYPOGRAPHY.h5,
]);


/**
 * El botón ocupa toda la tarjeta con `after:inset-0`; el pseudoelemento no se
 * ve, solo recibe el clic. El contorno propio se quita porque el anillo lo
 * pinta la tarjeta entera.
 */
export const orderCardOpenButtonVariants = cva([
    "cursor-pointer text-left outline-none",
    "after:absolute after:inset-0 after:content-['']",
]);


/* ── Datos ───────────────────────────────────────────────────────────────── */

/** Bloque central: cliente y localizador arriba, fecha y tiempo debajo. */
export const orderCardBodyVariants = cva([
    "flex min-w-0 flex-col",
    SPACING_CLASS.gap.md,
]);


/**
 * Cliente y localizador lado a lado. El cliente se lleva todo el ancho que
 * sobra porque es el que puede ser largo; el localizador es un número corto y
 * se queda pegado al borde derecho, en la misma columna que la insignia y el
 * total.
 */
export const orderCardFactsVariants = cva([
    "grid grid-cols-[minmax(0,1fr)_auto]",
    SPACING_CLASS.gap.lg,
]);


export const orderCardFactVariants = cva(["flex min-w-0 flex-col"], {
    variants: {
        align: {
            start: "items-start text-left",
            end: "items-end text-right",
        },
    },
    defaultVariants: { align: "start" },
});


/**
 * Rótulo en mayúsculas y negrita. Un escalón de gris por debajo del valor
 * para que se lea primero el nombre y no la palabra "cliente".
 */
export const orderCardFactLabelVariants = cva([
    "text-neutral-600",
    TYPOGRAPHY.overline,
]);


/**
 * Valor. Un nombre largo se corta en una línea con puntos suspensivos y se
 * lee completo al pasar el cursor; partirlo haría tarjetas de alturas
 * distintas.
 */
export const orderCardFactValueVariants = cva(
    ["max-w-full truncate tabular-nums", TYPOGRAPHY.bodyMd],
    {
        variants: {
            // La raya de un dato que falta va en gris claro para no competir
            // con los que sí están.
            empty: {
                true: "text-neutral-400 select-none",
                false: "text-neutral-800",
            },
        },
        defaultVariants: { empty: false },
    }
);


/** Fecha y tiempo, uno debajo del otro y sin rótulo. */
export const orderCardTimelineVariants = cva([
    "flex min-w-0 flex-col",
    SPACING_CLASS.gap.xs,
]);


/** Fecha de creación. Contexto, no lo que se busca: va en gris. */
export const orderCardDateVariants = cva([
    "truncate text-neutral-600 tabular-nums",
    TYPOGRAPHY.bodySm,
]);


/**
 * Cuánto lleva la orden. Con su icono y un grosor más que la fecha, porque es
 * lo que decide qué se despacha primero.
 */
export const orderCardWaitingVariants = cva([
    "flex min-w-0 items-center text-neutral-800",
    SPACING_CLASS.gap.xs,
    TYPOGRAPHY.labelMd,
]);


/** El icono acompaña al tiempo sin competir con él. */
export const orderCardWaitingIconVariants = cva(["shrink-0 text-neutral-500"]);


export const orderCardWaitingTextVariants = cva(["truncate"]);


/* ── Pie ─────────────────────────────────────────────────────────────────── */

/**
 * Artículos y total.
 *
 * `mt-auto` los ancla abajo para que en todas las tarjetas de una fila queden
 * a la misma altura, aunque unas muestren el tiempo y otras no; el filete los
 * separa de los datos sin otra caja.
 */
export const orderCardFooterVariants = cva([
    "mt-auto flex min-w-0 items-baseline justify-between border-t border-neutral-200 pt-4",
    SPACING_CLASS.gap.md,
]);


export const orderCardItemCountVariants = cva([
    "shrink-0 text-neutral-600 tabular-nums",
    TYPOGRAPHY.bodySm,
]);


/**
 * Total. Lo más grande de la tarjeta junto al número: arriba a la izquierda
 * cuál es y abajo a la derecha cuánto vale.
 */
export const orderCardTotalVariants = cva([
    "min-w-0 truncate text-neutral-900 tabular-nums",
    TYPOGRAPHY.h4,
]);


/* ── Fantasma de carga ───────────────────────────────────────────────────── */

/** Misma caja que una tarjeta real, para que la rejilla no salte al llegar los datos. */
export const orderCardSkeletonVariants = cva([
    "flex w-full min-w-0 flex-col border border-neutral-200 bg-white",
    RADIUS_SEMANTIC.surface,
    SURFACE_SIZE.lg.paddingClass,
    SPACING_CLASS.gap.lg,
]);


export const orderCardSkeletonRowVariants = cva([
    "flex items-center justify-between",
    SPACING_CLASS.gap.md,
]);


/** Rótulo y valor apilados, como en la tarjeta. */
export const orderCardSkeletonFactVariants = cva(["flex flex-col"], {
    variants: {
        align: {
            start: "items-start",
            end: "items-end",
        },
    },
    defaultVariants: { align: "start" },
});


export const orderCardSkeletonBarVariants = cva(
    ["block bg-neutral-300 animate-pulse motion-reduce:animate-none", RADIUS_FULL_CLASS],
    {
        variants: {
            // Los altos replican el interlineado de cada línea de texto.
            line: {
                title: "my-1.5 h-3.5 w-16",
                badge: "h-6 w-20",
                label: "my-1 h-2 w-16",
                value: "my-1.5 h-2.5 w-28",
                short: "my-1.5 h-2.5 w-6",
                date: "my-1 h-3 w-44",
                waiting: "my-1 h-3 w-24",
                count: "my-1 h-3 w-16",
                total: "my-1.5 h-4 w-24",
            },
        },
        defaultVariants: { line: "value" },
    }
);
