import { cva } from "class-variance-authority";

import { SPACING_CLASS } from "@/tokens";


/**
 * Estilos de la pantalla de caja
 *
 * Con la caja abierta la pantalla es una herramienta de alto fijo: la ventana
 * menos el navbar (64px) y el relleno vertical de `main` (24px arriba y abajo
 * desde `md`, 40px desde `2xl`). Así el buscador, las categorías y el pie del
 * panel con los medios de pago no se van nunca de la vista; solo se desplazan
 * la rejilla y las líneas de la venta.
 *
 * Se calcula y no se resuelve con `sticky` porque `main` lleva
 * `overflow-hidden`, y un elemento pegajoso dentro de un contenedor que recorta
 * no se pega a nada. Si cambia el relleno de `main` en `AppShell`, cambian
 * estos dos números.
 *
 * Por debajo de `lg` la página fluye con normalidad y el panel es una hoja.
 */


export const cashierPageVariants = cva(
    ["flex w-full min-w-0 flex-col", SPACING_CLASS.gap.xl],
    {
        variants: {
            fixedHeight: {
                true: "lg:h-[calc(100dvh-7rem)] 2xl:h-[calc(100dvh-9rem)]",
                false: "min-h-[calc(100dvh-7rem)] 2xl:min-h-[calc(100dvh-9rem)]",
            },
        },
        defaultVariants: { fixedHeight: false },
    }
);


/**
 * Columna principal (cabecera y catálogo) y panel, lado a lado y a todo el alto.
 *
 * El panel mide 24rem: lo justo para que el nombre de un plato, su cantidad y
 * el total de la línea quepan en dos filas sin truncar los precios. El
 * catálogo se queda con el resto, con `minmax(0, …)` para que una palabra
 * larga no empuje la columna fuera de la pantalla.
 */
export const cashierWorkspaceVariants = cva(
    ["grid min-h-0 flex-1", SPACING_CLASS.gap.xl],
    {
        variants: {
            withPanel: {
                true: "lg:grid-cols-[minmax(0,1fr)_24rem]",
                false: "grid-cols-1",
            },
        },
        defaultVariants: { withPanel: false },
    }
);


/**
 * Columna izquierda: cabecera y catálogo.
 *
 * `min-h-0` deja que el catálogo encoja dentro del alto fijo y sea su rejilla
 * la que haga scroll, no la columna entera.
 */
export const cashierMainColumnVariants = cva([
    "flex min-h-0 min-w-0 flex-col",
    SPACING_CLASS.gap.xl,
]);


/**
 * Entrada del estado abierto o cerrado.
 *
 * Al abrir o cerrar la caja la pantalla entera cambia; un fundido de 200ms
 * (`TRANSITION.opacity`) hace que se lea como un cambio de estado y no como
 * una recarga.
 */
export const cashierStateVariants = cva([
    "flex min-h-0 flex-1 flex-col",
    SPACING_CLASS.gap.xl,
    "transition-opacity duration-200 ease-out motion-reduce:transition-none",
    "starting:opacity-0",
]);
