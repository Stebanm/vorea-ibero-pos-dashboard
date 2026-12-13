"use client";

import type { ColumnDef } from "@tanstack/react-table";

import StatusBadge from "@/components/badges/StatusBadge";
import GenericButton from "@/components/buttons/GenericButton";
import DataTable from "@/components/tables/DataTable";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import { formatMessage, messages } from "@/messages";

import { ICON_TOKENS } from "@/tokens";

import { UserList } from "../../interfaces";
import {
    EMPTY_VALUE,
    formatUserFullName,
    formatUserStatus,
    getUserStatusTone,
} from "../../libs";
import {
    usersTableActionsVariants,
    usersTableDateVariants,
    usersTableEmptyValueVariants,
    usersTableNameVariants,
    usersTablePanelVariants,
    usersTableUserNameVariants,
} from "./users-table.style";


/** Rótulos de la tabla. Con nombre propio para no confundirlos con los del formulario. Ver `@/messages`. */
const USER_TABLE_COPY = messages.users.table;


/**
 * Tabla de usuarios.
 *
 * Envuelve al `DataTable` del sistema con las columnas del dominio. No guarda
 * estado: recibe la lista ya filtrada y devuelve la intención —editar,
 * eliminar— hacia arriba. Confirmar el borrado no es cosa suya: la fila solo
 * avisa de que alguien lo pidió.
 */


// ── Columnas ────────────────────────────────────────────────────────────────
// Constante de módulo: la referencia es estable entre renders, así el DataTable
// no recalcula su modelo de columnas innecesariamente.
const userColumns: ColumnDef<UserList>[] = [
    {
        accessorKey: "userName",
        header: USER_TABLE_COPY.userName,
        meta: { headerClassName: "w-40", cellClassName: "w-40" },
        cell: ({ row }) => (
            <span className={usersTableUserNameVariants()}>
                {row.original.userName}
            </span>
        ),
    },
    {
        accessorKey: "firstName",
        header: USER_TABLE_COPY.fullName,
        meta: { headerClassName: "w-56", cellClassName: "w-56" },
        // El orden alfabético del nombre compuesto lo decide el backend; aquí
        // las dos columnas del nombre viven juntas en una sola celda.
        cell: ({ row }) => (
            <span className={usersTableNameVariants()}>
                {formatUserFullName(row.original)}
            </span>
        ),
    },
    {
        accessorKey: "email",
        header: USER_TABLE_COPY.email,
        enableSorting: false,
        cell: ({ row }) => {
            const { email } = row.original;

            if (!email) {
                return (
                    <span
                        className={usersTableEmptyValueVariants()}
                        aria-label={USER_TABLE_COPY.noEmail}
                    >
                        {EMPTY_VALUE}
                    </span>
                );
            }

            return (
                <span className="truncate text-neutral-600" title={email}>
                    {email}
                </span>
            );
        },
    },
    {
        accessorKey: "rolName",
        header: USER_TABLE_COPY.role,
        meta: { headerClassName: "w-32", cellClassName: "w-32" },
        enableSorting: false,
        cell: ({ row }) => (
            <span className="text-neutral-600">{row.original.rolName}</span>
        ),
    },
    {
        accessorKey: "isActive",
        header: USER_TABLE_COPY.status,
        meta: { headerClassName: "w-32", cellClassName: "w-32" },
        cell: ({ row }) => (
            <StatusBadge
                tone={getUserStatusTone(row.original.isActive)}
                label={formatUserStatus(row.original.isActive)}
            />
        ),
    },
    {
        accessorKey: "updatedAt",
        header: USER_TABLE_COPY.updatedAt,
        // La fecha incluye la hora, así que necesita más ancho que el estado.
        meta: { headerClassName: "w-48", cellClassName: "w-48" },
        cell: ({ row }) => {
            const { updatedAt } = row.original;

            return (
                // `dateTime` conserva el ISO para la máquina; el texto, el formato hecho.
                <time dateTime={updatedAt} className={usersTableDateVariants()}>
                    {formatDate(updatedAt)}
                </time>
            );
        },
    },
];


interface UsersTableProps {
    users: UserList[];
    onEditUser: (user: UserList) => void;
    onDeleteUser: (user: UserList) => void;
    /** Qué decir cuando no hay filas. Cambia según haya filtros puestos. */
    emptyMessage: string;
    className?: string;
}


export default function UsersTable({
    users,
    onEditUser,
    onDeleteUser,
    emptyMessage,
    className,
}: UsersTableProps) {
    return (
        <div className={cn(usersTablePanelVariants(), className)}>
            <DataTable
                data={users}
                columns={userColumns}
                enableRowSelection
                getRowId={(user) => user.id}
                emptyMessage={emptyMessage}
                renderRowActions={(user) => (
                    <div className={usersTableActionsVariants()}>
                        {/* La etiqueta nombra al usuario y no solo la acción:
                            con ocho filas iguales, ocho botones que dicen
                            "Editar" no se distinguen entre sí al navegar por
                            la lista de controles de un lector de pantalla. */}
                        <GenericButton
                            type="button"
                            variant="ghost"
                            size="sm"
                            icon={ICON_TOKENS.EDIT}
                            aria-label={formatMessage(USER_TABLE_COPY.editUser, {
                                name: formatUserFullName(user) || user.userName,
                            })}
                            title={USER_TABLE_COPY.edit}
                            onClick={() => onEditUser(user)}
                        />

                        <GenericButton
                            type="button"
                            variant="danger"
                            size="sm"
                            icon={ICON_TOKENS.DELETE}
                            aria-label={formatMessage(USER_TABLE_COPY.deleteUser, {
                                name: formatUserFullName(user) || user.userName,
                            })}
                            title={USER_TABLE_COPY.delete}
                            onClick={() => onDeleteUser(user)}
                        />
                    </div>
                )}
            />
        </div>
    );
}