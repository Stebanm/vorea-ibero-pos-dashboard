"use client";

import type { ReactNode } from "react";

import { formatCurrency } from "@/lib/format";
import { messages } from "@/messages";
import { ICON_SIZE, ICON_STROKE_BY_SIZE } from "@/tokens";

import type { OrderPayment, OrderPaymentMethod } from "../../interfaces";
import { PAYMENT_METHOD_ICON, formatPaymentMethod } from "../../libs";
import {
    orderDetailPaymentIconVariants,
    orderDetailPaymentLabelVariants,
    orderDetailPaymentListVariants,
    orderDetailPaymentRowVariants,
    orderDetailPaymentValueVariants,
} from "./order-detail-payment.style";


const message = messages.orders.detail.payment;


interface OrderDetailPaymentProps {
    payment: OrderPayment;
}


function PaymentRow({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className={orderDetailPaymentRowVariants()}>
            <dt className={orderDetailPaymentLabelVariants()}>{label}</dt>
            <dd className={orderDetailPaymentValueVariants()}>{children}</dd>
        </div>
    );
}


/** Método con su icono, que ayuda a reconocerlo antes de leerlo. */
function PaymentMethodValue({ method }: { method: OrderPaymentMethod }) {
    const MethodIcon = PAYMENT_METHOD_ICON[method];

    return (
        <>
            <MethodIcon
                size={ICON_SIZE.sm}
                strokeWidth={ICON_STROKE_BY_SIZE.sm}
                aria-hidden="true"
                className={orderDetailPaymentIconVariants()}
            />
            {formatPaymentMethod(method)}
        </>
    );
}


/**
 * Cómo se pagó la orden, en el orden de un recibo: método, lo que se recibió
 * del cliente y el cambio que se le entregó. El recibido y el cambio solo
 * existen en efectivo y la referencia solo cuando se escribió una: las filas
 * sin dato no se pintan, porque una lista de rayas haría pensar que al pago
 * le faltan datos.
 *
 * Solo se pinta con la orden cobrada. Sin cobro la sección queda con el total
 * de su pie, y que falta cobrar ya lo dice la bajada del título.
 */
export default function OrderDetailPayment({ payment }: OrderDetailPaymentProps) {
    return (
        <dl className={orderDetailPaymentListVariants()}>
            <PaymentRow label={message.method}>
                <PaymentMethodValue method={payment.method} />
            </PaymentRow>

            {payment.reference !== null && (
                <PaymentRow label={message.reference}>{payment.reference}</PaymentRow>
            )}

            {payment.amountReceived !== null && (
                <PaymentRow label={message.received}>{formatCurrency(payment.amountReceived)}</PaymentRow>
            )}

            {payment.changeGiven !== null && (
                <PaymentRow label={message.change}>{formatCurrency(payment.changeGiven)}</PaymentRow>
            )}
        </dl>
    );
}
