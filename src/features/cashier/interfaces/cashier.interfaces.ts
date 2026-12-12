/**
 * Modelo del punto de venta
 *
 * El turno de caja, el cobro de cada venta y el cuadre del turno viven en el
 * backend. El navegador no guarda las ventas cobradas: las cifras del cierre
 * salen del cuadre, que también cuenta lo cobrado desde otra pestaña.
 */


/** Cómo se cobró una venta. */
export type PaymentMethod = "cash" | "transfer" | "card";


/** Un turno de caja abierto. */
export interface CashSession {
    id: string;
    /** La sucursal donde se abrió, que no tiene por qué ser la elegida en el navbar. */
    branchId: string;
    openedAt: Date;
    /** Efectivo en el cajón antes de la primera venta. */
    openingAmount: number;
}


/** Cuántas ventas y por cuánto. */
export interface MethodTotals {
    count: number;
    total: number;
}


/**
 * Las ventas de un turno, en total y por medio de pago.
 *
 * Van por los mismos medios que la caja cobra: el backend separa débito de
 * crédito, pero el selector no, así que aquí se suman en la tarjeta. Cuando el
 * selector los distinga, se separan los dos a la vez.
 */
export interface ShiftSales extends MethodTotals {
    byMethod: Record<PaymentMethod, MethodTotals>;
}


/** El cuadre del turno, calculado por el backend. */
export interface CashSessionSummary {
    cashSessionId: string;
    isOpen: boolean;
    openingAmount: number;
    sales: ShiftSales;
    /** Lo que entró en efectivo y lo que debería haber en el cajón con la base. */
    cash: { salesAmount: number; expectedAmount: number };
    /** Órdenes de la caja sin cobrar: mientras haya alguna no se puede cerrar. */
    pendingOrders: MethodTotals;
    calculatedAt: Date;
}


/** Cómo quedó una caja al cerrarla, para contarlo en el aviso final. */
export interface CashSessionClosing {
    cashSessionId: string;
    expectedAmount: number;
    countedAmount: number;
    /** Con signo: negativo es faltante y positivo es sobrante. */
    difference: number;
    notes: string | null;
    closedByName: string;
    closedAt: Date;
    sales: ShiftSales;
}


/**
 * Una línea de la venta.
 *
 * Copia el nombre y el precio en vez de guardar el producto: una venta
 * registrada no puede cambiar porque alguien edite el catálogo después.
 */
export interface SaleLine {
    productId: string;
    name: string;
    unitPrice: number;
    quantity: number;
    /** Lo que hay que saber al prepararlo, como "sin cebolla". */
    notes?: string;
}


/**
 * Lo que la caja anota de una venta al cobrarla. El total y el cambio no van
 * aquí porque los calcula el backend con los precios que tiene al momento.
 */
export interface SaleDetails {
    lines: SaleLine[];
    /** Cómo pagó el cliente. Lo fija el cobro. */
    method: PaymentMethod;
    /** A nombre de quién va. Falta en las ventas de paso, sin nombre. */
    customerName?: string;
    /** Indicaciones para la orden entera, como "para llevar". */
    notes?: string;
    /** El localizador que se le entrega al cliente, del 1 al 99. */
    buzzer: number;
    /** Solo en efectivo: lo que entregó el cliente. */
    received?: number;
}


/** Una categoría del catálogo de la caja. */
export interface CashierCategory {
    id: string;
    name: string;
}
