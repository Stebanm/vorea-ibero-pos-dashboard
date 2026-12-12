"use client";

import type { ReactNode } from "react";

import { GenericButton } from "@/components";
import { formatCurrency } from "@/lib/format";
import { formatPlural, messages } from "@/messages";

import type { SaleLine } from "../../interfaces";
import QuickSaleLine from "./QuickSaleLine";

import {
    quickSaleCheckoutVariants,
    quickSaleEmptyMessageVariants,
    quickSaleEmptyTitleVariants,
    quickSaleEmptyVariants,
    quickSaleHeaderVariants,
    quickSaleLinesVariants,
    quickSaleListVariants,
    quickSaleSectionCountVariants,
    quickSaleSectionHeadVariants,
    quickSaleSectionTitleVariants,
    quickSaleTotalLabelVariants,
    quickSaleTotalRowVariants,
    quickSaleTotalValueVariants,
} from "./quick-sale.style";


const COPY = messages.cashier.quickSale;
const ITEMS_TITLE_ID = "quick-sale-items-title";


export interface QuickSaleContentProps {
    lines: SaleLine[];
    total: number;
    itemCount: number;
    onIncrement: (productId: string) => void;
    onDecrement: (productId: string) => void;
    onLineNotesChange: (productId: string, notes: string) => void;
    /** Abre el cobro, donde se anotan el cliente, el localizador y el pago. */
    onPlaceOrder: () => void;
}


interface Props extends QuickSaleContentProps {
    /**
     * El título y el basurero los pone el contenedor: en la hoja móvil el
     * título tiene que ser el de Base UI para que el diálogo quede anunciado.
     */
    title: ReactNode;
    discardButton: ReactNode;
}


/**
 * Lo que se ve dentro del panel, igual en la columna y en la hoja.
 *
 * Se lee de arriba abajo en el orden en que se vende: qué se lleva, cuánto es
 * y el botón que lo cierra. A nombre de quién va y cómo paga se anotan en el
 * cobro, con el total delante. Las líneas se desplazan; la zona de
 * cobro no se mueve.
 */
export default function QuickSaleContent({
    title,
    discardButton,
    lines,
    total,
    itemCount,
    onIncrement,
    onDecrement,
    onLineNotesChange,
    onPlaceOrder,
}: Props) {
    const isEmpty = lines.length === 0;

    return (
        <>
            <div className={quickSaleHeaderVariants()}>
                {title}

                {discardButton}
            </div>

            <section aria-labelledby={ITEMS_TITLE_ID} className={quickSaleLinesVariants()}>
                <div className={quickSaleSectionHeadVariants()}>
                    <h3 id={ITEMS_TITLE_ID} className={quickSaleSectionTitleVariants()}>
                        {COPY.itemsTitle}
                    </h3>
                    <span className={quickSaleSectionCountVariants()}>
                        {formatPlural(COPY.itemCount, itemCount)}
                    </span>
                </div>

                {isEmpty ? (
                    <div className={quickSaleEmptyVariants()}>
                        <p className={quickSaleEmptyTitleVariants()}>{COPY.emptyTitle}</p>
                        <p className={quickSaleEmptyMessageVariants()}>{COPY.emptyDescription}</p>
                    </div>
                ) : (
                    <ul className={quickSaleListVariants()}>
                        {lines.map((line) => (
                            <QuickSaleLine
                                key={line.productId}
                                line={line}
                                onIncrement={onIncrement}
                                onDecrement={onDecrement}
                                onNotesChange={onLineNotesChange}
                            />
                        ))}
                    </ul>
                )}
            </section>

            <div className={quickSaleCheckoutVariants()}>
                <div className={quickSaleTotalRowVariants()}>
                    <span className={quickSaleTotalLabelVariants()}>{COPY.total}</span>
                    <span className={quickSaleTotalValueVariants()}>{formatCurrency(total)}</span>
                </div>

                <GenericButton
                    size="xl"
                    fullWidth
                    label={COPY.placeOrder}
                    disabled={isEmpty}
                    onClick={onPlaceOrder}
                />
            </div>
        </>
    );
};
