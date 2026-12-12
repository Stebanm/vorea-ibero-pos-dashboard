"use client";

import { StatusBadge } from "@/components";
import { formatCurrency, formatWeekdayDateTime } from "@/lib/format";
import { formatMessage, formatPlural, messages } from "@/messages";
import { ICON_SIZE, ICON_STROKE_BY_SIZE, ICON_TOKENS } from "@/tokens";

import type { OrderList } from "../../interfaces";
import {
    EMPTY_ORDER_VALUE,
    ORDER_STATUS_TONE,
    formatOrderNumber,
    formatOrderStatus,
    formatOrderWaiting,
    isWaitingOrder,
} from "../../libs";
import {
    orderCardBadgesVariants,
    orderCardBodyVariants,
    orderCardDateVariants,
    orderCardFactLabelVariants,
    orderCardFactsVariants,
    orderCardFactValueVariants,
    orderCardFactVariants,
    orderCardFooterVariants,
    orderCardHeaderVariants,
    orderCardItemCountVariants,
    orderCardOpenButtonVariants,
    orderCardTimelineVariants,
    orderCardTitleVariants,
    orderCardTotalVariants,
    orderCardVariants,
    orderCardWaitingIconVariants,
    orderCardWaitingTextVariants,
    orderCardWaitingVariants,
} from "./order-cards.style";


const message = messages.orders.list.card;

const WaitingIcon = ICON_TOKENS.ORDER_WAIT;


interface OrderCardProps {
    order: OrderList;
    /** La hora actual, en milisegundos. La pone la rejilla para que todas las tarjetas cambien a la par. */
    now: number;
    /** Se llama al pulsar la tarjeta. */
    onOpen: (order: OrderList) => void;
}


interface FactProps {
    label: string;
    value: string | null;
    /** Lo que lee el lector de pantalla en lugar de la raya cuando falta el dato. */
    emptyLabel: string;
    align?: "start" | "end";
}


/** Rótulo y, debajo, su valor, o la raya si falta. */
function Fact({ label, value, emptyLabel, align = "start" }: FactProps) {
    return (
        <div className={orderCardFactVariants({ align })}>
            <dt className={orderCardFactLabelVariants()}>{label}</dt>

            {value === null ? (
                <dd aria-label={emptyLabel} className={orderCardFactValueVariants({ empty: true })}>
                    {EMPTY_ORDER_VALUE}
                </dd>
            ) : (
                <dd title={value} className={orderCardFactValueVariants()}>
                    {value}
                </dd>
            )}
        </div>
    );
}


/**
 * Una orden del listado.
 *
 * Arriba el número y el estado;
 * en medio el cliente con el localizador al lado y, debajo, cuándo se creó y
 * cuánto lleva; abajo cuántos artículos son y cuánto vale. El tiempo solo
 * aparece en las pendientes y las listas, que son las que alguien está
 * esperando.
 *
 * No guarda estado: avisa a la pantalla cuando alguien la pulsa para abrir el
 * detalle.
 */
export default function OrderCard({ order, now, onOpen }: OrderCardProps) {
    const number = formatOrderNumber(order.number);
    const isWaiting = isWaitingOrder(order.status);

    return (
        <article className={orderCardVariants({ cancelled: order.status === "CANCELLED" })}>
            <header className={orderCardHeaderVariants()}>
                <h3 className={orderCardTitleVariants()}>
                    {/* Un botón y no un enlace: no lleva a otra página, abre el
                        panel encima de esta. La etiqueta dice qué hace, porque
                        "#0088" a secas no anuncia que se puede pulsar. */}
                    <button
                        type="button"
                        onClick={() => onOpen(order)}
                        aria-label={formatMessage(message.openOrder, { number })}
                        aria-haspopup="dialog"
                        className={orderCardOpenButtonVariants()}
                    >
                        {number}
                    </button>
                </h3>

                <div className={orderCardBadgesVariants()}>
                    <StatusBadge
                        tone={ORDER_STATUS_TONE[order.status]}
                        label={formatOrderStatus(order.status)}
                    />
                </div>
            </header>

            <div className={orderCardBodyVariants()}>
                <dl className={orderCardFactsVariants()}>
                    <Fact
                        label={message.customer}
                        value={order.customerName}
                        emptyLabel={message.noCustomer}
                    />
                    <Fact
                        label={message.buzzer}
                        value={order.buzzer === null ? null : String(order.buzzer)}
                        emptyLabel={message.noBuzzer}
                        align="end"
                    />
                </dl>

                <div className={orderCardTimelineVariants()}>
                    <time dateTime={order.createdAt} className={orderCardDateVariants()}>
                        {formatWeekdayDateTime(order.createdAt)}
                    </time>

                    {isWaiting && (
                        <p className={orderCardWaitingVariants()}>
                            <WaitingIcon
                                aria-hidden
                                size={ICON_SIZE.sm}
                                strokeWidth={ICON_STROKE_BY_SIZE.sm}
                                className={orderCardWaitingIconVariants()}
                            />
                            <span className={orderCardWaitingTextVariants()}>
                                {formatOrderWaiting(now - Date.parse(order.createdAt))}
                            </span>
                        </p>
                    )}
                </div>
            </div>

            <footer className={orderCardFooterVariants()}>
                <p className={orderCardItemCountVariants()}>
                    {formatPlural(message.itemCount, order.itemCount)}
                </p>

                <p className={orderCardTotalVariants()}>
                    <span className="sr-only">{message.total} </span>
                    {formatCurrency(order.total)}
                </p>
            </footer>
        </article>
    );
}
