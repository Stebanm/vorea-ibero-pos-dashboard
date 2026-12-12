"use client";

import { ArrowRight } from "lucide-react";

import { formatCurrency } from "@/lib/format";
import { formatPlural, messages } from "@/messages";
import { CONTROL_SIZE, ICON_STROKE_BY_SIZE } from "@/tokens";

import {
    quickSaleSummaryBarActionVariants,
    quickSaleSummaryBarAmountVariants,
    quickSaleSummaryBarVariants,
} from "./quick-sale.style";


const COPY = messages.cashier.quickSale;


interface QuickSaleSummaryBarProps {
    itemCount: number;
    total: number;
    onOpen: () => void;
}


/**
 * Recordatorio de la venta en pantallas pequeñas.
 *
 * Sin columna lateral, cerrar la hoja escondería la venta entera; la barra la
 * mantiene a la vista —cuántos productos y cuánto— y la reabre de un toque.
 */
export default function QuickSaleSummaryBar({ itemCount, total, onOpen }: QuickSaleSummaryBarProps) {
    return (
        <button type="button" onClick={onOpen} className={quickSaleSummaryBarVariants()}>
            <span className={quickSaleSummaryBarAmountVariants()}>
                {formatPlural(COPY.itemCount, itemCount)} · {formatCurrency(total)}
            </span>

            <span className={quickSaleSummaryBarActionVariants()}>
                {COPY.summaryBar}
                <ArrowRight
                    aria-hidden="true"
                    size={CONTROL_SIZE.md.iconSize}
                    strokeWidth={ICON_STROKE_BY_SIZE.md}
                />
            </span>
        </button>
    );
};
