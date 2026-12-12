import type { Transition, Variants } from "framer-motion";

import { DURATION } from "@/tokens";


/**
 * Movimiento del modal de orden creada
 *
 * Este modal sale en cada venta, decenas de veces por turno, así que la
 * secuencia entera dura menos de medio segundo y nada de ella bloquea: el
 * botón principal tiene el foco desde el primer fotograma y Enter cierra
 * aunque el check siga dibujándose.
 *
 * El orden es el de la lectura: el medallón se posa, el trazo del check se
 * dibuja de un tirón, el halo se abre una sola vez cuando el trazo va por la
 * mitad, y los textos suben 4px detrás. El panel no se anima aquí: entra con
 * el mismo fundido y zoom de todos los modales del sistema.
 *
 * Todo va en dos estados, `hidden` y `shown`, porque la secuencia no siempre
 * arranca al abrir: si el cobro tardó, el loader global sigue encima unos
 * instantes y el check se dibujaría debajo, sin que nadie lo viera. El modal
 * la retiene en `hidden` hasta que el loader se va.
 *
 * Transformaciones como cadena (`transform: "scale(...)"`) y no con los atajos
 * `scale`/`y`: así framer-motion las puede delegar al compositor y no se
 * traban si el hilo principal está ocupado refrescando las órdenes, que es
 * justo lo que pasa al cobrar.
 */


/** framer-motion pide segundos; los tokens guardan milisegundos. */
const seconds = (ms: number) => ms / 1000;

/** El mismo ease-out fuerte del sidebar: arranca rápido y se posa. */
const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

/** Cuándo empieza a dibujarse el check: con el medallón ya casi en su sitio. */
const CHECK_DELAY = seconds(DURATION.instant);

/** Cuánto tarda el trazo. Entre `normal` y `slow`: se tiene que ver dibujarse. */
const CHECK_DURATION = 0.26;

/** Los textos arrancan con el check a medio dibujar, separados 40ms. */
const TEXT_DELAY = CHECK_DELAY + 0.08;
const TEXT_STAGGER = 0.04;


export const MEDALLION_VARIANTS: Variants = {
    hidden: { opacity: 0, transform: "scale(0.85)" },
    shown: {
        opacity: 1,
        transform: "scale(1)",
        // Un muelle con rebote mínimo: el medallón se asienta en vez de frenar
        // en seco, sin el bote de juguete que desentona en un panel de trabajo.
        transition: { type: "spring", duration: 0.4, bounce: 0.25 },
    },
};


export const CHECK_PATH_VARIANTS: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    shown: {
        pathLength: 1,
        opacity: 1,
        transition: {
            pathLength: { delay: CHECK_DELAY, duration: CHECK_DURATION, ease: EASE_OUT },
            // La opacidad solo esconde el punto redondo del extremo del trazo
            // mientras su largo es cero.
            opacity: { delay: CHECK_DELAY, duration: 0.01 },
        },
    },
};


export const HALO_VARIANTS: Variants = {
    hidden: { opacity: 0, transform: "scale(1)" },
    shown: {
        opacity: [0.45, 0],
        transform: ["scale(1)", "scale(1.6)"],
        transition: {
            delay: CHECK_DELAY + CHECK_DURATION / 2,
            duration: seconds(DURATION.slower),
            ease: EASE_OUT,
        },
    },
};


/**
 * Entrada de los bloques de texto, escalonada por su posición (`custom`).
 *
 * La cascada se lee como tal y aun así el resumen está quieto antes de que la
 * mirada baje del título.
 */
export const TEXT_VARIANTS: Variants = {
    hidden: { opacity: 0, transform: "translateY(4px)" },
    shown: (index: number) => ({
        opacity: 1,
        transform: "translateY(0px)",
        transition: {
            delay: TEXT_DELAY + index * TEXT_STAGGER,
            duration: seconds(DURATION.normal),
            ease: EASE_OUT,
        },
    }),
};


/**
 * Con reduced motion no hay escala, trazo ni desplazamiento: el check y los
 * textos aparecen completos con un fundido corto, que sigue diciendo "algo
 * cambió" sin mover nada.
 */
export const REDUCED_FADE_VARIANTS: Variants = {
    hidden: { opacity: 0 },
    shown: {
        opacity: 1,
        transition: { duration: seconds(DURATION.fast), ease: "easeOut" } satisfies Transition,
    },
};


/** Las dos posiciones de la secuencia, para `initial` y `animate`. */
export const motionState = (play: boolean) => ({
    initial: "hidden",
    animate: play ? "shown" : "hidden",
}) as const;
