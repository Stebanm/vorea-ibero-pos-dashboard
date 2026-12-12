import { cva } from "class-variance-authority";

import { RADIUS_FULL_CLASS, RADIUS_SEMANTIC, SPACING_CLASS, SURFACE_SIZE, TRANSITION, TYPOGRAPHY } from "@/tokens";


/**
 * Estilos de CloseCashModal
 *
 * El cierre se lee de arriba abajo como se hace en el mostrador: cuánto tiene
 * que haber en el cajón, qué más se vendió en el turno, cuánto se contó y en
 * qué quedó la diferencia. Cada bloque lleva su título para encontrarlo sin
 * leer las cifras.
 *
 * Solo el primero va sobre una superficie hundida, y a propósito: es la cuenta
 * que se cuadra contra el conteo. El resumen del turno se informa pero no se
 * cuenta, así que va plano y un punto más tenue.
 */


/** El formulario dentro del cuerpo del modal: los bloques bien separados. */
export const closeCashBodyVariants = cva(["flex flex-col pb-2", SPACING_CLASS.gap.xl]);


/* ── Encabezado ─────────────────────────────────────────────────────────── */

/**
 * La bajada, un escalón por debajo del cuerpo.
 *
 * Es una instrucción que se lee una vez; en el tamaño del cuerpo competía con
 * las cifras, que son lo que se viene a mirar. Es la misma que usa el cobro.
 */
export const closeCashDescriptionVariants = cva(["text-neutral-600", TYPOGRAPHY.bodySm]);


/* ── Secciones ──────────────────────────────────────────────────────────── */

/**
 * Un bloque: su título y, debajo, lo suyo.
 *
 * Entre bloques no hay líneas: el resumen ya termina con la raya de su total
 * y otra debajo se leía como dos cortes seguidos. Los separa el aire (`gap-6`
 * del cuerpo) y, en el conteo, la etiqueta del campo hace de título.
 */
export const closeCashSectionVariants = cva(["flex flex-col", SPACING_CLASS.gap.md]);

export const closeCashSectionTitleVariants = cva(["text-neutral-800", TYPOGRAPHY.subtitleSm]);


/* ── Cifras ─────────────────────────────────────────────────────────────── */

/**
 * La lista de cifras de un bloque.
 *
 * `cash` es la cuenta del cajón, en superficie hundida y con su relleno;
 * `plain` es el resumen, sin caja: dos superficies grises seguidas partirían
 * el modal en pisos.
 */
export const closeCashListVariants = cva(["flex flex-col", SPACING_CLASS.gap.sm], {
    variants: {
        surface: {
            cash: ["bg-neutral-100", SURFACE_SIZE.lg.paddingClass, RADIUS_SEMANTIC.surface],
            plain: "",
        },
    },
    defaultVariants: { surface: "plain" },
});

export const closeCashRowVariants = cva(
    ["flex items-baseline justify-between", SPACING_CLASS.gap.md],
    {
        variants: {
            emphasis: {
                regular: ["text-neutral-700", TYPOGRAPHY.bodyMd],
                /**
                 * El resultado de la suma, con una raya encima como en papel.
                 * La raya es un tono más oscura que el fondo hundido, si no se
                 * pierde.
                 */
                result: [
                    "mt-1 border-t border-neutral-300 pt-3 text-neutral-800",
                    TYPOGRAPHY.subtitleMd,
                ],
                /** Lo que entró por otros medios: se informa, no se cuenta. */
                muted: ["text-neutral-600", TYPOGRAPHY.bodyMd],
                /** El total vendido cierra el resumen, también con su raya. */
                total: [
                    "mt-1 border-t border-neutral-200 pt-3 text-neutral-800",
                    TYPOGRAPHY.subtitleMd,
                ],
            },
        },
        defaultVariants: { emphasis: "regular" },
    }
);

/** Cifras tabulares: los dígitos de cada fila quedan en columna. */
export const closeCashValueVariants = cva(["shrink-0 tabular-nums"], {
    variants: {
        size: {
            inherit: "",
            /** El efectivo esperado: la cifra contra la que se cuenta. */
            result: TYPOGRAPHY.h5,
        },
    },
    defaultVariants: { size: "inherit" },
});


/**
 * El hueco de una cifra mientras el cuadre llega del backend.
 *
 * Una barra que late y no un cero ni una raya: un cero se leería como "no hubo
 * ventas", y la raya no deja ver que algo está en camino. Cada barra tiene el
 * alto del texto que la reemplaza, así la fila no salta cuando llega la cifra.
 */
export const closeCashValueSkeletonVariants = cva(
    ["inline-block bg-neutral-200 animate-pulse motion-reduce:animate-none", RADIUS_FULL_CLASS],
    {
        variants: {
            size: {
                inherit: "h-4 w-20",
                result: "h-6 w-28",
            },
        },
        defaultVariants: { size: "inherit" },
    }
);

/** Lo que el lector de pantalla dice en lugar de la barra. */
export const closeCashScreenReaderVariants = cva(["sr-only"]);


/* ── Diferencia ─────────────────────────────────────────────────────────── */

/**
 * Lo contado contra lo esperado.
 *
 * Ocupa siempre su sitio, también antes de contar, para que el modal no crezca
 * al escribir el primer dígito. El fondo toma el color del resultado: es la
 * respuesta del cierre y se tiene que leer de reojo mientras se cuenta el
 * dinero. Solo cambia el color, sin movimiento: se actualiza con cada tecla.
 */
export const closeCashDifferenceVariants = cva(
    [
        "flex min-h-14 items-center justify-between",
        SURFACE_SIZE.lg.paddingClass,
        SPACING_CLASS.gap.md,
        RADIUS_SEMANTIC.surface,
        TRANSITION.colors,
    ],
    {
        variants: {
            tone: {
                empty: "bg-neutral-100 text-neutral-600",
                success: "bg-success-lighter text-success-darker",
                info: "bg-info-lighter text-info-darker",
                error: "bg-error-lighter text-error-dark",
            },
        },
        defaultVariants: { tone: "empty" },
    }
);

export const closeCashDifferenceLabelVariants = cva([TYPOGRAPHY.bodyMd]);

export const closeCashDifferenceValueVariants = cva(["tabular-nums", TYPOGRAPHY.subtitleLg]);


/* ── Pie ────────────────────────────────────────────────────────────────── */

/**
 * El pie del modal, que en el segundo paso se parte en dos filas: la pregunta
 * arriba y los botones debajo. En una sola fila no cabían en el ancho `md` y
 * cada botón se partía en dos líneas.
 */
export const closeCashFooterVariants = cva(["sm:flex-wrap"]);


/**
 * La pregunta del segundo paso, en su propia fila sobre los botones y en el
 * color de la diferencia, para que se lea como la misma cifra que ya estaba en
 * el recuadro y no como un aviso nuevo.
 *
 * Es lo único que entra al pasar a confirmar: sube 4px con un fundido, sin
 * mover el modal. Los botones no se reemplazan, solo cambian de texto, para
 * que el foco siga en el mismo sitio y Enter dos veces sea un camino válido.
 * En el móvil el pie va en columna invertida y la pregunta tiene que quedar
 * encima de los botones, de ahí `order-last`.
 */
export const closeCashConfirmPromptVariants = cva([
    "order-last sm:order-first sm:basis-full",
    TYPOGRAPHY.subtitleSm,
    "transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none",
    "starting:translate-y-1 starting:opacity-0",
], {
    variants: {
        tone: {
            info: "text-info-darker",
            error: "text-error-dark",
        },
    },
});
