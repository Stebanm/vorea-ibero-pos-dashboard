"use client";

import { useRef, useState } from "react";

import { Alert, GenericButton, NumberField } from "@/components";
import { formatCurrency } from "@/lib/format";
import { messages } from "@/messages";
import { CONTROL_SIZE, ICON_STROKE_BY_SIZE, ICON_TOKENS } from "@/tokens";

import { OPENING_AMOUNT_PRESETS } from "../../libs";
import AmountChip from "../amount/AmountChip";

import {
    openCashDescriptionVariants,
    openCashFieldVariants,
    openCashFormVariants,
    openCashIconVariants,
    openCashPresetsVariants,
    openCashScreenVariants,
    openCashTextVariants,
    openCashTitleVariants,
} from "./open-cash-screen.style";


const COPY = messages.cashier.open;


interface OpenCashScreenProps {
    onOpen: (openingAmount: number) => void;
    /** Se sabe en qué sucursal abrir y nada lo impide. */
    canOpen: boolean;
    /** El usuario no tiene sucursal: no hay formulario que llenar. */
    isWithoutBranch: boolean;
    /** Quedó una venta sin cobrar de antes de que la caja se cerrara. */
    hasPendingSale: boolean;
    /** La apertura va al backend; mientras tanto no se puede pedir otra. */
    isOpening: boolean;
}


/**
 * Apertura de caja.
 *
 * Va en la propia página y no en un modal: con la caja cerrada no hay nada más
 * que hacer, así que interrumpir con un diálogo sería un paso de más. Es un
 * formulario para que Enter abra la caja sin buscar el botón.
 *
 * Sin sucursal el formulario no aparece: la base y el botón solo invitarían a
 * intentar algo que el backend siempre va a rechazar.
 */
export default function OpenCashScreen({
    onOpen,
    canOpen,
    isWithoutBranch,
    hasPendingSale,
    isOpening,
}: OpenCashScreenProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [amount, setAmount] = useState<number | null>(null);

    // El atajo devuelve el foco al campo para que Enter abra la caja.
    const pickAmount = (preset: number) => {
        setAmount(preset);
        inputRef.current?.focus();
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (amount === null || !canOpen || isOpening) return;

        onOpen(amount);
    };

    return (
        <div className={openCashScreenVariants()}>
            <form
                onSubmit={handleSubmit}
                aria-labelledby="open-cash-title"
                className={openCashFormVariants()}
            >
                <span aria-hidden="true" className={openCashIconVariants()}>
                    <ICON_TOKENS.CASHIER
                        size={CONTROL_SIZE.xl.iconSize}
                        strokeWidth={ICON_STROKE_BY_SIZE.lg}
                    />
                </span>

                <div className={openCashTextVariants()}>
                    <h2 id="open-cash-title" className={openCashTitleVariants()}>
                        {COPY.title}
                    </h2>
                    <p className={openCashDescriptionVariants()}>{COPY.description}</p>
                </div>

                {isWithoutBranch ? (
                    <Alert
                        tone="warning"
                        size="sm"
                        dismissible={false}
                        title={COPY.withoutBranch.title}
                        description={COPY.withoutBranch.description}
                    />
                ) : (
                    <>
                        {hasPendingSale && (
                            <Alert tone="info" size="sm" dismissible={false} title={COPY.pendingSale} />
                        )}

                        <div className={openCashFieldVariants()}>
                            <NumberField
                                ref={inputRef}
                                label={COPY.amountLabel}
                                helperText={COPY.amountHelper}
                                value={amount}
                                onChange={setAmount}
                                prefix="$"
                                maxDecimals={0}
                                size="lg"
                                autoFocus
                            />

                            <div
                                role="group"
                                aria-label={COPY.presetsLabel}
                                className={openCashPresetsVariants()}
                            >
                                {OPENING_AMOUNT_PRESETS.map((preset) => (
                                    <AmountChip
                                        key={preset}
                                        label={formatCurrency(preset)}
                                        selected={amount === preset}
                                        onSelect={() => pickAmount(preset)}
                                    />
                                ))}
                            </div>
                        </div>

                        <GenericButton
                            type="submit"
                            size="lg"
                            fullWidth
                            label={COPY.submit}
                            disabled={amount === null || !canOpen || isOpening}
                        />
                    </>
                )}
            </form>
        </div>
    );
};
