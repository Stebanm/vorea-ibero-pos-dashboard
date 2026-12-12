import type { HttpRequestConfig } from "@/interfaces";

import type { CashSession, CashSessionClosing, CashSessionSummary } from "./cashier.interfaces";
import type { CheckoutApiPaymentMethod } from "./checkout.interfaces";


/**
 * Turno de caja tal como lo manda el backend
 *
 * Como en el catálogo y las órdenes, solo se declara lo que la caja lee. Los
 * montos viajan siempre como texto con dos decimales, por ejemplo "200000.00".
 */


/**
 * Caja abierta, tal como llega de `cash-sessions/current/me` y de la apertura.
 * La apertura no trae el nombre de quien abrió, pero eso la caja no lo lee.
 */
export interface CashSessionApiResponse {
    cashSessionId: string;
    branchId: string;
    openingAmount: string;
    openedAt: string;
}


/** Cuántas ventas y por cuánto, en un medio de pago o en total. */
export interface MethodTotalsApiResponse {
    count: number;
    total: string;
}


/**
 * Ventas del turno. El backend promete los cuatro medios aunque estén en cero,
 * pero se declaran opcionales para que uno que falte cuente como cero y no
 * como un monto inválido.
 */
export interface ShiftSalesApiResponse extends MethodTotalsApiResponse {
    byMethod: Partial<Record<CheckoutApiPaymentMethod, MethodTotalsApiResponse>>;
}


/** Cuadre del turno, de `cash-sessions/summary`. */
export interface CashSessionSummaryApiResponse {
    cashSessionId: string;
    status: "OPEN" | "CLOSED";
    openingAmount: string;
    sales: ShiftSalesApiResponse;
    /**
     * El esperado es la base más el efectivo de las ventas, contado por el
     * valor de cada orden y no por el billete que entregó el cliente.
     */
    cash: { salesAmount: string; expectedAmount: string };
    pendingOrders: MethodTotalsApiResponse;
    calculatedAt: string;
}


/**
 * Registro de `cash-sessions/close`. Trae también la sucursal, quién abrió y
 * las fechas de la caja, pero solo se declara lo que lee el aviso final.
 */
export interface CloseCashSessionApiResponse {
    cashSessionId: string;
    expectedAmount: string;
    countedAmount: string;
    /** Con signo: negativo es faltante y positivo es sobrante. */
    difference: string;
    notes: string | null;
    closedByName: string;
    closedAt: string;
    sales: ShiftSalesApiResponse;
}


/**
 * Cuerpo de `cash-sessions/open`. El backend recibe los montos como texto,
 * con dos decimales como máximo, para no perder centavos en el camino.
 */
export interface OpenCashSessionApiBody {
    branchId: string;
    openingAmount: string;
}


/** Cuerpo de `cash-sessions/close`. */
export interface CloseCashSessionApiBody {
    cashSessionId: string;
    /** Todo el efectivo del cajón, base incluida. */
    countedAmount: string;
    /**
     * El esperado que vio quien cierra. Si el backend ya calcula otro, porque
     * entró una venta mientras se contaba, rechaza el cierre en vez de guardar
     * una diferencia contra una cifra que nadie vio.
     */
    expectedAmount: string;
    notes?: string;
}


/** Datos para abrir la caja, con el monto como número igual que en la pantalla. */
export interface OpenCashSessionParams {
    branchId: string;
    openingAmount: number;
}


/** Datos para cerrar la caja. La nota llega ya recortada, o no llega. */
export interface CloseCashSessionParams {
    cashSessionId: string;
    countedAmount: number;
    expectedAmount: number;
    notes?: string;
}


/** Lo que el cierre aporta desde la pantalla; la caja la pone el turno. */
export type CloseCashInput = Omit<CloseCashSessionParams, "cashSessionId">;


/** Lo que la caja le pide al backend sobre el turno. */
export interface CashSessionService {
    /** La caja que el usuario dejó abierta, o null si no tiene ninguna. */
    findCurrentOfUser(config?: HttpRequestConfig): Promise<CashSession | null>;

    /** Abre la caja en la sucursal y devuelve la caja creada. */
    open(params: OpenCashSessionParams, config?: HttpRequestConfig): Promise<CashSession>;

    /** El cuadre del turno de una caja, calculado por el backend al momento. */
    summary(cashSessionId: string, config?: HttpRequestConfig): Promise<CashSessionSummary>;

    /** Cierra la caja con el efectivo contado y devuelve cómo quedó. */
    close(params: CloseCashSessionParams, config?: HttpRequestConfig): Promise<CashSessionClosing>;
}
