"use client";

import * as React from "react";

import type { SegmentedTabsProps } from "@/interfaces";
import { cn } from "@/lib/utils";

import { filterTabCountVariants } from "./filter-tabs.style";
import {
    segmentedTabsCountVariants,
    segmentedTabsOptionVariants,
    segmentedTabsVariants,
} from "./segmented-tabs.style";


/**
 * Selector segmentado para pocas opciones que se excluyen entre sí. Son radios
 * nativos detrás de etiquetas, así las flechas, el anuncio del lector y la
 * selección única vienen del navegador.
 */
export function SegmentedTabs<TValue extends string>({
    items,
    value,
    onChange,
    label,
    className,
}: SegmentedTabsProps<TValue>) {
    const name = React.useId();

    return (
        <div role="radiogroup" aria-label={label} className={cn(segmentedTabsVariants(), className)}>
            {items.map((item) => (
                <label key={item.value} className={segmentedTabsOptionVariants()}>
                    <input
                        type="radio"
                        name={name}
                        value={item.value}
                        checked={value === item.value}
                        onChange={() => onChange(item.value)}
                        className="sr-only"
                    />
                    {item.label}
                    {item.count !== undefined && (
                        <span
                            className={cn(filterTabCountVariants(), segmentedTabsCountVariants())}
                        >
                            {item.count}
                        </span>
                    )}
                </label>
            ))}
        </div>
    );
}
