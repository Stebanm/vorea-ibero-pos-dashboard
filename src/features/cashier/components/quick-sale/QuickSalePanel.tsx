"use client";

import { Dialog } from "@base-ui/react/dialog";
import { motion, useReducedMotion } from "framer-motion";
import { useRef } from "react";

import { GenericButton } from "@/components";
import { messages } from "@/messages";
import { DURATION, ICON_TOKENS } from "@/tokens";

import QuickSaleContent, { type QuickSaleContentProps } from "./QuickSaleContent";

import {
    quickSalePanelVariants,
    quickSaleSheetBackdropVariants,
    quickSaleSheetVariants,
    quickSaleTitleVariants,
} from "./quick-sale.style";


const COPY = messages.cashier.quickSale;
const TITLE_ID = "quick-sale-title";

const seconds = (ms: number) => ms / 1000;


interface QuickSalePanelProps extends QuickSaleContentProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /**
     * ¿Hay sitio para el panel al lado del catálogo?
     *
     * Decide el contenedor, no el aspecto: una columna en la página o una hoja
     * modal con su propio foco. Son dos árboles distintos y por eso no basta
     * con clases responsivas.
     */
    inline: boolean;
    /**
     * El basurero. Quien lo recibe decide si pide confirmación —con productos
     * en la venta— o si solo cierra el panel vacío.
     */
    onDiscard: () => void;
}


export default function QuickSalePanel({
    open,
    onOpenChange,
    inline,
    onDiscard,
    ...content
}: QuickSalePanelProps) {
    const reduceMotion = useReducedMotion();

    // La hoja recibe el foco al abrir, no su primer botón: el primero es el
    // basurero, y un Enter despistado no debería apuntar a descartar la venta.
    const sheetRef = useRef<HTMLDivElement>(null);

    // El basurero en rojo discreto (`danger`): descartar es irreversible, pero
    // no es la acción principal del panel y no debe competir con cobrar.
    const discardButton = (
        <GenericButton
            variant="danger"
            size="sm"
            icon={ICON_TOKENS.DELETE}
            aria-label={COPY.discard}
            title={COPY.discard}
            onClick={onDiscard}
        />
    );

    if (inline) {
        if (!open) return null;

        // Solo se anima la entrada. Al cerrar, la columna desaparece en el
        // acto: el catálogo recupera el ancho de inmediato y no queda un panel
        // fantasma desvaneciéndose sobre una rejilla que ya se reacomodó.
        return (
            <motion.aside
                aria-labelledby={TITLE_ID}
                initial={{
                    opacity: 0,
                    transform: reduceMotion ? "translateX(0px)" : "translateX(16px)",
                }}
                animate={{ opacity: 1, transform: "translateX(0px)" }}
                transition={{ duration: seconds(DURATION.normal), ease: "easeOut" }}
                className={quickSalePanelVariants()}
            >
                <QuickSaleContent
                    {...content}
                    title={
                        <h2 id={TITLE_ID} className={quickSaleTitleVariants()}>
                            {COPY.title}
                        </h2>
                    }
                    discardButton={discardButton}
                />
            </motion.aside>
        );
    }

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Backdrop className={quickSaleSheetBackdropVariants()} />

                <Dialog.Popup
                    ref={sheetRef}
                    initialFocus={sheetRef}
                    className={quickSaleSheetVariants()}
                >
                    <QuickSaleContent
                        {...content}
                        title={
                            <Dialog.Title className={quickSaleTitleVariants()}>
                                {COPY.title}
                            </Dialog.Title>
                        }
                        discardButton={discardButton}
                    />
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    );
};
