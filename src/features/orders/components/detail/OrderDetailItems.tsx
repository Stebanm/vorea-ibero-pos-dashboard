"use client";

import { formatCurrency } from "@/lib/format";
import { formatMessage, messages } from "@/messages";
import { ICON_SIZE, ICON_STROKE_BY_SIZE, ICON_TOKENS } from "@/tokens";

import type { OrderItem } from "../../interfaces";
import { countOrderUnits, formatOrderUnits } from "../../libs";
import {
    orderDetailItemBodyVariants,
    orderDetailItemNameVariants,
    orderDetailItemNoteIconVariants,
    orderDetailItemNoteVariants,
    orderDetailItemQuantityVariants,
    orderDetailItemTotalVariants,
    orderDetailItemUnitPriceVariants,
    orderDetailItemVariants,
    orderDetailItemsHeaderVariants,
    orderDetailItemsListVariants,
    orderDetailItemsMetaVariants,
    orderDetailItemsTitleVariants,
    orderDetailItemsVariants,
} from "./order-detail-items.style";


const message = messages.orders.detail.items;


interface OrderDetailItemsProps {
    items: OrderItem[];
}


/**
 * Artículos de la orden, cada uno con su cantidad, su nota y su monto. El
 * total no va aquí sino en el pago, que es donde se cobra.
 */
export default function OrderDetailItems({ items }: OrderDetailItemsProps) {
    return (
        <div className={orderDetailItemsVariants()}>
            <div className={orderDetailItemsHeaderVariants()}>
                <h4 className={orderDetailItemsTitleVariants()}>{message.title}</h4>
                <span className={orderDetailItemsMetaVariants()}>
                    {formatOrderUnits(countOrderUnits(items))}
                </span>
            </div>

            <ul className={orderDetailItemsListVariants()}>
                {items.map((item) => (
                    <li key={item.id} className={orderDetailItemVariants()}>
                        <span className={orderDetailItemQuantityVariants()}>
                            {formatMessage(message.quantity, { count: item.quantity })}
                        </span>

                        <div className={orderDetailItemBodyVariants()}>
                            <span className={orderDetailItemNameVariants()}>{item.productName}</span>

                            {/* Con una sola unidad el precio unitario repetiría el monto. */}
                            {item.quantity > 1 && (
                                <span className={orderDetailItemUnitPriceVariants()}>
                                    {formatMessage(message.unitPrice, { price: formatCurrency(item.unitPrice) })}
                                </span>
                            )}

                            {item.notes && (
                                <span className={orderDetailItemNoteVariants()}>
                                    <ICON_TOKENS.ORDER_NOTE
                                        size={ICON_SIZE.xs}
                                        strokeWidth={ICON_STROKE_BY_SIZE.xs}
                                        aria-hidden="true"
                                        className={orderDetailItemNoteIconVariants()}
                                    />
                                    {item.notes}
                                </span>
                            )}
                        </div>

                        <span className={orderDetailItemTotalVariants()}>{formatCurrency(item.lineTotal)}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
