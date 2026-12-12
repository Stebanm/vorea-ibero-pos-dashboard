"use client";

import { GenericButton } from "@/components";
import type { ButtonSize } from "@/interfaces";
import { formatMessage, messages } from "@/messages";
import { ICON_TOKENS } from "@/tokens";

import { orderActionButtonVariants, orderActionsVariants } from "./order-actions.style";


const message = messages.orders.detail.actions;


/** Cada acción se pinta solo si llega: quien lo monta sabe cuáles admite la orden. */
interface OrderActionsProps {
    onDeliver?: () => void;
    /**
     * Número de la orden. En el listado hay una fila de botones por tarjeta,
     * así que cada etiqueta de lector de pantalla dice de cuál habla.
     */
    orderNumber?: string;
    size?: ButtonSize;
}


/** Lo que se puede hacer con la orden. Entregar se hace sin confirmar. */
export default function OrderActions({ onDeliver, orderNumber, size = "lg" }: OrderActionsProps) {
    const describe = (label: string) =>
        orderNumber === undefined ? label : formatMessage(message.withOrder, { action: label, number: orderNumber });

    return (
        <div className={orderActionsVariants()}>
            {onDeliver && (
                <GenericButton
                    type="button"
                    variant="primary"
                    size={size}
                    startIcon={ICON_TOKENS.ORDER_DELIVER}
                    label={message.deliver}
                    aria-label={describe(message.deliver)}
                    onClick={onDeliver}
                    className={orderActionButtonVariants()}
                />
            )}
        </div>
    );
}
