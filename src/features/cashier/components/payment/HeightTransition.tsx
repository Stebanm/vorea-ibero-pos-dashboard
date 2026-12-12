"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { DURATION } from "@/tokens";

import { paymentMethodBodyVariants } from "./payment-modal.style";


const seconds = (ms: number) => ms / 1000;


/**
 * Acompaña el cambio de alto del contenido en lugar de saltar.
 *
 * Se mide el contenido con un ResizeObserver y se anima el alto del contenedor
 * hasta él. Corto (`DURATION.fast`) porque pasa en cada venta, y sin movimiento
 * con reduced motion: ahí el alto cambia en el acto.
 */
export default function HeightTransition({ children }: { children: ReactNode }) {
    const reduceMotion = useReducedMotion();

    const contentRef = useRef<HTMLDivElement>(null);
    const [height, setHeight] = useState<number | "auto">("auto");
    const [isAnimating, setIsAnimating] = useState(false);

    // Antes de pintar, para que el primer alto ya sea el medido y la apertura
    // del modal no arranque con una transición desde `auto`.
    useLayoutEffect(() => {
        const node = contentRef.current;
        if (!node) return;

        setHeight(node.offsetHeight);

        const observer = new ResizeObserver(([entry]) => {
            if (entry) setHeight(entry.borderBoxSize[0]?.blockSize ?? entry.contentRect.height);
        });

        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    return (
        <motion.div
            initial={false}
            animate={{ height }}
            transition={{ duration: reduceMotion ? 0 : seconds(DURATION.fast), ease: "easeOut" }}
            onAnimationStart={() => setIsAnimating(true)}
            onAnimationComplete={() => setIsAnimating(false)}
            className={paymentMethodBodyVariants({ clipping: isAnimating })}
        >
            <div ref={contentRef}>{children}</div>
        </motion.div>
    );
};
