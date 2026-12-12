"use client";

// ── Formulario del producto ─────────────────────────────────────────────────
// Compone react-hook-form con el guardado y devuelve una sola API a la
// pantalla. El borrador, los errores y qué campo está tocado los lleva la
// librería; aquí sólo vive lo que ella no sabe: si hay algo que guardar y que
// no se guarde dos veces.
//
// No sabe si está creando o editando. Quien lo usa le pasa con qué valores
// empieza y qué hacer al guardar, así el alta y la edición comparten todo el
// formulario.

import * as React from "react";
import { useForm, useFormState, useWatch } from "react-hook-form";

import type { ProductFormOptions, ProductFormValues } from "../interfaces";
import { hasProductChanges } from "../mappers";


export function useProductForm({
    defaultValues,
    onSave,
    isSaving,
    requireChanges = false,
}: ProductFormOptions) {
    const form = useForm<ProductFormValues>({
        defaultValues,
        mode: "onTouched",
        reValidateMode: "onChange",
    });

    // Se compara con los valores con los que arrancó, con la misma regla que
    // arma el cuerpo de la edición. Así, si alguien cambia algo y lo deja como
    // estaba, el botón vuelve a bloquearse. Con `compute` solo se vuelve a
    // pintar cuando cambia la respuesta, no con cada tecla.
    const hasChanges = useWatch({
        control: form.control,
        compute: (values) => !requireChanges || hasProductChanges(values, defaultValues),
    });

    // Con todos los campos en pantalla, `isValid` revisa el formulario entero:
    // el botón se habilita recién cuando lo obligatorio está lleno y todo pasa
    // las reglas. Los mensajes siguen saliendo al dejar cada campo.
    const { isValid } = useFormState({ control: form.control });

    // Además, sin otro guardado en camino y, si se exigen, con cambios.
    const canSubmit = isValid && !isSaving && hasChanges;

    // Marca de "ya hay un envío en curso". Va en un ref y no en estado porque
    // tiene que cambiar en el acto: el botón se bloquea recién cuando React
    // vuelve a pintar, y dos clics seguidos alcanzan a entrar los dos antes de
    // eso. Sin la marca se guardaba dos veces.
    const isBusyRef = React.useRef(false);

    // Cuando el guardado termina, salga bien o mal, se puede volver a enviar.
    // Si el backend lo rechaza, la persona corrige y reintenta desde aquí.
    React.useEffect(() => {
        if (!isSaving) isBusyRef.current = false;
    }, [isSaving]);

    /**
     * Valida el formulario entero y, si está completo, lo entrega a `onSave`.
     *
     * `shouldFocus` deja el cursor en el primer campo que falla. Con dos
     * columnas el error puede quedar lejos del botón, y sin el foco quien
     * navega con teclado ni siquiera lo vería.
     */
    const submit = React.useCallback(
        async (event: React.SubmitEvent<HTMLFormElement>) => {
            event.preventDefault();

            // Se toma la marca antes de cualquier `await`, que es justo donde
            // un segundo clic se colaría.
            if (isBusyRef.current) return;
            isBusyRef.current = true;

            // Si el envío termina sin llegar a guardar, la marca se suelta al
            // salir. Si se entregó a `onSave`, la suelta el efecto de arriba
            // cuando el guardado acaba.
            let isHandedOff = false;

            try {
                const isValid = await form.trigger(undefined, { shouldFocus: true });

                // El botón ya está bloqueado sin cambios; esto cubre un envío
                // que llegue por otro lado, como un Enter.
                if (!isValid || !hasChanges) return;

                // La vuelta al listado la hace quien guarda, cuando el backend
                // confirma. Si lo rechaza, la persona se queda aquí con su
                // borrador para corregirlo.
                isHandedOff = true;
                onSave(form.getValues());
            } finally {
                if (!isHandedOff) isBusyRef.current = false;
            }
        },
        [form, hasChanges, onSave]
    );

    return {
        /** Instancia de react-hook-form: `control`, `formState`, `watch`… */
        form,
        /**
         * Si el botón de guardar se puede pulsar: formulario completo y válido,
         * sin otro guardado en camino y, si se exigen, con cambios.
         */
        canSubmit,
        submit,
    };
}
