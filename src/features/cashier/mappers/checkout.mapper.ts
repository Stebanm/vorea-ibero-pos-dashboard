import type {
    CheckoutApiBody,
    CheckoutApiPaymentMethod,
    CheckoutApiResponse,
    CheckoutParams,
    CheckoutResult,
    PaymentMethod,
} from "../interfaces";
import { toApiAmount } from "./cash-session.mapper";

/**
 * Conversiones del cobro entre la caja y el backend.
 */


/**
 * La caja todavía no distingue débito de crédito, así que la tarjeta se cobra
 * como débito. Cuando el selector los separe, basta con añadir aquí el
 * crédito.
 */
const API_PAYMENT_METHOD: Record<PaymentMethod, CheckoutApiPaymentMethod> = {
    cash: "CASH",
    transfer: "TRANSFER",
    card: "DEBIT_CARD",
};


/**
 * El cuerpo del cobro. Lo opcional solo viaja si tiene algo: el backend trata
 * igual un campo ausente que uno vacío, pero así la petición dice lo que se
 * vendió y nada más. Lo recibido solo viaja en efectivo.
 */
export const toCheckoutBody = (params: CheckoutParams): CheckoutApiBody => ({
    branchId: params.branchId,
    buzzerNumber: params.buzzer,
    ...(params.customerName !== undefined && { customerName: params.customerName }),
    ...(params.notes !== undefined && { notes: params.notes }),
    items: params.lines.map((line) => ({
        productId: line.productId,
        quantity: line.quantity,
        ...(line.notes !== undefined && { notes: line.notes }),
    })),
    method: API_PAYMENT_METHOD[params.method],
    ...(params.received !== undefined && { amountReceived: toApiAmount(params.received) }),
});


export const toCheckoutResult = (response: CheckoutApiResponse): CheckoutResult => ({
    orderId: response.orderId,
    orderNumber: response.orderNumber,
    total: Number(response.total),
    change: response.changeGiven === null ? null : Number(response.changeGiven),
});

