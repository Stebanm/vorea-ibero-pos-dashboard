"use client";

import { useState } from "react";

import type { Product } from "@/lib/products";

import type { SaleLine } from "../interfaces";


/**
 * La venta que se está armando en el panel.
 *
 * Las líneas conservan el orden en que entraron —lo último agregado queda
 * abajo, donde el ojo ya está mirando— y tocar dos veces el mismo producto
 * suma cantidad en lugar de repetir la línea.
 *
 * El nombre del cliente, el localizador y la nota de la orden no viven aquí
 * sino en el formulario de cobro, que la caja vacía junto con la venta.
 *
 * Las notas de cada producto se guardan tal cual se escriben, con sus espacios, para no mover
 * el cursor mientras se teclea. Se limpian al registrar la venta.
 */
export function useQuickSale() {
    const [lines, setLines] = useState<SaleLine[]>([]);

    const add = (product: Product) => {
        setLines((previous) => {
            const exists = previous.some((line) => line.productId === product.id);

            if (exists) {
                return previous.map((line) =>
                    line.productId === product.id
                        ? { ...line, quantity: line.quantity + 1 }
                        : line,
                );
            }

            return [
                ...previous,
                {
                    productId: product.id,
                    name: product.name,
                    unitPrice: product.price,
                    quantity: 1,
                },
            ];
        });
    };

    const increment = (productId: string) => {
        setLines((previous) =>
            previous.map((line) =>
                line.productId === productId
                    ? { ...line, quantity: line.quantity + 1 }
                    : line,
            ),
        );
    };

    // Bajar de uno quita la línea: un producto con cantidad cero en la venta
    // no significa nada y obligaría a un segundo gesto para limpiarlo.
    const decrement = (productId: string) => {
        setLines((previous) =>
            previous.flatMap((line) => {
                if (line.productId !== productId) return [line];
                if (line.quantity <= 1) return [];
                return [{ ...line, quantity: line.quantity - 1 }];
            }),
        );
    };

    const remove = (productId: string) => {
        setLines((previous) => previous.filter((line) => line.productId !== productId));
    };

    const setLineNotes = (productId: string, lineNotes: string) => {
        setLines((previous) =>
            previous.map((line) =>
                line.productId === productId ? { ...line, notes: lineNotes } : line,
            ),
        );
    };

    const clear = () => setLines([]);

    const quantityOf = (productId: string): number =>
        lines.find((line) => line.productId === productId)?.quantity ?? 0;

    const total = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
    const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);

    return {
        lines,
        total,
        itemCount,
        isEmpty: lines.length === 0,
        add,
        increment,
        decrement,
        remove,
        setLineNotes,
        clear,
        quantityOf,
    };
}
