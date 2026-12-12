"use client";

import { formatCurrency } from "@/lib/format";
import { messages } from "@/messages";

import {
    orderDetailTotalLabelVariants,
    orderDetailTotalValueVariants,
    orderDetailTotalVariants,
} from "./order-detail-payment.style";


const message = messages.orders.detail.payment;


interface OrderDetailTotalProps {
    total: number;
}


/**
 * Total de la orden, en el pie de la sección del pago. Sale de la fila del
 * listado, así que está desde que el panel entra y no salta cuando llega el
 * detalle. Se muestra también sin cobrar: es lo que hay que cobrar.
 */
export default function OrderDetailTotal({ total }: OrderDetailTotalProps) {
    return (
        <dl className={orderDetailTotalVariants()}>
            <dt className={orderDetailTotalLabelVariants()}>{message.total}</dt>
            <dd className={orderDetailTotalValueVariants()}>{formatCurrency(total)}</dd>
        </dl>
    );
}
