import {
    useMotionTemplate,
    type HTMLMotionProps,
    type MotionStyle,
    type MotionValue,
} from "framer-motion";

import { DURATION } from "@/tokens";


/**
 * Movimiento del Sidebar
 *
 * Al colapsar o expandir solo cambia el ancho; la posición de iconos, avatar y
 * logo es la misma en los dos modos, así que nada salta. Lo único que entra y
 * sale son los textos y los controles que no caben en el riel, y lo hacen con
 * un fundido de opacidad, sin desplazamiento: el panel ya se está moviendo y
 * otro movimiento encima se lee como ruido.
 *
 * Salen rápido, antes de que el panel encoja lo bastante como para cortarlos.
 * Entran con un pequeño retraso, cuando el panel ya ha abierto casi todo su
 * ancho, para que no se vean apretados ni con puntos suspensivos mientras
 * crece.
 */


/** framer-motion pide segundos; los tokens guardan milisegundos. */
const seconds = (ms: number) => ms / 1000;

/** El mismo ease-out fuerte que usa el acordeón. */
const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

/** Lo que tarda el panel en abrir lo suficiente para que el texto quepa. */
const ENTER_DELAY = seconds(DURATION.instant);


type FadeProps = Pick<HTMLMotionProps<"span">, "initial" | "animate" | "exit">;


/**
 * Estilo que publica el ancho animado como `--sidebar-width`. Lo usan el panel
 * (para su ancho) y el contenedor de la página (para su relleno), cada uno en
 * su propio elemento porque la variable está registrada sin herencia en
 * `style.css`.
 *
 * `MotionStyle` no tipa variables CSS, de ahí el cast; es el mismo que hace
 * `AlertToaster` con `CSSProperties`.
 */
export function useSidebarWidthStyle(sidebarWidth: MotionValue<number>): MotionStyle {
    const width = useMotionTemplate`${sidebarWidth}px`;

    return { "--sidebar-width": width } as MotionStyle;
};


/**
 * Fundido de lo que solo existe con el sidebar desplegado: etiquetas, marca,
 * chevrons, nombre de la cuenta y los botones de la cabecera.
 *
 * Con movimiento reducido aparece y desaparece sin transición.
 */
export function sidebarRevealMotion(prefersReducedMotion: boolean | null): FadeProps {
    if (prefersReducedMotion) {
        return { initial: false, animate: { opacity: 1 }, exit: { opacity: 0, transition: { duration: 0 } } };
    };

    return {
        initial: { opacity: 0 },
        animate: {
            opacity: 1,
            transition: { delay: ENTER_DELAY, duration: seconds(DURATION.normal), ease: EASE_OUT },
        },
        exit: {
            opacity: 0,
            transition: { duration: seconds(DURATION.instant), ease: EASE_OUT },
        },
    };
};


/**
 * Botón de expandir del riel: entra cuando el panel ya terminó de cerrarse,
 * para no aparecer flotando sobre el contenido mientras el borde se mueve.
 * Crece desde 95 y no desde cero.
 */
export function sidebarExpandButtonMotion(prefersReducedMotion: boolean | null): FadeProps {
    if (prefersReducedMotion) {
        return { initial: false, animate: { opacity: 1 }, exit: { opacity: 0, transition: { duration: 0 } } };
    };

    return {
        initial: { opacity: 0, scale: 0.95 },
        animate: {
            opacity: 1,
            scale: 1,
            transition: { delay: seconds(DURATION.normal), duration: seconds(DURATION.fast), ease: EASE_OUT },
        },
        exit: {
            opacity: 0,
            transition: { duration: seconds(DURATION.instant), ease: EASE_OUT },
        },
    };
};
