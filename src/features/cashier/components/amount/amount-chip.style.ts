import { cva } from "class-variance-authority";

import { CONTROL_SIZE, FOCUS_RING, TYPOGRAPHY } from "@/tokens";


/**
 * Estilos de AmountChip
 *
 * Un atajo de monto: rellena el campo de al lado con un toque.
 *
 * La transición nombra `scale` junto a los colores porque Tailwind v4 escribe
 * `active:scale-*` en su propia propiedad; con solo `transition-colors` el
 * hundimiento al pulsar saltaría sin animar. 150ms es `DURATION.fast`.
 */
export const amountChipVariants = cva(
    [
        "inline-flex shrink-0 cursor-pointer select-none items-center justify-center",
        "tabular-nums",
        "transition-[color,background-color,border-color,scale] duration-150 ease-out motion-reduce:transition-none",
        "active:scale-[0.97]",
        FOCUS_RING.default,
    ],
    {
        variants: {
            /**
             * `outline` va con borde y no como botón `secondary`, porque ese no
             * lleva contorno y sobre una superficie blanca el atajo se
             * perdería. Sirve donde los atajos son una ayuda al margen, como la
             * base de apertura.
             *
             * `soft` es un bloque de tono con borde `neutral-300` y texto
             * oscuro. Es para donde los atajos son el camino corto de cada
             * venta y tienen que verse de un vistazo, como el cobro. El borde
             * es el que los hace visibles: en esta paleta `neutral-100` y
             * `neutral-200` casi no se separan del blanco. Elegido pasa al color de
             * marca lleno, para que se lea como un monto ya puesto.
             */
            tone: {
                outline: [
                    "border border-neutral-200 bg-white text-neutral-700",
                    "hover:border-neutral-300 hover:bg-neutral-50",
                    "data-[selected=true]:border-primary-main data-[selected=true]:bg-primary-lighter data-[selected=true]:text-primary-darker",
                ],
                soft: [
                    "border border-neutral-300 bg-neutral-100 text-neutral-800",
                    "hover:border-neutral-400 hover:bg-neutral-200",
                    "data-[selected=true]:border-primary-main data-[selected=true]:bg-primary-main data-[selected=true]:text-white",
                ],
            },
            size: {
                sm: [
                    CONTROL_SIZE.sm.heightClass,
                    CONTROL_SIZE.sm.paddingXClass,
                    CONTROL_SIZE.sm.radiusClass,
                    TYPOGRAPHY.labelSm,
                ],
                md: [
                    CONTROL_SIZE.md.heightClass,
                    CONTROL_SIZE.md.paddingXClass,
                    CONTROL_SIZE.md.radiusClass,
                    TYPOGRAPHY.labelMd,
                ],
            },
            /** Se reparte el ancho con sus vecinos en lugar de medir lo que su texto. */
            stretch: {
                true: "flex-1",
                false: "",
            },
        },
        defaultVariants: { tone: "outline", size: "sm", stretch: false },
    }
);
