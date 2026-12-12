"use client";

import { Dialog } from "@base-ui/react/dialog";
import { motion, useReducedMotion } from "framer-motion";
import { useRef } from "react";

import { GenericButton } from "@/components";
import { modalBackdropVariants } from "@/components/modals/modal.style";
import { useGlobalLoading } from "@/hooks";
import { formatOrderNumber } from "@/features/orders/libs";
import { formatCurrency } from "@/lib/format";
import { formatMessage, messages } from "@/messages";

import type { SaleReceipt } from "../../interfaces";
import SuccessCheck from "./SuccessCheck";

import { motionState, REDUCED_FADE_VARIANTS, TEXT_VARIANTS } from "./sale-success.motion";
import {
    saleSuccessActionVariants,
    saleSuccessBodyVariants,
    saleSuccessDescriptionVariants,
    saleSuccessFooterVariants,
    saleSuccessHeadingVariants,
    saleSuccessLabelVariants,
    saleSuccessPopupVariants,
    saleSuccessRowVariants,
    saleSuccessSummaryVariants,
    saleSuccessTitleVariants,
    saleSuccessValueVariants,
} from "./sale-success.style";


const COPY = messages.cashier.success;
const METHODS = messages.cashier.payment.methods;


interface SaleSuccessModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Avisa cuando el modal terminó de abrirse o de cerrarse, animación incluida. */
    onOpenChangeComplete?: (open: boolean) => void;
    /** La orden que se acaba de cobrar. Sin ella no hay nada que contar. */
    receipt: SaleReceipt | null;
}


/**
 * La orden quedó creada.
 *
 * Reemplaza al aviso que salía al cobrar porque el cajero necesita dos cosas
 * de este momento que un aviso efímero no da: ver con calma el cambio que
 * tiene que entregar y, si hace falta, volver a imprimir lo que salió. Lo
 * demás de la orden ya lo vio en el cobro, así que aquí solo vuelven el
 * localizador, el total y el cambio.
 *
 * La comanda y, si se cobró, el comprobante ya salieron solos al crear la
 * orden; los botones son para reimprimirlos.
 *
 * Sale en cada venta y por eso no estorba: el foco empieza en "Nueva venta" y
 * Enter, Escape o un clic fuera lo cierran. La venta ya está guardada; cerrar
 * no pierde nada.
 */
export default function SaleSuccessModal({
    open,
    onOpenChange,
    onOpenChangeComplete,
    receipt,
}: SaleSuccessModalProps) {
    const reduceMotion = useReducedMotion();
    const closeRef = useRef<HTMLButtonElement>(null);

    // Si el cobro tardó, el loader global sigue a la vista unos instantes
    // después de que el backend respondió, encima de este modal. La secuencia
    // espera a que se vaya para no dibujar el check debajo del velo.
    const { isVisible: isLoaderVisible } = useGlobalLoading();
    const play = !isLoaderVisible;

    if (!receipt) return null;

    const appear = (index: number) => ({
        ...motionState(play),
        custom: index,
        variants: reduceMotion ? REDUCED_FADE_VARIANTS : TEXT_VARIANTS,
    });

    const description = receipt.customerName === undefined
        ? formatMessage(COPY.description, { number: formatOrderNumber(receipt.orderNumber) })
        : formatMessage(COPY.descriptionFor, {
            number: formatOrderNumber(receipt.orderNumber),
            name: receipt.customerName,
        });

    return (
        <Dialog.Root
            open={open}
            onOpenChange={onOpenChange}
            {...(onOpenChangeComplete && { onOpenChangeComplete })}
        >
            <Dialog.Portal>
                <Dialog.Backdrop className={modalBackdropVariants()} />

                <Dialog.Popup initialFocus={closeRef} className={saleSuccessPopupVariants()}>
                    <div className={saleSuccessBodyVariants()}>
                        <SuccessCheck play={play} />

                        <motion.div {...appear(0)} className={saleSuccessHeadingVariants()}>
                            <Dialog.Title className={saleSuccessTitleVariants()}>
                                {COPY.title}
                            </Dialog.Title>
                            <Dialog.Description className={saleSuccessDescriptionVariants()}>
                                {description}
                            </Dialog.Description>
                        </motion.div>

                        <motion.dl {...appear(1)} className={saleSuccessSummaryVariants()}>
                            <div className={saleSuccessRowVariants()}>
                                <dt className={saleSuccessLabelVariants()}>{COPY.buzzer}</dt>
                                <dd className={saleSuccessValueVariants()}>{receipt.buzzer}</dd>
                            </div>

                            <div className={saleSuccessRowVariants()}>
                                <dt className={saleSuccessLabelVariants()}>{COPY.total}</dt>
                                <dd className={saleSuccessValueVariants()}>
                                    {formatCurrency(receipt.total)}
                                </dd>
                            </div>

                            {/* En efectivo la última fila es el cambio, la cifra
                                que hay que contar ahora; en los medios
                                electrónicos no hay nada que entregar y basta con
                                recordar cómo pagó. */}
                            {receipt.method === "cash" ? (
                                <div className={saleSuccessRowVariants()}>
                                    <dt className={saleSuccessLabelVariants()}>{COPY.change}</dt>
                                    <dd className={saleSuccessValueVariants({ emphasis: "change" })}>
                                        {formatCurrency(receipt.change ?? 0)}
                                    </dd>
                                </div>
                            ) : (
                                <div className={saleSuccessRowVariants()}>
                                    <dt className={saleSuccessLabelVariants()}>{COPY.method}</dt>
                                    <dd className={saleSuccessValueVariants()}>
                                        {METHODS[receipt.method]}
                                    </dd>
                                </div>
                            )}
                        </motion.dl>
                    </div>

                    {/* El pie no se anima: los botones tienen que estar quietos y
                        a mano desde que el modal aparece. */}
                    <div className={saleSuccessFooterVariants()}>
                        <Dialog.Close
                            ref={closeRef}
                            render={
                                <GenericButton
                                    variant="primary"
                                    label={COPY.close}
                                    className={saleSuccessActionVariants({ role: "close" })}
                                />
                            }
                        />
                    </div>
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    );
};
