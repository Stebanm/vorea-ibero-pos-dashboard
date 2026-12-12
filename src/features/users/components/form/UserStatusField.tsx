"use client";

import { Controller, useFormContext } from "react-hook-form";

import { Switch } from "@/components";
import { messages } from "@/messages";

import type { UserFormValues } from "../../interfaces";
import { USER_ACTIVE_HINT } from "../../libs";


/**
 * Interruptor de acceso. Solo al editar: un usuario nuevo nace activo, y nadie
 * da de alta a alguien que no va a trabajar. Sin reglas: los dos valores
 * valen. La bajada cambia con el valor para decir qué pasa con el acceso, no
 * solo cómo se llama el estado.
 */
export default function UserStatusField() {
    const { control } = useFormContext<UserFormValues>();

    return (
        <Controller
            control={control}
            name="isActive"
            render={({ field }) => (
                <Switch
                    name={field.name}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    label={messages.users.form.activeLabel}
                    description={field.value ? USER_ACTIVE_HINT.on : USER_ACTIVE_HINT.off}
                />
            )}
        />
    );
}
