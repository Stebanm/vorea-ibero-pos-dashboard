"use client";

import { motion, useReducedMotion } from "framer-motion";

import { CONTROL_SIZE, ICON_STROKE } from "@/tokens";

import {
    CHECK_PATH_VARIANTS,
    HALO_VARIANTS,
    MEDALLION_VARIANTS,
    motionState,
    REDUCED_FADE_VARIANTS,
} from "./sale-success.motion";
import {
    saleSuccessCheckVariants,
    saleSuccessHaloVariants,
    saleSuccessMedallionVariants,
} from "./sale-success.style";


/** El mismo glifo que el `Check` de lucide, en un solo trazo para poder dibujarlo. */
const CHECK_PATH = "M20 6 9 17l-5-5";


interface SuccessCheckProps {
    /** Arranca la secuencia. Mientras sea `false` el check espera escondido. */
    play: boolean;
}


/**
 * El check que confirma la orden.
 *
 * No usa el icono de `ICON_TOKENS.SUCCESS`: el círculo de ese glifo ya lo pone
 * el medallón y, para que el trazo se dibuje, el check tiene que ser un único
 * `path` animable. Es decorativo; el anuncio lo hace el título del diálogo.
 *
 * Los hijos heredan el estado del padre (`hidden` / `shown`), así que la
 * secuencia se arranca en un solo sitio.
 */
export default function SuccessCheck({ play }: SuccessCheckProps) {
    const reduceMotion = useReducedMotion();
    const iconSize = CONTROL_SIZE["2xl"].iconSize;

    if (reduceMotion) {
        return (
            <motion.div
                {...motionState(play)}
                variants={REDUCED_FADE_VARIANTS}
                aria-hidden="true"
                className={saleSuccessCheckVariants()}
            >
                <span className={saleSuccessMedallionVariants()}>
                    <CheckGlyph size={iconSize} />
                </span>
            </motion.div>
        );
    }

    return (
        <motion.div {...motionState(play)} aria-hidden="true" className={saleSuccessCheckVariants()}>
            <motion.span variants={HALO_VARIANTS} className={saleSuccessHaloVariants()} />

            <motion.span variants={MEDALLION_VARIANTS} className={saleSuccessMedallionVariants()}>
                <CheckGlyph size={iconSize} animated />
            </motion.span>
        </motion.div>
    );
};


function CheckGlyph({ size, animated = false }: { size: number; animated?: boolean }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={ICON_STROKE.bold}
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            {animated
                ? <motion.path d={CHECK_PATH} variants={CHECK_PATH_VARIANTS} />
                : <path d={CHECK_PATH} />}
        </svg>
    );
}
