import type { Metadata } from "next";

import Orders from "@/features/orders/page/Orders";
import { messages } from "@/messages";


export const metadata: Metadata = messages.orders.metadata;


/**
 * Ruta de órdenes. No precarga en el servidor porque el listado depende de la
 * sucursal elegida en el navbar, que solo conoce el navegador.
 */
export default function OrdersPage() {
    return <Orders />;
}
