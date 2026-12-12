import { GenericButton } from "@/components";
import { formatMessage, messages } from "@/messages";
import { CONTROL_SIZE, ICON_STROKE_BY_SIZE, ICON_TOKENS } from "@/tokens";

import {
    cashierCatalogEmptyIconVariants,
    cashierCatalogEmptyMessageVariants,
    cashierCatalogEmptyTextVariants,
    cashierCatalogEmptyTitleVariants,
    cashierCatalogEmptyVariants,
} from "./cashier-catalog.style";


const COPY = messages.cashier.catalog.empty;


interface CashierCatalogEmptyProps {
    query: string;
    onClearFilters: () => void;
}


/**
 * Rejilla sin resultados.
 *
 * Cita lo que se buscó porque en el mostrador casi siempre es una errata, y
 * ofrece volver al catálogo completo en un toque.
 */
export default function CashierCatalogEmpty({ query, onClearFilters }: CashierCatalogEmptyProps) {
    const trimmed = query.trim();

    return (
        <div className={cashierCatalogEmptyVariants()}>
            <span aria-hidden="true" className={cashierCatalogEmptyIconVariants()}>
                <ICON_TOKENS.NO_RESULTS
                    size={CONTROL_SIZE.xl.iconSize}
                    strokeWidth={ICON_STROKE_BY_SIZE.xl}
                />
            </span>

            <div className={cashierCatalogEmptyTextVariants()}>
                <p className={cashierCatalogEmptyTitleVariants()}>{COPY.title}</p>
                <p className={cashierCatalogEmptyMessageVariants()}>
                    {trimmed
                        ? formatMessage(COPY.withQuery, { query: trimmed })
                        : COPY.withoutQuery}
                </p>
            </div>

            <GenericButton variant="secondary" label={COPY.clear} onClick={onClearFilters} />
        </div>
    );
};
