"use client";

import { messages } from "@/messages";

import type { OrderList } from "../../interfaces";
import { EMPTY_ORDER_VALUE } from "../../libs";
import {
    orderDetailNoteTextVariants,
    orderDetailSummaryItemVariants,
    orderDetailSummaryLabelVariants,
    orderDetailSummaryListVariants,
    orderDetailSummaryValueVariants,
    orderDetailSummaryVariants,
} from "./order-detail-summary.style";


const message = messages.orders.detail.order;


interface OrderDetailSummaryProps {
    /** La fila del listado basta: cliente y localizador ya vienen en ella. */
    order: OrderList;
    /** La nota solo llega con el detalle; mientras tanto no se dibuja. */
    notes: string | null;
}


/**
 * Cliente, localizador y nota general de la orden. Cliente y localizador
 * salen de la fila del listado, así que se ven en cuanto se abre el panel,
 * sin esperar al detalle.
 */
export default function OrderDetailSummary({ order, notes }: OrderDetailSummaryProps) {
    return (
        <div className={orderDetailSummaryVariants()}>
            <dl className={orderDetailSummaryListVariants()}>
                <div className={orderDetailSummaryItemVariants()}>
                    <dt className={orderDetailSummaryLabelVariants()}>{message.customer}</dt>
                    <dd
                        title={order.customerName ?? undefined}
                        className={orderDetailSummaryValueVariants({ empty: order.customerName === null })}
                    >
                        {order.customerName ?? EMPTY_ORDER_VALUE}
                    </dd>
                </div>

                <div className={orderDetailSummaryItemVariants()}>
                    <dt className={orderDetailSummaryLabelVariants()}>{message.buzzer}</dt>
                    <dd className={orderDetailSummaryValueVariants({ empty: order.buzzer === null })}>
                        {order.buzzer ?? EMPTY_ORDER_VALUE}
                    </dd>
                </div>
            </dl>

            {notes && (
                <dl className={orderDetailSummaryItemVariants()}>
                    <dt className={orderDetailSummaryLabelVariants()}>{message.notesLabel}</dt>
                    <dd className={orderDetailNoteTextVariants()}>{notes}</dd>
                </dl>
            )}
        </div>
    );
}
