"use client";

import { useId, type ReactNode } from "react";

import { StatusBadge } from "@/components";
import type { BadgeTone } from "@/interfaces";

import {
    orderDetailSectionBodyVariants,
    orderDetailSectionFooterVariants,
    orderDetailSectionHeaderVariants,
    orderDetailSectionHeadingVariants,
    orderDetailSectionStatusVariants,
    orderDetailSectionSubtitleVariants,
    orderDetailSectionTitleVariants,
    orderDetailSectionVariants,
} from "./order-detail-section.style";


interface OrderDetailSectionProps {
    title: string;

    /**
     * Bajada del título: qué significa el estado o, en el pago, cuándo se
     * cobró. Admite un fantasma mientras llega el dato que la escribe.
     */
    subtitle: ReactNode;

    /** Estado de lo que describe la sección: el despacho o el cobro. */
    status: {
        label: string;
        tone: BadgeTone;
        /** Lo que oye un lector de pantalla antes del estado: "Estado del pago". */
        srLabel: string;
    };

    children: ReactNode;

    /** Cierre del bloque a todo el ancho, como el total del pago. */
    footer?: ReactNode;
}


/**
 * Una sección del detalle de la orden: encabezado con su estado, el
 * contenido debajo y, si lo hay, un pie que la cierra. Cada estado vive en la
 * sección que describe, así "Sin pagar" nunca se lee como algo del despacho
 * ni "Pendiente" como algo del cobro.
 */
export default function OrderDetailSection({ title, subtitle, status, children, footer }: OrderDetailSectionProps) {
    const titleId = useId();
    const subtitleId = useId();

    return (
        <section aria-labelledby={titleId} aria-describedby={subtitleId} className={orderDetailSectionVariants()}>
            <div className={orderDetailSectionBodyVariants()}>
                <div className={orderDetailSectionHeaderVariants()}>
                    <div className={orderDetailSectionHeadingVariants()}>
                        <h3 id={titleId} className={orderDetailSectionTitleVariants()}>
                            {title}
                        </h3>

                        <div id={subtitleId} className={orderDetailSectionSubtitleVariants()}>
                            {subtitle}
                        </div>
                    </div>

                    <span className={orderDetailSectionStatusVariants()}>
                        <span className="sr-only">{status.srLabel}: </span>
                        <StatusBadge tone={status.tone} label={status.label} />
                    </span>
                </div>

                {children}
            </div>

            {footer && <div className={orderDetailSectionFooterVariants()}>{footer}</div>}
        </section>
    );
}
