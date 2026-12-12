import type { VariantProps } from "class-variance-authority";

import { amountChipVariants } from "./amount-chip.style";


type AmountChipVariants = VariantProps<typeof amountChipVariants>;


interface AmountChipProps {
    label: string;
    /** El campo ya tiene este monto: el atajo se marca para que se vea el porqué. */
    selected?: boolean;
    onSelect: () => void;
    tone?: NonNullable<AmountChipVariants["tone"]>;
    size?: NonNullable<AmountChipVariants["size"]>;
    stretch?: boolean;
}


export default function AmountChip({
    label,
    selected = false,
    onSelect,
    tone = "outline",
    size = "sm",
    stretch = false,
}: AmountChipProps) {
    return (
        <button
            type="button"
            aria-pressed={selected}
            data-selected={selected}
            onClick={onSelect}
            className={amountChipVariants({ tone, size, stretch })}
        >
            {label}
        </button>
    );
};
