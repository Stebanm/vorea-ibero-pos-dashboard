"use client";

import { Controller, useFormContext } from "react-hook-form";

import { InputSelector, TextField } from "@/components";
import { messages } from "@/messages";

import type { UserFormValues } from "../../interfaces";
import { USER_FORM_RULES, USER_NAME_LIMITS, USER_SEX_OPTIONS } from "../../libs";
import { userFieldsGridVariants, userFieldsetVariants } from "./user-form-fields.style";


/** Los cuatro campos de texto del nombre, en el orden en que se leen. */
const NAME_FIELDS = [
    { name: "firstName", required: true },
    { name: "secondName", required: false },
    { name: "firstLastName", required: true },
    { name: "secondLastName", required: false },
] as const;


/**
 * Nombres, apellidos, fecha de nacimiento y sexo.
 *
 * Sin ayuda bajo cada campo: la bajada de la tarjeta ya dice que van como en
 * el documento, el asterisco marca los obligatorios y `maxLength` corta al
 * llegar al tope. Repetir «Entre 2 y 40 caracteres» seis veces era ruido que
 * empujaba los errores, que sí importan, fuera de la vista.
 */
export default function UserPersonalFields() {
    const formCopy = messages.users.form;
    const { control } = useFormContext<UserFormValues>();

    return (
        <fieldset className={userFieldsetVariants()}>
            <legend className="sr-only">{formCopy.sections.personal.legend}</legend>

            <div className={userFieldsGridVariants()}>
                {NAME_FIELDS.map(({ name, required }) => (
                    <Controller
                        key={name}
                        control={control}
                        name={name}
                        rules={USER_FORM_RULES[name]}
                        render={({ field, fieldState }) => (
                            <TextField
                                {...field}
                                label={formCopy[name].label}
                                required={required}
                                error={fieldState.error?.message ?? false}
                                placeholder={formCopy[name].placeholder}
                                maxLength={USER_NAME_LIMITS.max}
                                autoComplete="off"
                            />
                        )}
                    />
                ))}

                <Controller
                    control={control}
                    name="birthDate"
                    rules={USER_FORM_RULES.birthDate}
                    render={({ field, fieldState }) => (
                        <TextField
                            {...field}
                            type="date"
                            label={formCopy.birthDate.label}
                            required
                            error={fieldState.error?.message ?? false}
                            autoComplete="off"
                        />
                    )}
                />

                <Controller
                    control={control}
                    name="sex"
                    rules={USER_FORM_RULES.sex}
                    render={({ field, fieldState }) => (
                        <InputSelector
                            {...field}
                            label={formCopy.sex.label}
                            required
                            error={fieldState.error?.message ?? false}
                            placeholder={formCopy.sex.placeholder}
                            options={USER_SEX_OPTIONS}
                            clearable={false}
                        />
                    )}
                />
            </div>
        </fieldset>
    );
}
