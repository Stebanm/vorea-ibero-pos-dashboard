import type { ApiEnvelope, ApiResponseWithPagination, HttpRequestConfig, PaginationParams } from "@/interfaces";


/**
 * Órdenes tal como las manda el backend y como las lista el panel.
 *
 * Solo se declara la parte de la respuesta que el listado lee. Las líneas
 * llegan completas, pero de ellas la tarjeta solo cuenta las unidades; el
 * pago y quién marcó cada paso tampoco se muestran.
 */


/**
 * En qué punto del despacho va una orden. El pago va aparte y no cambia este
 * estado. La caja usa el mismo tipo.
 */
export type OrderFulfillmentStatus = "PENDING" | "READY" | "DELIVERED" | "CANCELLED";


/** Línea de una orden en el listado. De ella solo interesa cuántas unidades lleva. */
export interface OrderListItemApiResponse {
    quantity: number;
}


/** Orden del listado. */
export interface OrderListApiResponse {
    orderId: string;
    orderNumber: number;
    /** El localizador que se le entrega al cliente, si la sucursal los usa. */
    buzzerNumber: number | null;
    customerName: string | null;
    fulfillmentStatus: OrderFulfillmentStatus;
    /** Decimal en texto, para no perder centavos por el camino. */
    total: string;
    items: OrderListItemApiResponse[];
    createdAt: string;
    payment: object | null;
}


/** Tarjeta del listado de órdenes. */
export interface OrderList {
    id: string;
    /** Consecutivo de la orden dentro del negocio. */
    number: number;
    buzzer: number | null;
    customerName: string | null;
    total: number;
    /** Unidades pedidas, sumando las cantidades de todas las líneas. */
    itemCount: number;
    status: OrderFulfillmentStatus;
    /** Fecha ISO 8601; se formatea en la vista y ordena bien como texto. */
    createdAt: string;
}


/** Filtros del listado, con los nombres del backend. */
export interface OrderFilters {
    /** Sin sucursal salen las órdenes de todas. */
    branchId?: string;
    fulfillmentStatus?: OrderFulfillmentStatus;
    /** Número de la orden, cliente o localizador. */
    search?: string;
}


export type OrderListParams = PaginationParams & OrderFilters;


/**
 * Cambio de estado que se envía a `orders/status`. El backend también acepta
 * lista y cancelada, pero el panel solo entrega: el día que use los otros
 * pasos se suman aquí (cancelar pide además el motivo).
 */
export interface ChangeOrderStatusParams {
    orderId: string;
    status: Extract<OrderFulfillmentStatus, "DELIVERED">;
}


/** Lo que el panel le pide al backend sobre las órdenes. */
export interface OrdersService {
    list(
        params: OrderListParams,
        config?: HttpRequestConfig
    ): Promise<ApiResponseWithPagination<OrderList[]>>;

    /** Una orden con sus líneas, su pago y sus pasos. */
    findById(orderId: string, config?: HttpRequestConfig): Promise<OrderDetail>;

    /** Mueve la orden por el despacho. El backend responde sin datos. */
    changeStatus(
        payload: ChangeOrderStatusParams,
        config?: HttpRequestConfig
    ): Promise<ApiEnvelope<null>>;
}


/* ── Detalle ────────────────────────────────────────────────────────────── */

/** Con qué se pagó. Débito y crédito van aparte porque el datáfono les cobra distinto. */
export type OrderPaymentMethod = "CASH" | "DEBIT_CARD" | "CREDIT_CARD" | "TRANSFER";


/** Línea de la orden tal como la manda el backend. Los montos llegan como texto. */
export interface OrderItemApiResponse {
    orderItemId: string;
    productName: string;
    unitPrice: string;
    quantity: number;
    lineTotal: string;
    notes: string | null;
}


/** Pago de la orden. El recibido y el cambio solo llegan en efectivo. */
export interface OrderPaymentApiResponse {
    method: OrderPaymentMethod;
    amount: string;
    amountReceived: string | null;
    changeGiven: string | null;
    reference: string | null;
    paidAt: string;
}


/**
 * Orden completa, la que responde `orders/list` con `orderId`. También llegan
 * los pasos del despacho y quién marcó cada uno, pero el panel no los muestra.
 */
export interface OrderDetailApiResponse extends Omit<OrderListApiResponse, "payment"> {
    notes: string | null;
    items: OrderItemApiResponse[];
    payment: OrderPaymentApiResponse | null;
}


export interface OrderItem {
    id: string;
    productName: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
    notes: string | null;
}


export interface OrderPayment {
    method: OrderPaymentMethod;
    amount: number;
    amountReceived: number | null;
    changeGiven: number | null;
    reference: string | null;
    paidAt: string;
}


/** Detalle de una orden en el panel lateral. */
export interface OrderDetail extends OrderList {
    notes: string | null;
    items: OrderItem[];
    payment: OrderPayment | null;
}

