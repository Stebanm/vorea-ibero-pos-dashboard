import type { HttpRequestConfig } from "@/interfaces";

import type { PaymentMethod, SaleDetails } from "./cashier.interfaces";


/**
 * Cobro de una venta tal como lo recibe el backend
 *
 * La orden y su pago viajan en la misma petición y el backend los guarda
 * juntos o no guarda nada, así que un cobro rechazado no deja una orden sin
 * pagar en la caja.
 */


/**
 * Medios de pago como los escribe el backend. Débito y crédito van aparte
 * porque el datáfono les cobra comisiones distintas.
 */
export type CheckoutApiPaymentMethod = "CASH" | "DEBIT_CARD" | "CREDIT_CARD" | "TRANSFER";


/** Un producto de la orden. El nombre y el precio los pone el backend. */
export interface CheckoutItemApiBody {
    productId: string;
    quantity: number;
    notes?: string;
}


/** Cuerpo de `orders/checkout`. */
export interface CheckoutApiBody {
    branchId: string;
    buzzerNumber: number;
    customerName?: string;
    notes?: string;
    items: CheckoutItemApiBody[];
    method: CheckoutApiPaymentMethod;
    /** Solo en efectivo, como texto con dos decimales como máximo. */
    amountReceived?: string;
}


/** Lo que responde el cobro. Los montos llegan como texto, por ejemplo "45000.00". */
export interface CheckoutApiResponse {
    orderId: string;
    orderNumber: number;
    total: string;
    /** Solo en efectivo. */
    changeGiven: string | null;
}


/**
 * Lo que la caja manda a cobrar: la venta ya limpia, sin notas en blanco ni
 * nombre vacío, y la sucursal de la caja abierta.
 */
export type CheckoutParams = SaleDetails & { branchId: string; method: PaymentMethod };


/** La orden que quedó registrada. El total es el que calculó el backend. */
export interface CheckoutResult {
    orderId: string;
    orderNumber: number;
    total: number;
    /** Solo en efectivo. */
    change: number | null;
}


/**
 * Una orden recién cobrada, tal como la cuentan el modal de éxito y el ticket.
 *
 * Junta lo que respondió el backend (número, total y cambio) con lo que se
 * envió, porque la respuesta del cobro no repite los productos ni el
 * localizador y el ticket los necesita.
 */
export type SaleReceipt = CheckoutResult & SaleDetails & { createdAt: Date };


/**
 * Valores del formulario de cobro.
 *
 * El nombre, el localizador y la nota son de la venta y sobreviven a cerrar
 * el modal; el método y lo recibido empiezan de cero en cada cobro.
 */
export interface CheckoutFormValues {
    customerName: string;
    /** `null` mientras el campo está vacío. */
    buzzer: number | null;
    notes: string;
    method: PaymentMethod;
    /** Solo cuenta en efectivo; `null` mientras no se ha escrito. */
    received: number | null;
}


/** Lo que la caja le pide al backend para cobrar. */
export interface CashierCheckoutService {
    /** Crea la orden con su pago y devuelve la orden registrada. */
    checkout(params: CheckoutParams, config?: HttpRequestConfig): Promise<CheckoutResult>;
}
