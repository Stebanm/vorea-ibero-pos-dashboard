import type { LucideIcon } from "lucide-react";

import { ICON_TOKENS } from "@/tokens";

import type { PaymentMethod } from "../interfaces";


/**
 * Medios de pago, en el orden en que se ofrecen.
 *
 * El efectivo va primero porque es el único que pide algo más que confirmar
 * —el monto recibido— y el más habitual en el mostrador.
 */
export const PAYMENT_METHOD_OPTIONS: { method: PaymentMethod; icon: LucideIcon }[] = [
    { method: "cash", icon: ICON_TOKENS.PAY_CASH },
    { method: "transfer", icon: ICON_TOKENS.PAY_TRANSFER },
    { method: "card", icon: ICON_TOKENS.PAY_CARD },
];
