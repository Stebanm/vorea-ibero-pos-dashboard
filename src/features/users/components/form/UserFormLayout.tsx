"use client";

import Link from "next/link";
import * as React from "react";
import { FormProvider } from "react-hook-form";

import { GenericButton, PageHeader } from "@/components";
import { messages } from "@/messages";

import { useUserForm } from "../../hooks/use-user-form";
import type { UserFormLayoutProps } from "../../interfaces";
import { USERS_LIST_HREF, isOwnerUser } from "../../libs";
import UserAccessFields from "./UserAccessFields";
import UserContactFields from "./UserContactFields";
import UserFormSection from "./UserFormSection";
import UserPersonalFields from "./UserPersonalFields";
import UserStatusField from "./UserStatusField";
import {
    userFormActionsVariants,
    userFormCancelVariants,
    userFormFooterNoteVariants,
    userFormFooterVariants,
    userFormPageVariants,
    userFormVariants,
} from "./user-form-layout.style";


/**
 * El formulario del usuario, el mismo para crear y para editar.
 *
 * Una página con las piezas de la de productos —tarjetas con título y bajada,
 * pie de acciones aparte— pero en una sola columna: tres tarjetas cortas
 * (acceso, datos personales y contacto), el estado al final solo al editar, y
 * el pie debajo de todo.
 *
 * El estado lo lleva `useUserForm` y las tarjetas son de presentación. Entre
 * crear y editar cambian los textos, los valores con los que arranca, qué pasa
 * al guardar y si se enseña el interruptor, y todo eso llega por props.
 */
export default function UserFormLayout({
    formMessages,
    mode,
    isSelf = false,
    user,
    ...options
}: UserFormLayoutProps) {
    const { form, canSubmit, submit } = useUserForm(options);
    const sections = messages.users.form.sections;

    // El interruptor de estado es solo de la edición: un usuario nuevo nace
    // activo y ofrecerlo en el alta es una decisión que todavía no toca.
    // Tampoco sale para el dueño, que no se puede desactivar.
    const showStatus = mode === "edit" && !isOwnerUser(user);

    // En el alta el cursor entra directo al primer campo: es lo único que se
    // viene a hacer a esta pantalla. Al editar no, porque casi siempre se
    // viene a cambiar un dato concreto y el foco en otro sitio estorba.
    const { setFocus } = form;
    const focusFirstField = mode === "create";

    React.useEffect(() => {
        if (focusFirstField) setFocus("userName");
    }, [focusFirstField, setFocus]);

    return (
        <FormProvider {...form}>
            <div className={userFormPageVariants()}>
                <PageHeader
                    title={formMessages.title}
                    subtitle={formMessages.subtitle}
                    backHref={USERS_LIST_HREF}
                    backLabel={formMessages.backLabel}
                />

                {/* `noValidate`: los mensajes son los del formulario, en
                    español y pegados a su campo, no los globos del navegador. */}
                <form noValidate onSubmit={submit} className={userFormVariants()}>
                    <UserFormSection
                        title={sections.access.title}
                        hint={sections.access.hint}
                    >
                        <UserAccessFields mode={mode} isSelf={isSelf} user={user} />
                    </UserFormSection>

                    <UserFormSection
                        title={sections.personal.title}
                        hint={sections.personal.hint}
                    >
                        <UserPersonalFields />
                    </UserFormSection>

                    <UserFormSection
                        title={sections.contact.title}
                        hint={sections.contact.hint}
                    >
                        <UserContactFields />
                    </UserFormSection>

                    {showStatus && (
                        <UserFormSection
                            title={sections.status.title}
                            hint={sections.status.hint}
                        >
                            <UserStatusField />
                        </UserFormSection>
                    )}

                    <footer className={userFormFooterVariants()}>
                        <p className={userFormFooterNoteVariants()}>
                            {messages.common.forms.requiredFields}
                        </p>

                        <div className={userFormActionsVariants()}>
                            <Link href={USERS_LIST_HREF} className={userFormCancelVariants()}>
                                {messages.common.actions.cancel}
                            </Link>

                            {/* El único botón principal de la pantalla. Se
                                enciende con todo lo obligatorio lleno y válido,
                                sin otro guardado en camino y, al editar, con
                                algo que haya cambiado. */}
                            <GenericButton
                                type="submit"
                                variant="primary"
                                label={formMessages.submit}
                                disabled={!canSubmit}
                            />
                        </div>
                    </footer>
                </form>
            </div>
        </FormProvider>
    );
}
