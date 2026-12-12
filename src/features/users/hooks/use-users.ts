"use client";

import React from "react";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { useHttpClient } from "@/context";
import { useClampedPage, usePagination } from "@/hooks";
import type { UserList, UsersService } from "../interfaces";
import { DEFAULT_USERS_PAGINATION, createUsersService, usersQueryOptions } from "../services";
import { useUserFilters } from "./use-user-filters";


/**
 * Listado de usuarios —filtrado y paginado por el backend— junto con su baja.
 * El alta y la edición tienen su propia pantalla y sus propios hooks.
 *
 * Los filtros y la paginación viven dentro del hook y no en la pantalla: texto,
 * estado y página forman una sola pregunta al servidor, y separarlos abre la
 * ventana en la que la tabla enseña una respuesta y los controles describen
 * otra. La pantalla recibe `filters` y `pagination` ya montados.
 *
 * El orden de los pasos lo impone la dependencia entre ellos:
 *
 *   1. Los filtros, que publican su huella (`filters.key`).
 *   2. La página, que vuelve a la 1 en cuanto esa huella cambia.
 *   3. La consulta, que necesita las dos cosas para saber qué pedir.
 *   4. El ajuste de la página, que necesita el `total` de la consulta.
 */


/**
 * La lista vacía es una constante y no un `[]` literal.
 *
 * Se devuelve mientras no hay datos, y un array nuevo en cada render rompería
 * la igualdad por referencia de todo lo que la reciba: los `useCallback` de la
 * pantalla y el modelo de filas de la tabla se recrearían sin que hubiera
 * cambiado nada.
 */
const NO_USERS: UserList[] = [];


export function useUsers() {
    const http = useHttpClient();


    /*
     * Una sola instancia del servicio para todo el hook: la consulta y las
     * mutaciones trabajan sobre la misma. Se memoiza por `http` porque el
     * cliente sólo cambia si cambia el contexto.
     */
    const service = React.useMemo<UsersService>(
        () => createUsersService(http),
        [http]
    );


    const filters = useUserFilters();


    /*
     * `resetKey` es lo que evita quedarse en la página 4 de un resultado que
     * ahora tiene una sola. Se le pasa la huella de los filtros en vez de un
     * efecto que llame a `pagination.reset()`: el hook la compara durante el
     * render, así que la vuelta a la página 1 y el cambio de filtro entran en
     * la misma consulta y no en dos. Ver `usePagination`.
     */
    const pagination = usePagination({
        initialPageSize: DEFAULT_USERS_PAGINATION.pageSize,
        resetKey: filters.key,
    });


    /*
     * La clave y la función de consulta salen del servicio, que es de donde las
     * toma también la precarga del servidor. Aquí sólo se le suma lo propio del
     * cliente.
     */
    const query = useQuery({
        ...usersQueryOptions(service, { ...pagination.params, ...filters.params }),

        /*
         * Al cambiar de página se mantiene en pantalla lo anterior mientras
         * llega lo nuevo. Sin esto cada clic en el pie vacía la tabla y la
         * vuelve a llenar: la altura del bloque salta y el estado vacío —"todavía
         * no hay usuarios"— aparece un instante diciendo algo que es falso.
         */
        placeholderData: keepPreviousData,
    });


    // La última página puede desaparecer bajo los pies: al borrar el único
    // usuario que quedaba en ella, o al subir el tamaño de página.
    useClampedPage(pagination, query.data?.total);


    return {
        /** Los usuarios de la página actual, ya mapeados y ya filtrados. */
        data: query.data?.rows ?? NO_USERS,

        /**
         * Cuántos cumplen los filtros, en todas las páginas. Lo dice el backend.
         * Con la barra vacía es el equipo entero.
         */
        total: query.data?.total ?? 0,

        /** Estado de la barra: texto, estado y sus manejadores. */
        filters,

        /** Estado del pie: página, tamaño y sus manejadores. */
        pagination,

        error: query.error,
        isLoading: query.isLoading,
        isPending: query.isPending,
        isError: query.isError,

    };
}