"use client";

import { Controller, useFormContext } from "react-hook-form";

import { TextField } from "@/components";
import { messages } from "@/messages";

import type { UserFormValues } from "../../interfaces";
import { USER_EMAIL_LIMITS, USER_FORM_RULES, USER_PHONE_LIMITS } from "../../libs";
import { userFieldsGridVariants, userFieldsetVariants } from "./user-form-fields.style";


/**
 * Correo y teléfono. Los dos son opcionales y lo dice la bajada de la
 * tarjeta, una vez, en lugar de un «Opcional.» bajo cada uno.
 */
export default function UserContactFields() {
    const formCopy = messages.users.form;
    const { control } = useFormContext<UserFormValues>();

    return (
        <fieldset className={userFieldsetVariants()}>
            <legend className="sr-only">{formCopy.sections.contact.legend}</legend>

            <div className={userFieldsGridVariants()}>
                <Controller
                    control={control}
                    name="email"
                    rules={USER_FORM_RULES.email}
                    render={({ field, fieldState }) => (
                        <TextField
                            {...field}
                            type="email"
                            label={formCopy.email.label}
                            error={fieldState.error?.message ?? false}
                            placeholder={formCopy.email.placeholder}
                            maxLength={USER_EMAIL_LIMITS.max}
                            autoComplete="off"
                            spellCheck={false}
                        />
                    )}
                />

                <Controller
                    control={control}
                    name="phone"
                    rules={USER_FORM_RULES.phone}
                    render={({ field, fieldState }) => (
                        <TextField
                            {...field}
                            type="tel"
                            inputMode="tel"
                            label={formCopy.phone.label}
                            error={fieldState.error?.message ?? false}
                            placeholder={formCopy.phone.placeholder}
                            maxLength={USER_PHONE_LIMITS.max}
                            autoComplete="off"
                        />
                    )}
                />
            </div>
        </fieldset>
    );
}
