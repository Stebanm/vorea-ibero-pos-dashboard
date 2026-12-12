"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Minus, Plus } from "lucide-react";

import { GenericButton, TextField } from "@/components";
import { formatCurrency } from "@/lib/format";
import { formatMessage, messages } from "@/messages";
import { DURATION, ICON_TOKENS } from "@/tokens";

import type { SaleLine } from "../../interfaces";
import { LINE_NOTES_MAX_LENGTH } from "../../libs";

import {
    quickSaleLineNameVariants,
    quickSaleLineNoteFieldVariants,
    quickSaleLineNoteFieldWrapperVariants,
    quickSaleLineTextVariants,
    quickSaleLineTotalVariants,
    quickSaleLineUnitVariants,
    quickSaleLineVariants,
    quickSaleStepperValueVariants,
    quickSaleStepperVariants,
} from "./quick-sale.style";


const COPY = messages.cashier.quickSale;

const seconds = (ms: number) => ms / 1000;


interface QuickSaleLineProps {
    line: SaleLine;
    onIncrement: (productId: string) => void;
    onDecrement: (productId: string) => void;
    onNotesChange: (productId: string, notes: string) => void;
}


/**
 * Un renglón de la venta: qué, cuántos y cuánto, de izquierda a derecha.
 *
 * Solo anima la entrada —4px y un fundido— para que se note dónde cayó el
 * producto recién tocado. La cantidad y el total cambian sin animar: se tocan
 * decenas de veces por venta y cualquier transición los haría sentir lentos.
 * Al quitarla tampoco se anima; la lista se cierra de inmediato.
 *
 * La nota va siempre a la vista y vacía, en una sola línea debajo del
 * producto: escribirla es tocar el campo, sin un paso antes.
 */
export default function QuickSaleLine({
    line,
    onIncrement,
    onDecrement,
    onNotesChange,
}: QuickSaleLineProps) {
    const reduceMotion = useReducedMotion();
    const isLast = line.quantity === 1;

    return (
        <motion.li
            initial={{
                opacity: 0,
                transform: reduceMotion ? "translateY(0px)" : "translateY(4px)",
            }}
            animate={{ opacity: 1, transform: "translateY(0px)" }}
            transition={{ duration: seconds(DURATION.fast), ease: "easeOut" }}
            className={quickSaleLineVariants()}
        >
            <div className={quickSaleLineTextVariants()}>
                <p className={quickSaleLineNameVariants()}>{line.name}</p>
                <p className={quickSaleLineUnitVariants()}>
                    {formatMessage(COPY.unitPrice, { price: formatCurrency(line.unitPrice) })}
                </p>
            </div>

            <div className={quickSaleStepperVariants()}>
                {/* Con una sola unidad, restar es quitar la línea: el icono
                    cambia a la papelera para que no sorprenda. */}
                <GenericButton
                    variant="ghost"
                    size="sm"
                    icon={isLast ? ICON_TOKENS.DELETE : Minus}
                    aria-label={formatMessage(isLast ? COPY.remove : COPY.decrease, {
                        name: line.name,
                    })}
                    onClick={() => onDecrement(line.productId)}
                />

                <span aria-live="polite" className={quickSaleStepperValueVariants()}>
                    {line.quantity}
                </span>

                <GenericButton
                    variant="ghost"
                    size="sm"
                    icon={Plus}
                    aria-label={formatMessage(COPY.increase, { name: line.name })}
                    onClick={() => onIncrement(line.productId)}
                />
            </div>

            <p className={quickSaleLineTotalVariants()}>
                {formatCurrency(line.unitPrice * line.quantity)}
            </p>

            <TextField
                size="sm"
                leftIcon={<ICON_TOKENS.ORDER_NOTE aria-hidden="true" />}
                aria-label={formatMessage(COPY.noteLabel, { name: line.name })}
                placeholder={COPY.notePlaceholder}
                value={line.notes ?? ""}
                onChange={(value) => onNotesChange(line.productId, value)}
                maxLength={LINE_NOTES_MAX_LENGTH}
                autoComplete="off"
                className={quickSaleLineNoteFieldWrapperVariants()}
                fieldClassName={quickSaleLineNoteFieldVariants()}
            />
        </motion.li>
    );
};
