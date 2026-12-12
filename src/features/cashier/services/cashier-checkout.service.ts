import type { HttpClient } from "@/interfaces";
import { ENDPOINTS } from "@/utils";

import type {
    CashierCheckoutService,
    CheckoutApiResponse,
} from "../interfaces";
import {
    toCheckoutBody,
    toCheckoutResult,
} from "../mappers";

/**
 * Peticiones al backend para registrar una venta cobrada.
 *
 * No tiene claves de caché propias porque vender no se consulta: lo que cambia
 * son las órdenes, y de refrescarlas se encarga quien vende.
 */


export function createCashierCheckoutService(http: HttpClient): CashierCheckoutService {
    return {
        checkout: async (params, config) => {
            const { content } = await http.post<CheckoutApiResponse>(
                ENDPOINTS.ORDERS_CHECKOUT,
                toCheckoutBody(params),
                config
            );

            return toCheckoutResult(content);
        },
    };
}
