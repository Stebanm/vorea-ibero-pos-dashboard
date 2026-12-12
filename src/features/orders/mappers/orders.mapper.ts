import type {
    OrderDetail,
    OrderDetailApiResponse,
    OrderItem,
    OrderItemApiResponse,
    OrderList,
    OrderListApiResponse,
    OrderPayment,
    OrderPaymentApiResponse,
} from "../interfaces";

/**
 * Conversiones de las órdenes del backend a las tarjetas del listado.
 */


/** Convierte una orden del backend a una tarjeta del listado. */
export const toOrderList = (order: OrderListApiResponse): OrderList => ({
    id: order.orderId,
    number: order.orderNumber,
    buzzer: order.buzzerNumber,
    // Un nombre en blanco no identifica a nadie: la tarjeta lo trata como ausente.
    customerName: order.customerName?.trim() || null,
    total: Number(order.total),
    // El backend no manda el conteo: se suman las cantidades de las líneas.
    itemCount: order.items.reduce((count, item) => count + item.quantity, 0),
    status: order.fulfillmentStatus,
    createdAt: order.createdAt,
});


/** Convierte todas las órdenes de una página. */
export const toOrderListRows = (orders: OrderListApiResponse[]): OrderList[] =>
    orders.map(toOrderList);


/** Monto opcional del backend: el texto vacío o ausente se queda en null. */
const toOptionalAmount = (value: string | null): number | null =>
    value === null ? null : Number(value);


const toOrderItem = (item: OrderItemApiResponse): OrderItem => ({
    id: item.orderItemId,
    productName: item.productName,
    unitPrice: Number(item.unitPrice),
    quantity: item.quantity,
    lineTotal: Number(item.lineTotal),
    // Igual que el nombre del cliente: una nota en blanco no dice nada.
    notes: item.notes?.trim() || null,
});


const toOrderPayment = (payment: OrderPaymentApiResponse): OrderPayment => ({
    method: payment.method,
    amount: Number(payment.amount),
    amountReceived: toOptionalAmount(payment.amountReceived),
    changeGiven: toOptionalAmount(payment.changeGiven),
    reference: payment.reference?.trim() || null,
    paidAt: payment.paidAt,
});


/** Convierte la orden completa del backend al detalle del panel. */
export const toOrderDetail = (order: OrderDetailApiResponse): OrderDetail => ({
    ...toOrderList(order),
    notes: order.notes?.trim() || null,
    items: order.items.map(toOrderItem),
    payment: order.payment ? toOrderPayment(order.payment) : null,
});

