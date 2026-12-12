"use client";

import { Controller, useFormContext, useWatch } from "react-hook-form";

import { InputSelector, TextField } from "@/components";
import { useBranches } from "@/features/auth/hooks";
import { messages } from "@/messages";

import type { UserFormMode, UserFormValues, UserList } from "../../interfaces";
import {
    USER_FORM_RULES,
    USER_NAME_HINT,
    USER_NEW_PASSWORD_HINT,
    USER_PASSWORD_HINT,
    USER_PASSWORD_LIMITS,
    USER_USERNAME_LIMITS,
    getUserRoleHint,
    getUserRoleOptions,
    isOperationalRole,
    isOwnerUser,
} from "../../libs";
import { userFieldsGridVariants, userFieldsetVariants } from "./user-form-fields.style";


interface UserAccessFieldsProps {
    mode: UserFormMode;
    /** Si se edita la cuenta propia: cambiar la contraseña pide la actual. */
    isSelf: boolean;
    /** El usuario que se edita; en el alta no hay. */
    user?: UserList | undefined;
}


/**
 * Usuario, contraseña, rol y sucursal: con qué entra la persona al panel, qué
 * puede hacer dentro y dónde.
 *
 * La ayuda del rol no es fija: dice lo que puede hacer el rol elegido. Una
 * frase como «define el alcance» obliga a adivinar; «abre y cierra la caja,
 * cobra y sigue las órdenes» deja decidir sin salir del formulario.
 *
 * La sucursal aparece cuando el rol trabaja en una (cajero, mesero, cocina):
 * el backend la exige ahí y la rechaza para un administrador, que ve todo el
 * negocio. Va junto al rol porque depende de él, y al editar se cambian juntos.
 *
 * La contraseña es obligatoria en el alta. Al editar es la nueva y se puede
 * dejar vacía; en la cuenta propia se suma la actual, que el backend pide para
 * cambiarla.
 */
export default function UserAccessFields({ mode, isSelf, user }: UserAccessFieldsProps) {
    const formCopy = messages.users.form;
    const { control, formState } = useFormContext<UserFormValues>();

    const role = useWatch({ control, name: "role" });

    // El mismo catálogo del navbar, con su misma caché. Quien llega a esta
    // pantalla es dueño o administrador, que son los que pueden elegir
    // sucursal, así que la lista siempre se pide.
    const { data: branches, isLoading: isLoadingBranches } = useBranches();
    const branchOptions = branches.map((branch) => ({ value: branch.id, label: branch.name }));

    const isCreating = mode === "create";
    const showBranch = isOperationalRole(role);
    const showCurrentPassword = !isCreating && isSelf;
    const isOwner = isOwnerUser(user);

    // Se ofrecen cajero y administrador. El rol con el que se abrió el
    // formulario se suma si no es uno de esos dos, para que editar a alguien
    // de cocina no muestre el selector vacío.
    const roleOptions = getUserRoleOptions(formState.defaultValues?.role);

    return (
        <fieldset className={userFieldsetVariants()}>
            <legend className="sr-only">{formCopy.sections.access.legend}</legend>

            <div className={userFieldsGridVariants()}>
                <Controller
                    control={control}
                    name="userName"
                    rules={USER_FORM_RULES.userName}
                    render={({ field, fieldState }) => (
                        <TextField
                            {...field}
                            label={formCopy.userName.label}
                            required
                            error={fieldState.error?.message ?? false}
                            placeholder={formCopy.userName.placeholder}
                            helperText={USER_NAME_HINT}
                            maxLength={USER_USERNAME_LIMITS.max}
                            autoComplete="off"
                            autoCapitalize="none"
                            spellCheck={false}
                        />
                    )}
                />

                {showCurrentPassword && (
                    <Controller
                        control={control}
                        name="currentPassword"
                        rules={USER_FORM_RULES.currentPassword}
                        render={({ field, fieldState }) => (
                            <TextField
                                {...field}
                                type="password"
                                label={formCopy.currentPassword.label}
                                error={fieldState.error?.message ?? false}
                                placeholder={formCopy.currentPassword.placeholder}
                                helperText={formCopy.currentPassword.helper}
                                maxLength={USER_PASSWORD_LIMITS.max}
                                autoComplete="current-password"
                            />
                        )}
                    />
                )}

                {/* El mismo campo en los dos modos: obligatorio al crear y,
                    al editar, vacío significa «no la cambies». */}
                <Controller
                    control={control}
                    name="password"
                    rules={isCreating ? USER_FORM_RULES.password : USER_FORM_RULES.newPassword}
                    render={({ field, fieldState }) => (
                        <TextField
                            {...field}
                            type="password"
                            label={isCreating ? formCopy.password.label : formCopy.newPassword.label}
                            required={isCreating}
                            error={fieldState.error?.message ?? false}
                            placeholder={isCreating ? formCopy.password.placeholder : formCopy.newPassword.placeholder}
                            helperText={isCreating ? USER_PASSWORD_HINT : USER_NEW_PASSWORD_HINT}
                            maxLength={USER_PASSWORD_LIMITS.max}
                            // `new-password`: es la de otra persona, y el
                            // navegador no debe ofrecer la de quien edita.
                            autoComplete="new-password"
                        />
                    )}
                />

                {/* El dueño es único en el negocio: ve su rol, sin poder cambiarlo. */}
                <Controller
                    control={control}
                    name="role"
                    rules={USER_FORM_RULES.role}
                    render={({ field, fieldState }) => (
                        <InputSelector
                            {...field}
                            label={formCopy.role.label}
                            required
                            error={fieldState.error?.message ?? false}
                            placeholder={formCopy.role.placeholder}
                            helperText={isOwner ? formCopy.role.lockedHelper : getUserRoleHint(role)}
                            options={roleOptions}
                            disabled={isOwner}
                            clearable={false}
                        />
                    )}
                />

                {/* Al desmontarse con un rol administrativo, react-hook-form
                    deja de validarla; el valor elegido se queda en el
                    formulario y el mapper no lo manda. */}
                {showBranch && (
                    <Controller
                        control={control}
                        name="branchId"
                        rules={USER_FORM_RULES.branchId}
                        render={({ field, fieldState }) => (
                            <InputSelector
                                {...field}
                                label={formCopy.branch.label}
                                required
                                error={fieldState.error?.message ?? false}
                                placeholder={formCopy.branch.placeholder}
                                helperText={formCopy.branch.helper}
                                emptyMessage={formCopy.branch.empty}
                                options={branchOptions}
                                disabled={isLoadingBranches}
                                clearable={false}
                            />
                        )}
                    />
                )}
            </div>
        </fieldset>
    );
}
