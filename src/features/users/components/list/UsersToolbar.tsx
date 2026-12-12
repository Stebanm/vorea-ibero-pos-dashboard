"use client";

import GenericButton from "@/components/buttons/GenericButton";
import LinkButton from "@/components/buttons/LinkButton";
import FilterSelect from "@/components/filters/FilterSelect";
import { TextField } from "@/components/inputs/TextField";
import { cn } from "@/lib/utils";
import { formatMessage, messages } from "@/messages";

import { ICON_TOKENS } from "@/tokens";

import {
    usersToolbarActionVariants,
    usersToolbarFilterVariants,
    usersToolbarSearchVariants,
    usersToolbarSummaryVariants,
    usersToolbarVariants,
} from "./users-toolbar.style";
import { USER_STATUS_OPTIONS, UserStatusFilter, formatUserCount } from "../../libs";


/** Lo que dice esta barra. Ver `@/messages`. */
const USER_TOOLBAR_COPY = messages.users.toolbar;


/**
 * Barra de filtros de la pantalla de usuarios.
 *
 * Componente de presentación: no guarda nada. El estado del buscador y del
 * filtro vive en la pantalla para que el resumen, la tabla y los controles no
 * puedan contradecirse.
 */

interface UsersToolbarProps {
    query: string;
    onQueryChange: (value: string) => void;

    status: UserStatusFilter;
    onStatusChange: (value: UserStatusFilter) => void;

    onCreateUser: () => void;

    /** Usuarios que quedan tras filtrar. */
    visibleCount: number;
    /** Usuarios que hay en total, sin filtros. */
    totalCount: number;
    onClearFilters: () => void;

    className?: string;
}

export default function UsersToolbar({
    query,
    onQueryChange,
    status,
    onStatusChange,
    onCreateUser,
    visibleCount,
    totalCount,
    onClearFilters,
    className,
}: UsersToolbarProps) {
    const hasFilters = query.trim().length > 0 || status !== "all";

    return (
        <div className={cn("flex flex-col gap-3", className)}>
            <div className={usersToolbarVariants()}>
                <TextField
                    type="search"
                    size="md"
                    value={query}
                    onChange={onQueryChange}
                    clearable
                    leftIcon={<ICON_TOKENS.SEARCH aria-hidden="true" />}
                    placeholder={USER_TOOLBAR_COPY.searchPlaceholder}
                    aria-label={USER_TOOLBAR_COPY.searchLabel}
                    className={usersToolbarSearchVariants()}
                />

                <FilterSelect
                    size="md"
                    value={status}
                    onChange={(value) => onStatusChange((value || "all") as UserStatusFilter)}
                    options={USER_STATUS_OPTIONS}
                    placeholder={USER_TOOLBAR_COPY.allStatuses}
                    aria-label={USER_TOOLBAR_COPY.filterLabel}
                    className={usersToolbarFilterVariants()}
                />

                <GenericButton
                    type="button"
                    label={USER_TOOLBAR_COPY.create}
                    startIcon={ICON_TOKENS.CREATE}
                    onClick={onCreateUser}
                    className={usersToolbarActionVariants()}
                />
            </div>

            {/* El resumen se anuncia sin robar el foco: quien escribe en el
                buscador se entera de cuántos quedan sin salir del campo. */}
            {hasFilters && (
                <p aria-live="polite" className={usersToolbarSummaryVariants()}>
                    <span className="tabular-nums">
                        {formatMessage(USER_TOOLBAR_COPY.summary, {
                            visible: formatUserCount(visibleCount),
                            total: totalCount,
                        })}
                    </span>

                    <LinkButton
                        size="sm"
                        label={messages.common.actions.clearFilters}
                        onClick={onClearFilters}
                    />
                </p>
            )}
        </div>
    );
}