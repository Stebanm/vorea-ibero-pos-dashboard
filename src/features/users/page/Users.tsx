"use client";

import { useRouter } from "next/navigation";
import * as React from "react";

import { PageHeader, Pagination, StatusBadge } from "@/components";
import { messages } from "@/messages";

import { UsersTable, UsersToolbar } from "../components";
import { useUsers } from "../hooks";
import type { UserList } from "../interfaces";
import {
    USER_CREATE_HREF,
    formatUserCount,
    getUserEmptyMessage,
    getUserEditHref,
} from "../libs";
import {
    usersPageBodyVariants,
    usersPagePaginationVariants,
    usersPageVariants,
} from "../style";


/**
 * Pantalla de usuarios: listado con su barra de filtros, su pie de
 * paginación y el diálogo de borrado. El alta y la edición tienen su propia
 * página, como en productos.
 *
 * Los datos y los filtros los gobierna `useUsers`. Lo que queda aquí es la
 * composición de la vista y el estado del diálogo de borrado.
 */
export default function Users() {
    const users = useUsers();

    // Esta pantalla no filtra nada: el backend devuelve la página ya filtrada y
    // el hook mueve texto, estado y página a la vez. Aquí sólo se enchufan los
    // controles.
    const { filters, pagination } = users;


    const router = useRouter();

    const userPageCopy = messages.users;


    const handleCreateUser = React.useCallback(() => {
        router.push(USER_CREATE_HREF);
    }, [router]);


    const handleEditUser = React.useCallback((user: UserList) => {
        router.push(getUserEditHref(user.id));
    }, [router]);


    return (
        <div className={usersPageVariants()}>
            <PageHeader
                title={userPageCopy.title}
                subtitle={userPageCopy.subtitle}
                badge={
                    <StatusBadge
                        size="xs"
                        tone="neutral"
                        label={formatUserCount(users.total)}
                        className="tabular-nums"
                    />
                }
            />

            <section className={usersPageBodyVariants()}>
                {/* Los manejadores del buscador y del selector son los del
                    hook, sin envolver: la espera del buscador y la vuelta a
                    la primera página ya están resueltas ahí dentro. */}
                <UsersToolbar
                    query={filters.query}
                    onQueryChange={filters.setQuery}
                    status={filters.status}
                    onStatusChange={filters.setStatus}
                    onCreateUser={handleCreateUser}
                    visibleCount={users.data.length}
                    totalCount={users.total}
                    onClearFilters={filters.clear}
                />

                <UsersTable
                    users={users.data}
                    onEditUser={handleEditUser}
                    emptyMessage={getUserEmptyMessage({
                        isPending: users.isLoading,
                        isError: users.isError,
                        // El texto aplicado, no el que se está tecleando:
                        // la tabla está vacía por culpa del primero.
                        query: filters.params.text ?? "",
                        status: filters.status,
                    })}
                />

                {/* El pie sólo aparece cuando hay algo que paginar; sobre un
                    equipo vacío no añade nada al mensaje de la tabla. El
                    total es el del backend, no el de las filas visibles. */}
                {users.total > 0 && (
                    <Pagination
                        page={pagination.pageNumber}
                        pageSize={pagination.pageSize}
                        totalItems={users.total}
                        onPageChange={pagination.goToPage}
                        onPageSizeChange={pagination.changePageSize}
                        itemLabel={userPageCopy.itemLabel}
                        className={usersPagePaginationVariants()}
                    />
                )}
            </section>
        </div>
    );
}