import type {
    CashSession,
    CashSessionApiResponse,
    CashSessionClosing,
    CashSessionSummary,
    CashSessionSummaryApiResponse,
    CloseCashSessionApiBody,
    CloseCashSessionApiResponse,
    CloseCashSessionParams,
    MethodTotals,
    MethodTotalsApiResponse,
    OpenCashSessionApiBody,
    OpenCashSessionParams,
    ShiftSales,
    ShiftSalesApiResponse,
} from "../interfaces";

/**
 * Conversiones del turno de caja entre el backend y la caja.
 */


/**
 * Un monto como lo espera el backend. `toFixed` y no `String` porque un número
 * grande saldría en notación científica, y el backend solo acepta dígitos.
 */
export const toApiAmount = (amount: number): string => amount.toFixed(2);


/** Convierte la caja abierta del backend a la de la pantalla. */
export const toCashSession = (session: CashSessionApiResponse): CashSession => ({
    id: session.cashSessionId,
    branchId: session.branchId,
    openedAt: new Date(session.openedAt),
    openingAmount: Number(session.openingAmount),
});


const NO_SALES: MethodTotalsApiResponse = { count: 0, total: "0" };


const toMethodTotals = (totals: MethodTotalsApiResponse = NO_SALES): MethodTotals => ({
    count: totals.count,
    total: Number(totals.total),
});


/** Débito y crédito se juntan en la tarjeta, que es lo que cobra el selector. */
const toShiftSales = ({ count, total, byMethod }: ShiftSalesApiResponse): ShiftSales => {
    const debit = toMethodTotals(byMethod.DEBIT_CARD);
    const credit = toMethodTotals(byMethod.CREDIT_CARD);

    return {
        count,
        total: Number(total),
        byMethod: {
            cash: toMethodTotals(byMethod.CASH),
            transfer: toMethodTotals(byMethod.TRANSFER),
            card: {
                count: debit.count + credit.count,
                total: debit.total + credit.total,
            },
        },
    };
};


export const toCashSessionSummary = (summary: CashSessionSummaryApiResponse): CashSessionSummary => ({
    cashSessionId: summary.cashSessionId,
    isOpen: summary.status === "OPEN",
    openingAmount: Number(summary.openingAmount),
    sales: toShiftSales(summary.sales),
    cash: {
        salesAmount: Number(summary.cash.salesAmount),
        expectedAmount: Number(summary.cash.expectedAmount),
    },
    pendingOrders: toMethodTotals(summary.pendingOrders),
    calculatedAt: new Date(summary.calculatedAt),
});


export const toCashSessionClosing = (closing: CloseCashSessionApiResponse): CashSessionClosing => ({
    cashSessionId: closing.cashSessionId,
    expectedAmount: Number(closing.expectedAmount),
    countedAmount: Number(closing.countedAmount),
    difference: Number(closing.difference),
    notes: closing.notes,
    closedByName: closing.closedByName,
    closedAt: new Date(closing.closedAt),
    sales: toShiftSales(closing.sales),
});


export const toOpenCashSessionBody = (params: OpenCashSessionParams): OpenCashSessionApiBody => ({
    branchId: params.branchId,
    openingAmount: toApiAmount(params.openingAmount),
});


/**
 * El esperado vuelve a texto igual que el conteo. El backend lo compara como
 * monto, así que da igual que el resumen lo mandara con otros decimales.
 */
export const toCloseCashSessionBody = (params: CloseCashSessionParams): CloseCashSessionApiBody => ({
    cashSessionId: params.cashSessionId,
    countedAmount: toApiAmount(params.countedAmount),
    expectedAmount: toApiAmount(params.expectedAmount),
    ...(params.notes !== undefined && { notes: params.notes }),
});
