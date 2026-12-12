"use client";

import type * as React from "react";

import { motion, useReducedMotion } from "framer-motion";

import { DURATION } from "@/tokens";


/** Sale rápido y se posa despacio: lo que entra se ve casi puesto desde el principio. */
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
/** Entre un bloque y el siguiente. */
const STAGGER_SECONDS = 0.07;


interface RevealProps {
    /** Puesto del bloque en la entrada, de arriba abajo. */
    order: number;
    className?: string;
    children: React.ReactNode;
}


/**
 * Entrada de un bloque de la pantalla cuando el fantasma deja su sitio. Con
 * movimiento reducido solo funde, sin desplazarse.
 */
export default function Reveal({ order, className, children }: RevealProps) {
    const reduceMotion = useReducedMotion();
    const offset = reduceMotion ? 0 : 8;

    return (
        <motion.div
            className={className}
            // `transform` entero y no `y`, para que lo anime la GPU mientras
            // la página todavía está pintando las tarjetas.
            initial={{ opacity: 0, transform: `translateY(${offset}px)` }}
            animate={{ opacity: 1, transform: "translateY(0px)" }}
            transition={{ duration: DURATION.slow / 1000, delay: order * STAGGER_SECONDS, ease: EASE_OUT }}
        >
            {children}
        </motion.div>
    );
}
