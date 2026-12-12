"use client";

// ── Formulario del usuario ──────────────────────────────────────────────────
// El mismo que el de productos: react-hook-form lleva el borrador, los errores
// y qué campo está tocado; aquí sólo vive lo que la librería no sabe, si hay
// algo que guardar y que no se guarde dos veces. No sabe si crea o edita.

import * as React from "react";
import { useForm, useFormState, useWatch } from "react-hook-form";

import type { UserFormOptions, UserFormValues } from "../interfaces";
import { hasUserChanges } from "../libs";


export function useUserForm({
    defaultValues,
    onSave,
    isSaving,
    requireChanges = false,
}: UserFormOptions) {
    const form = useForm<UserFormValues>({
        defaultValues,
        mode: "onTouched",
        reValidateMode: "onChange",
    });

    // Con `compute` solo se vuelve a pintar cuando cambia la respuesta, no con
    // cada tecla. Si alguien cambia algo y lo deja como estaba, el botón
    // vuelve a bloquearse.
    const hasChanges = useWatch({
        control: form.control,
        compute: (values) => !requireChanges || hasUserChanges(values, defaultValues),
    });

    // Todos los campos están en pantalla, así que `isValid` revisa el
    // formulario entero: el botón se habilita cuando lo obligatorio está lleno
    // y todo pasa las reglas.
    const { isValid } = useFormState({ control: form.control });

    const canSubmit = isValid && !isSaving && hasChanges;

    // Va en un ref y no en estado porque tiene que cambiar en el acto: el botón
    // se bloquea cuando React vuelve a pintar, y dos clics seguidos alcanzan a
    // entrar antes de eso.
    const isBusyRef = React.useRef(false);

    // Salga bien o mal el guardado, se puede volver a enviar. Si el backend lo
    // rechaza, la persona corrige y reintenta sin perder lo escrito.
    React.useEffect(() => {
        if (!isSaving) isBusyRef.current = false;
    }, [isSaving]);

    /**
     * Valida el formulario entero y, si está completo, lo entrega a `onSave`.
     * `shouldFocus` deja el cursor en el primer campo que falla, que con dos
     * columnas puede quedar lejos del botón.
     */
    const submit = React.useCallback(
        async (event: React.SubmitEvent<HTMLFormElement>) => {
            event.preventDefault();

            if (isBusyRef.current) return;
            isBusyRef.current = true;

            let isHandedOff = false;

            try {
                const isComplete = await form.trigger(undefined, { shouldFocus: true });

                // Un Enter llega aunque el botón esté bloqueado.
                if (!isComplete || !hasChanges) return;

                isHandedOff = true;
                onSave(form.getValues());
            } finally {
                if (!isHandedOff) isBusyRef.current = false;
            }
        },
        [form, hasChanges, onSave]
    );

    return { form, canSubmit, submit };
}
