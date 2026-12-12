"use client";

import { ProductThumbnail } from "@/components";
import { formatCurrency } from "@/lib/format";
import { isProductUnavailable, type Product } from "@/lib/products";
import { formatMessage, messages } from "@/messages";

import {
    cashierProductTileBodyVariants,
    cashierProductTileCategoryVariants,
    cashierProductTileCountVariants,
    cashierProductTileMediaVariants,
    cashierProductTileNameVariants,
    cashierProductTilePriceVariants,
    cashierProductTileVariants,
} from "./cashier-product-tile.style";


const COPY = messages.cashier.catalog;


interface CashierProductTileProps {
    product: Product;
    /** Unidades de este producto en la venta en curso. */
    quantity: number;
    onAdd: (product: Product) => void;
}


export default function CashierProductTile({
    product,
    quantity,
    onAdd,
}: CashierProductTileProps) {
    const unavailable = isProductUnavailable(product.status);
    const price = formatCurrency(product.price);

    // El nombre accesible dice la acción y el precio, y suma cuántos hay ya en
    // la venta: es lo mismo que un vistazo a la tarjeta le cuenta a quien ve.
    const addLabel = formatMessage(COPY.addLabel, { name: product.name, price });
    const label = unavailable
        ? formatMessage(COPY.unavailableLabel, { name: product.name })
        : quantity > 0
            ? `${addLabel}. ${formatMessage(COPY.inSaleLabel, { count: quantity })}`
            : addLabel;

    return (
        <button
            type="button"
            disabled={unavailable}
            aria-label={label}
            onClick={() => onAdd(product)}
            className={cashierProductTileVariants({ inSale: quantity > 0 })}
        >
            <span className={cashierProductTileMediaVariants({ dimmed: unavailable })}>
                <ProductThumbnail
                    name={product.name}
                    dimmed={unavailable}
                    {...(product.image && { src: product.image })}
                />

                {quantity > 0 && (
                    <span aria-hidden="true" className={cashierProductTileCountVariants()}>
                        {quantity}
                    </span>
                )}
            </span>

            <span className={cashierProductTileBodyVariants()}>
                <span className={cashierProductTileCategoryVariants()}>{product.category}</span>
                <span className={cashierProductTileNameVariants()}>{product.name}</span>
                <span className={cashierProductTilePriceVariants({ unavailable })}>
                    {unavailable ? COPY.unavailable : price}
                </span>
            </span>
        </button>
    );
};
