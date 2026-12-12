"use client";

import { GenericButton, PageHeader, StatusBadge } from "@/components";
import { formatWeekdayDateTime } from "@/lib/format";
import { formatMessage, messages } from "@/messages";
import { ICON_TOKENS } from "@/tokens";

import type { CashSession } from "../../interfaces";


const COPY = messages.cashier.header;


interface CashierHeaderProps {
    session: CashSession;
    /** Unidades en la venta en curso; se anuncian en el botón con el panel cerrado. */
    pendingItems: number;
    isPanelOpen: boolean;
    onOpenPanel: () => void;
    onCloseCash: () => void;
}


/**
 * Cabecera con la caja abierta.
 *
 * Bajo el título va cómo se vende y no cuánto se lleva vendido: quien está en
 * el mostrador necesita saber qué hacer, no estudiar números. Junto al título
 * va cuándo se abrió la caja, con la fecha y no solo la hora, porque una caja
 * puede quedar abierta de un día para otro. Las cifras aparecen al cerrar, que
 * es cuando se cuadran.
 */
export default function CashierHeader({
    session,
    pendingItems,
    isPanelOpen,
    onOpenPanel,
    onCloseCash,
}: CashierHeaderProps) {
    const createOrderLabel =
        pendingItems > 0
            ? formatMessage(COPY.quickSaleWithItems, { count: pendingItems })
            : COPY.quickSale;

    return (
        <PageHeader
            title={messages.cashier.title}
            subtitle={COPY.subtitle}
            badge={
                // En gris porque es un dato, no un aviso: el verde competía
                // con el botón de crear orden por la atención.
                <StatusBadge
                    tone="neutral"
                    size="sm"
                    label={formatWeekdayDateTime(session.openedAt)}
                />
            }
            actions={
                <>
                    <GenericButton
                        variant="ghost"
                        label={COPY.closeCash}
                        onClick={onCloseCash}
                    />

                    {/* Con el panel abierto el botón sobra: el panel ya está a
                        la vista y tiene su propia salida. */}
                    {!isPanelOpen && (
                        <GenericButton
                            startIcon={ICON_TOKENS.CREATE_ORDER}
                            label={createOrderLabel}
                            onClick={onOpenPanel}
                        />
                    )}
                </>
            }
        />
    );
};
