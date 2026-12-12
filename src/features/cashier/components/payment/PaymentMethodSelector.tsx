"use client";

import { useId, useRef, type Ref } from "react";

import { messages } from "@/messages";
import { CONTROL_SIZE, ICON_STROKE_BY_SIZE } from "@/tokens";

import type { PaymentMethod } from "../../interfaces";
import { PAYMENT_METHOD_OPTIONS } from "../../libs";

import {
    paymentMethodGroupVariants,
    paymentMethodInputVariants,
    paymentMethodOptionVariants,
} from "./payment-modal.style";


const COPY = messages.cashier.payment;


interface PaymentMethodSelectorProps {
    /** Id del título visible que nombra al grupo. */
    labelledBy: string;
    /** `null` mientras no se haya elegido: ningún radio aparece marcado. */
    value: PaymentMethod | null;
    /**
     * `viaPointer` dice si se eligió con el ratón o el dedo. Con el teclado el
     * foco tiene que quedarse en el grupo para seguir moviéndose con flechas;
     * con puntero, quien cobra ya puede pasar al siguiente campo.
     */
    onChange: (method: PaymentMethod, options: { viaPointer: boolean }) => void;
    /** El primer radio, para que el modal abra con el foco en el grupo. */
    firstInputRef?: Ref<HTMLInputElement>;
}


/**
 * Elegir cómo paga el cliente, dentro del cobro.
 *
 * Elegir no cobra: el método se puede cambiar las veces que haga falta mientras
 * el cliente decide, y el cobro lo confirma el botón del pie.
 *
 * Son radios nativos detrás de etiquetas: las flechas del teclado, el anuncio
 * del lector y la selección única vienen del navegador, sin reimplementarlos.
 */
export default function PaymentMethodSelector({
    labelledBy,
    value,
    onChange,
    firstInputRef,
}: PaymentMethodSelectorProps) {
    const name = useId();

    // El cambio del radio no dice de dónde vino, así que se anota al pulsar la
    // etiqueta y se consume en el `onChange` que llega justo después. Una
    // tecla lo borra: pulsar el método que ya estaba elegido no dispara
    // `onChange` y la marca se quedaría puesta para la siguiente flecha.
    const pointerRef = useRef(false);

    return (
        <div
            role="radiogroup"
            aria-labelledby={labelledBy}
            onKeyDown={() => { pointerRef.current = false; }}
            className={paymentMethodGroupVariants()}
        >
            {PAYMENT_METHOD_OPTIONS.map(({ method, icon: Icon }, index) => (
                <label
                    key={method}
                    onPointerDown={() => { pointerRef.current = true; }}
                    className={paymentMethodOptionVariants()}
                >
                    <input
                        ref={index === 0 ? firstInputRef : undefined}
                        type="radio"
                        name={name}
                        value={method}
                        checked={value === method}
                        onChange={() => {
                            const viaPointer = pointerRef.current;
                            pointerRef.current = false;
                            onChange(method, { viaPointer });
                        }}
                        className={paymentMethodInputVariants()}
                    />
                    <Icon
                        aria-hidden="true"
                        size={CONTROL_SIZE.md.iconSize}
                        strokeWidth={ICON_STROKE_BY_SIZE.md}
                    />
                    {COPY.methods[method]}
                </label>
            ))}
        </div>
    );
};
