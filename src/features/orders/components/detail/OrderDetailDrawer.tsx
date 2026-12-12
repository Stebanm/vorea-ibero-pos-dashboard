"use client";

import { Drawer, GenericButton } from "@/components";
import { formatWeekdayDateTime } from "@/lib/format";
import { formatMessage, messages } from "@/messages";

import { useOrderDetail } from "../../hooks";
import type { OrderList } from "../../interfaces";
import {
    ORDER_STATUS_TONE,
    formatOrderNumber,
    formatOrderStatus,
    formatOrderStatusHint,
    formatOrderTitle,
    formatPaymentHint,
    isDeliverableOrder,
} from "../../libs";
import { OrderActions } from "../actions";
import OrderDetailItems from "./OrderDetailItems";
import OrderDetailPayment from "./OrderDetailPayment";
import OrderDetailSection from "./OrderDetailSection";
import OrderDetailSummary from "./OrderDetailSummary";
import OrderDetailTotal from "./OrderDetailTotal";
import {
    orderDetailErrorTextVariants,
    orderDetailErrorVariants,
    orderDetailSkeletonBarVariants,
    orderDetailSkeletonVariants,
} from "./order-detail-drawer.style";


const orderMessages = messages.orders;
const message = orderMessages.detail;

/** Anchos de las barras del fantasma, para que no parezcan todas la misma fila. */
const SKELETON_ROWS = ["long", "medium", "short"] as const;


interface OrderDetailDrawerProps {
    /**
     * La orden que se pulsó. Quien abre el panel la conserva mientras se
     * cierra, para que no salga en blanco durante la animación.
     */
    order: OrderList | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Se llama al pulsar "Entregar orden", que solo sale en pendientes y listas. */
    onDeliver: (order: OrderList) => void;
}


/** Fantasma de lo que llega con el detalle, dentro de su sección. */
function OrderDetailSkeleton() {
    return (
        <div aria-busy="true" className={orderDetailSkeletonVariants()}>
            <span className="sr-only">{message.loading}</span>
            {SKELETON_ROWS.map((width) => (
                <span key={width} aria-hidden="true" className={orderDetailSkeletonBarVariants({ width })} />
            ))}
        </div>
    );
}


/**
 * Detalle de una orden en el panel lateral, en tres partes: la cabecera dice
 * qué orden es y cuándo se creó; la sección de la orden, en qué va, de quién
 * es y qué lleva; la del pago, cuándo y cómo se cobró y, en su pie, cuánto
 * fue. Las secciones son bloques blancos sobre el cuerpo hundido del panel.
 *
 * La cabecera, los estados, el cliente, el localizador y el total salen de la
 * orden del listado, así que se ven en cuanto el panel entra. La nota, los
 * artículos y el pago llegan con el detalle, y mientras tanto los ocupa un
 * fantasma.
 *
 * El pie lleva entregar la orden si está pendiente o lista. Va fijo abajo y no
 * al final del contenido para que no haya que desplazarse en una orden larga.
 */
export default function OrderDetailDrawer({ order, open, onOpenChange, onDeliver }: OrderDetailDrawerProps) {
    const { detail, isError, refetch } = useOrderDetail(order?.id ?? null);

    if (!order) return null;

    const canDeliver = isDeliverableOrder(order.status);

    // La orden se cobra al crearla, pero la fecha del pago solo llega con el
    // detalle: mientras tanto la bajada guarda su sitio con un fantasma, en
    // vez de escribir otra frase que cambie al instante.
    const paymentHint = detail === null ? (
        <span aria-busy="true">
            <span className="sr-only">{message.payment.loadingHint}</span>
            <span aria-hidden="true" className={orderDetailSkeletonBarVariants({ width: "date", inline: true })} />
        </span>
    ) : (
        formatPaymentHint(detail.payment)
    );

    return (
        <Drawer
            open={open}
            onOpenChange={onOpenChange}
            title={formatOrderTitle(formatOrderNumber(order.number))}
            description={formatMessage(message.createdAt, { date: formatWeekdayDateTime(order.createdAt) })}
            closeLabel={message.closeLabel}
            size="lg"
            surface="sunken"
            footer={canDeliver && <OrderActions onDeliver={() => onDeliver(order)} />}
        >
            <OrderDetailSection
                title={message.order.title}
                subtitle={formatOrderStatusHint(order.status)}
                status={{
                    label: formatOrderStatus(order.status),
                    tone: ORDER_STATUS_TONE[order.status],
                    srLabel: message.order.statusLabel,
                }}
            >
                <OrderDetailSummary order={order} notes={detail?.notes ?? null} />

                {isError ? (
                    <div role="alert" className={orderDetailErrorVariants()}>
                        <p className={orderDetailErrorTextVariants()}>{message.loadError}</p>
                        {/* Primario porque es la única salida del panel en este estado. */}
                        <GenericButton
                            type="button"
                            variant="primary"
                            size="sm"
                            label={message.retry}
                            onClick={() => void refetch()}
                        />
                    </div>
                ) : detail === null ? (
                    <OrderDetailSkeleton />
                ) : (
                    <OrderDetailItems items={detail.items} />
                )}
            </OrderDetailSection>

            {/* Con el detalle caído no hay método ni montos que enseñar: la
                sección del pago espera a que el reintento lo traiga. */}
            {!isError && (
                <OrderDetailSection
                    title={message.payment.title}
                    subtitle={paymentHint}
                    status={{
                        label: orderMessages.paid,
                        tone: "success",
                        srLabel: message.payment.statusLabel,
                    }}
                    footer={<OrderDetailTotal total={order.total} />}
                >
                    {detail === null ? (
                        <OrderDetailSkeleton />
                    ) : (
                        detail.payment && <OrderDetailPayment payment={detail.payment} />
                    )}
                </OrderDetailSection>
            )}
        </Drawer>
    );
}
