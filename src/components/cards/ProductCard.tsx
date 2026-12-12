import { Pencil, Trash2 } from "lucide-react";

import StatusBadge from "@/components/badges/StatusBadge";
import ProductThumbnail from "@/components/cards/ProductThumbnail";
import GenericButton from "@/components/buttons/GenericButton";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { formatMessage, messages } from "@/messages";
import {
    isProductUnavailable,
    PRODUCT_STATUS_TONES,
} from "@/lib/products";
import type { ProductCardProps } from "@/interfaces";


import {
    productCardActionsVariants,
    productCardBadgeVariants,
    productCardBodyVariants,
    productCardCategoryVariants,
    productCardMediaVariants,
    productCardMetaVariants,
    productCardNameVariants,
    productCardPriceVariants,
    productCardVariants,
} from "./product-card.style";


export default function ProductCard({
    product,
    onEdit,
    onDelete,
    className,
}: ProductCardProps) {
    // Inactivo (o sin insumos, cuando vuelvan las recetas): la tarjeta se apaga para que la fila se lea de un
    // vistazo. El apagado es deliberadamente tenue —lo hace la escala de grises
    // de la miniatura, no un gris oscuro de fondo—: un producto inactivo sigue
    // siendo editable y no debe leerse como deshabilitado.
    const isDimmed = isProductUnavailable(product.status);

    const hasActions = Boolean(onEdit || onDelete);

    // La misma frase hace de etiqueta accesible y de `title`: el botón no lleva
    // texto visible, así que ambas tienen que decir lo mismo.
    const deleteLabel = formatMessage(
        messages.components.productCard.deleteProduct,
        { name: product.name }
    );

    // Id derivado del producto en lugar de `useId`: así la tarjeta sigue
    // sirviendo en un Server Component.
    const titleId = `product-card-${product.id}-title`;

    return (
        <article
            aria-labelledby={titleId}
            className={cn(productCardVariants({ dimmed: isDimmed }), className)}
        >
            {/* ── Imagen + estado ────────────────────────────────────────── */}
            <div className={productCardMediaVariants({ dimmed: isDimmed })}>
                <ProductThumbnail
                    name={product.name}
                    src={product.image}
                    dimmed={isDimmed}
                />

                {/* La insignia se queda a plena opacidad: es justo el dato que
                    explica por qué la tarjeta está apagada. */}
                <StatusBadge
                    tone={PRODUCT_STATUS_TONES[product.status]}
                    label={messages.products.status[product.status]}
                    className={productCardBadgeVariants()}
                />
            </div>

            {/* ── Categoría, nombre y precio ───────────────────────── */}
            <div className={productCardBodyVariants()}>
                <span className={productCardCategoryVariants()}>
                    {product.category}
                </span>

                <h3 id={titleId} className={productCardNameVariants()}>
                    {product.name}
                </h3>

                <div className={productCardMetaVariants()}>
                    <span className={productCardPriceVariants()}>
                        <span className="sr-only">
                            {messages.components.productCard.pricePrefix}
                        </span>
                        {formatCurrency(product.price)}
                    </span>
                </div>
            </div>


            {/* ── Acciones ───────────────────────────────────────────────── */}
            {hasActions && (
                <div className={productCardActionsVariants()}>
                    {onEdit && (
                        <GenericButton
                            variant="secondary"
                            fullWidth
                            label={messages.components.productCard.edit}
                            startIcon={Pencil}
                            // El nombre completo en la etiqueta accesible: veinte
                            // botones "Editar" seguidos no distinguen nada. Empieza
                            // por el texto visible (WCAG 2.5.3).
                            aria-label={formatMessage(
                                messages.components.productCard.editProduct,
                                { name: product.name }
                            )}
                            onClick={() => onEdit(product)}
                            className="border border-neutral-300 text-neutral-700"
                        />
                    )}

                    {onDelete && (
                        <GenericButton
                            variant="danger"
                            icon={Trash2}
                            // Sin etiqueta visible por espacio, pero el destructivo
                            // se separa del primario por color y posición.
                            aria-label={deleteLabel}
                            title={deleteLabel}
                            onClick={() => onDelete(product)}
                        />
                    )}
                </div>
            )}
        </article>
    );
};
