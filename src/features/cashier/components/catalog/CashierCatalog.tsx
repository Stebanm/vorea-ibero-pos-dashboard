"use client";

import { FilterTabs, LoadMore, TextField } from "@/components";
import { useInfiniteScroll } from "@/hooks";
import type { Product } from "@/lib/products";
import { formatMessage, messages } from "@/messages";
import { ICON_TOKENS } from "@/tokens";

import type { useCashierCatalog } from "../../hooks";
import CashierCatalogEmpty from "./CashierCatalogEmpty";
import CashierProductTile from "./CashierProductTile";

import {
    cashierCatalogGridVariants,
    cashierCatalogItemVariants,
    cashierCatalogScrollerVariants,
    cashierCatalogSearchVariants,
    cashierCatalogVariants,
} from "./cashier-catalog.style";


const COPY = messages.cashier.catalog;
const GRID_PANEL_ID = "cashier-catalog-grid";


interface CashierCatalogProps {
    catalog: ReturnType<typeof useCashierCatalog>;
    quantityOf: (productId: string) => number;
    onAdd: (product: Product) => void;
    /** Hay barra flotante de la venta debajo y hay que dejarle sitio. */
    withSummaryBar: boolean;
}


/** Buscador, categorías y la rejilla de productos que se pueden vender. */
export default function CashierCatalog({
    catalog,
    quantityOf,
    onAdd,
    withSummaryBar,
}: CashierCatalogProps) {
    // El observador se crea aquí, junto al centinela, porque la rejilla solo
    // existe con la caja abierta. Si una tanda entera se descarta, el
    // centinela sigue a la vista y pide la siguiente sin que nadie desplace.
    const sentinelRef = useInfiniteScroll<HTMLDivElement>({
        enabled: catalog.canLoadMore,
        onLoadMore: catalog.fetchNextPage,
    });

    return (
        <div className={cashierCatalogVariants()}>
            <TextField
                type="search"
                size="md"
                value={catalog.query}
                onChange={catalog.setQuery}
                clearable
                leftIcon={<ICON_TOKENS.SEARCH aria-hidden="true" />}
                placeholder={COPY.searchPlaceholder}
                aria-label={COPY.searchLabel}
                className={cashierCatalogSearchVariants()}
            />

            <FilterTabs
                items={catalog.categoryTabs}
                value={catalog.categoryId}
                onChange={catalog.setCategoryId}
                label={COPY.tabsLabel}
                panelId={GRID_PANEL_ID}
                canLoadMore={catalog.canLoadMoreCategories}
                onLoadMore={catalog.fetchMoreCategories}
                isLoadingMore={catalog.isFetchingMoreCategories}
            />

            <div className={cashierCatalogScrollerVariants({ withSummaryBar })}>
                {catalog.data.length > 0 ? (
                    <ul
                        id={GRID_PANEL_ID}
                        role="tabpanel"
                        aria-label={formatMessage(COPY.panelLabel, {
                            category: catalog.categoryLabel,
                        })}
                        className={cashierCatalogGridVariants()}
                    >
                        {catalog.data.map((product) => (
                            <li key={product.id} className={cashierCatalogItemVariants()}>
                                <CashierProductTile
                                    product={product}
                                    quantity={quantityOf(product.id)}
                                    onAdd={onAdd}
                                />
                            </li>
                        ))}
                    </ul>
                ) : (
                    // Mientras carga, o mientras una tanda que solo traía
                    // productos descartados da paso a la siguiente, el panel
                    // se queda vacío: decir "sin coincidencias" sería falso.
                    <div id={GRID_PANEL_ID} role="tabpanel" aria-busy={!catalog.isEmpty}>
                        {catalog.isEmpty && (
                            <CashierCatalogEmpty
                                query={catalog.query}
                                onClearFilters={catalog.clear}
                            />
                        )}
                    </div>
                )}

                {/* Va fuera de la rejilla para que el centinela siga montado
                    aunque la tanda visible haya quedado vacía. */}
                <LoadMore
                    sentinelRef={sentinelRef}
                    loadedItems={catalog.data.length}
                    totalItems={catalog.total}
                    hasNextPage={catalog.hasNextPage}
                    isFetchingNextPage={catalog.isFetchingNextPage}
                    isFetchNextPageError={catalog.isFetchNextPageError}
                    onRetry={() => void catalog.fetchNextPage()}
                    itemLabel={COPY.itemLabel}
                />
            </div>
        </div>
    );
};
