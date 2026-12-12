// ── Dominio: alta y edición de un usuario ──────────────────────────────────
// Los campos del formulario, sus límites y las reglas que dicen si un valor
// sirve. Vive fuera de la pantalla por el mismo motivo que `category-form.ts`:
// cuando el backend valide lo mismo, las dos partes tienen que estar mirando
// los mismos números.
//
// Aquí no hay una sola clase de Tailwind ni un solo componente: es texto y
// reglas. El formulario decide cómo se pintan.

import type { RegisterOptions } from "react-hook-form";

import { formatMessage, messages } from "@/messages";

import type { UserFormValues, UserRole } from "../interfaces";
import { isOperationalRole } from "./users-const.libs";

/** Textos del módulo de usuarios. Con nombre propio: `copy` a secas no dice de dónde sale cada rótulo. Ver `@/messages`. */
const USER_COPY = messages.users;

/* -------------------------------------------------------------------------- */
/*  Reglas de validación                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Límites de los campos.
 *
 * El usuario es el rótulo con el que alguien entra al panel: corto para
 * teclearse y legible en una tabla. Los nombres y apellidos llegan hasta 30,
 * el tope del backend; el segundo nombre y el segundo apellido son opcionales
 * y comparten esos mismos topes. El correo y el teléfono no tienen mínimo: o
 * vienen completos o no vienen.
 *
 * La contraseña sigue la regla del backend: de 8 a 64 caracteres, con una
 * mayúscula, una minúscula y un número. El backend responde 1021 con la regla
 * completa, pero revisarla aquí marca el campo exacto que falla antes de
 * enviar nada.
 */
export const USER_USERNAME_LIMITS = { min: 3, max: 30 } as const;
export const USER_PASSWORD_LIMITS = { min: 8, max: 64 } as const;
export const USER_EMAIL_LIMITS = { max: 80 } as const;
export const USER_NAME_LIMITS = { min: 2, max: 30 } as const;
export const USER_PHONE_LIMITS = { min: 7, max: 15 } as const;


/**
 * Caracteres admitidos.
 *
 * El usuario es un identificador: letras sin tilde ni ñ, números y los tres
 * signos que un nombre de usuario suele llevar (`.` `_` `-`), lo mismo que
 * acepta el backend. Los nombres propios son
 * lenguaje —letras con sus tildes y su ñ, espacios, y el apóstrofo o guion de
 * "D'Angelo" o "María-Elena"—. El teléfono, sólo lo que se marca: cifras,
 * espacios y los signos `+ ( ) -`.
 */
const USERNAME_ALLOWED_CHARS = /^[a-zA-Z0-9._-]+$/;
const NAME_ALLOWED_CHARS = /^[\p{L} '’-]+$/u;
const PHONE_ALLOWED_CHARS = /^[\p{N} +()\-]+$/u;

/** La comprobación mínima de correo: algo@algo.algo */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

/**
 * Fecha de hoy en el formato del campo (`YYYY-MM-DD`), en hora local.
 *
 * Se calcula por función y no como constante de módulo: las reglas se evalúan
 * durante toda la vida de la pestaña, y una fecha nacida a medianoche no debe
 * quedar grabada hasta que la pestaña se cierre.
 */
const todayISO = (): string => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
};


type FieldRules<K extends keyof UserFormValues> = RegisterOptions<
    UserFormValues,
    K
>;


/*
 * Las reglas de la contraseña las comparten el alta, donde es obligatoria, y
 * la edición, donde vacía significa «no la cambies».
 */

const PASSWORD_MAX_RULE = {
    value: USER_PASSWORD_LIMITS.max,
    message: formatMessage(USER_COPY.validation.passwordMax, {
        max: USER_PASSWORD_LIMITS.max,
    }),
};

// Sin recortar: los espacios cuentan como parte de la contraseña, y así es
// como la valida el backend.
const PASSWORD_STRENGTH_RULES = {
    length: (value: string) =>
        value.length >= USER_PASSWORD_LIMITS.min ||
        formatMessage(USER_COPY.validation.passwordMin, {
            min: USER_PASSWORD_LIMITS.min,
        }),

    mix: (value: string) =>
        (/[A-Z]/.test(value) && /[a-z]/.test(value) && /[0-9]/.test(value)) ||
        USER_COPY.validation.passwordMix,
};

/**
 * Reglas de cada campo, en el formato que espera react-hook-form.
 *
 * Los mensajes dicen qué falta y qué hacer. "Campo obligatorio" no es un
 * mensaje de error, es una etiqueta.
 *
 * La unicidad del usuario no está aquí: depende del resto de usuarios, que el
 * formulario no conoce. La comprueba el backend al guardar.
 */
export const USER_FORM_RULES = {
    userName: {
        required: USER_COPY.validation.userNameRequired,
        maxLength: {
            value: USER_USERNAME_LIMITS.max,
            message: formatMessage(USER_COPY.validation.userNameMax, {
                max: USER_USERNAME_LIMITS.max,
            }),
        },

        // Las comprobaciones van en un objeto y no en funciones sueltas: son
        // reglas con nombre, y react-hook-form las mezcla por clave si alguna
        // pantalla necesita sumar otra.
        validate: {
            length: (value: string) =>
                value.trim().length >= USER_USERNAME_LIMITS.min ||
                formatMessage(USER_COPY.validation.userNameMin, {
                    min: USER_USERNAME_LIMITS.min,
                }),

            charset: (value: string) =>
                value.trim().length === 0 ||
                USERNAME_ALLOWED_CHARS.test(value.trim()) ||
                USER_COPY.validation.userNameChars,
        },
    } satisfies FieldRules<"userName">,

    password: {
        required: USER_COPY.validation.passwordRequired,
        maxLength: PASSWORD_MAX_RULE,
        validate: PASSWORD_STRENGTH_RULES,
    } satisfies FieldRules<"password">,

    // La misma contraseña al editar, pero opcional: vacía significa «no la
    // cambies». `deps` revalida la actual, que pasa a ser obligatoria en
    // cuanto se escribe una nueva.
    newPassword: {
        maxLength: PASSWORD_MAX_RULE,
        validate: {
            length: (value: string) => value.length === 0 || PASSWORD_STRENGTH_RULES.length(value),
            mix: (value: string) => value.length === 0 || PASSWORD_STRENGTH_RULES.mix(value),
        },
        deps: ["currentPassword"],
    } satisfies FieldRules<"password">,

    // Sin mínimo ni mezcla de caracteres: si no coincide con la guardada, el
    // backend lo dice (1033), y una contraseña vieja puede no cumplir las reglas
    // de hoy. Solo lleva el tope, porque el backend la rechaza con un 1000
    // genérico si pasa de ese largo.
    currentPassword: {
        maxLength: PASSWORD_MAX_RULE,
        validate: {
            required: (value: string, values: UserFormValues) =>
                values.password.length === 0 ||
                value.length > 0 ||
                USER_COPY.validation.currentPasswordRequired,
        },
    } satisfies FieldRules<"currentPassword">,

    email: {
        maxLength: {
            value: USER_EMAIL_LIMITS.max,
            message: formatMessage(USER_COPY.validation.emailMax, {
                max: USER_EMAIL_LIMITS.max,
            }),
        },

        validate: {
            // Vacío sí vale —el campo es opcional—; a medias, no.
            format: (value: string) =>
                value.trim().length === 0 ||
                EMAIL_PATTERN.test(value.trim()) ||
                USER_COPY.validation.emailFormat,
        },
    } satisfies FieldRules<"email">,

    firstName: {
        required: USER_COPY.validation.firstNameRequired,
        maxLength: {
            value: USER_NAME_LIMITS.max,
            message: formatMessage(USER_COPY.validation.nameMax, {
                max: USER_NAME_LIMITS.max,
            }),
        },

        validate: {
            length: (value: string) =>
                value.trim().length >= USER_NAME_LIMITS.min ||
                formatMessage(USER_COPY.validation.nameMin, {
                    min: USER_NAME_LIMITS.min,
                }),

            charset: (value: string) =>
                value.trim().length === 0 ||
                NAME_ALLOWED_CHARS.test(value.trim()) ||
                USER_COPY.validation.nameChars,
        },
    } satisfies FieldRules<"firstName">,

    secondName: {
        maxLength: {
            value: USER_NAME_LIMITS.max,
            message: formatMessage(USER_COPY.validation.nameMax, {
                max: USER_NAME_LIMITS.max,
            }),
        },

        validate: {
            length: (value: string) =>
                value.trim().length === 0 ||
                value.trim().length >= USER_NAME_LIMITS.min ||
                formatMessage(USER_COPY.validation.nameOptionalMin, {
                    min: USER_NAME_LIMITS.min,
                }),

            charset: (value: string) =>
                value.trim().length === 0 ||
                NAME_ALLOWED_CHARS.test(value.trim()) ||
                USER_COPY.validation.nameChars,
        },
    } satisfies FieldRules<"secondName">,

    firstLastName: {
        required: USER_COPY.validation.firstLastNameRequired,
        maxLength: {
            value: USER_NAME_LIMITS.max,
            message: formatMessage(USER_COPY.validation.nameMax, {
                max: USER_NAME_LIMITS.max,
            }),
        },

        validate: {
            length: (value: string) =>
                value.trim().length >= USER_NAME_LIMITS.min ||
                formatMessage(USER_COPY.validation.nameMin, {
                    min: USER_NAME_LIMITS.min,
                }),

            charset: (value: string) =>
                value.trim().length === 0 ||
                NAME_ALLOWED_CHARS.test(value.trim()) ||
                USER_COPY.validation.nameChars,
        },
    } satisfies FieldRules<"firstLastName">,

    secondLastName: {
        maxLength: {
            value: USER_NAME_LIMITS.max,
            message: formatMessage(USER_COPY.validation.nameMax, {
                max: USER_NAME_LIMITS.max,
            }),
        },

        validate: {
            length: (value: string) =>
                value.trim().length === 0 ||
                value.trim().length >= USER_NAME_LIMITS.min ||
                formatMessage(USER_COPY.validation.nameOptionalMin, {
                    min: USER_NAME_LIMITS.min,
                }),

            charset: (value: string) =>
                value.trim().length === 0 ||
                NAME_ALLOWED_CHARS.test(value.trim()) ||
                USER_COPY.validation.nameChars,
        },
    } satisfies FieldRules<"secondLastName">,

    birthDate: {
        required: USER_COPY.validation.birthDateRequired,
        maxLength: { value: 10, message: USER_COPY.validation.birthDateFormat },

        validate: {
            format: (value: string) =>
                value.trim().length === 0 ||
                /^\d{4}-\d{2}-\d{2}$/.test(value.trim()) ||
                USER_COPY.validation.birthDateFormat,

            notFuture: (value: string) =>
                value.trim().length === 0 ||
                value.trim() <= todayISO() ||
                USER_COPY.validation.birthDateFuture,
        },
    } satisfies FieldRules<"birthDate">,

    sex: {
        required: USER_COPY.validation.sexRequired,
    } satisfies FieldRules<"sex">,

    role: {
        required: USER_COPY.validation.roleRequired,
    } satisfies FieldRules<"role">,

    // Solo se monta con un rol operativo, así que siempre que exista es
    // obligatoria.
    branchId: {
        required: USER_COPY.validation.branchRequired,
    } satisfies FieldRules<"branchId">,

    phone: {
        maxLength: {
            value: USER_PHONE_LIMITS.max,
            message: formatMessage(USER_COPY.validation.phoneMax, {
                max: USER_PHONE_LIMITS.max,
            }),
        },

        validate: {
            length: (value: string) =>
                value.trim().length === 0 ||
                value.trim().length >= USER_PHONE_LIMITS.min ||
                formatMessage(USER_COPY.validation.phoneMin, {
                    min: USER_PHONE_LIMITS.min,
                }),

            charset: (value: string) =>
                value.trim().length === 0 ||
                PHONE_ALLOWED_CHARS.test(value.trim()) ||
                USER_COPY.validation.phoneChars,
        },
    } satisfies FieldRules<"phone">,
} as const;


/* -------------------------------------------------------------------------- */
/*  Cambios respecto a lo guardado                                             */
/* -------------------------------------------------------------------------- */

/**
 * ¿Lo que hay en el formulario difiere de lo que tenía al abrirse?
 *
 * Es lo que decide si "Guardar cambios" está disponible al editar: sin ningún
 * cambio, el botón manda una petición que deja todo exactamente igual. Se
 * compara contra los valores con los que arrancó y no contra el usuario de la
 * caché, que puede refrescarse mientras alguien edita.
 *
 * Se compara **recortado**, y no con el `isDirty` de react-hook-form, porque
 * ese marca sucio el formulario en cuanto se escribe un espacio al final del
 * nombre — un cambio que el mapper elimina antes de enviarlo y que por tanto no
 * cambia nada. Basta con que difiera un campo: no hay que tocarlos todos.
 */
export function hasUserChanges(
    values: UserFormValues,
    initial: UserFormValues
): boolean {
    return (
        values.userName.trim() !== initial.userName.trim() ||
        values.email.trim() !== initial.email.trim() ||
        values.firstName.trim() !== initial.firstName.trim() ||
        values.secondName.trim() !== initial.secondName.trim() ||
        values.firstLastName.trim() !== initial.firstLastName.trim() ||
        values.secondLastName.trim() !== initial.secondLastName.trim() ||
        values.birthDate !== initial.birthDate ||
        values.sex !== initial.sex ||
        values.phone.trim() !== initial.phone.trim() ||
        hasAssignmentChanges(values, initial) ||
        // Una contraseña escrita ya es un cambio: la guardada no se conoce,
        // así que no hay con qué compararla.
        values.password.length > 0 ||
        values.isActive !== initial.isActive
    );
}


/**
 * ¿Cambió el rol o, con un rol operativo, la sucursal?
 *
 * Con un rol administrativo la sucursal no cuenta: el campo está escondido y
 * lo que quede en él no se manda. Lo comparten el botón de guardar y el
 * mapper, así lo que enciende el botón es justo lo que se envía.
 */
export function hasAssignmentChanges(
    values: UserFormValues,
    initial: UserFormValues
): boolean {
    return (
        values.role !== initial.role ||
        (isOperationalRole(values.role) && values.branchId !== initial.branchId)
    );
}

/* -------------------------------------------------------------------------- */
/*  Textos                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Ayuda del campo usuario, con sus límites ya dentro.
 *
 * Es el único campo que la lleva: es un identificador con reglas propias y
 * conviene decirlas antes de que fallen. Los nombres no la necesitan; el
 * `maxLength` corta al llegar al tope y el mínimo aparece en el error. Los
 * números salen de las constantes de arriba, así el texto y la regla no
 * pueden discrepar.
 */
export const USER_NAME_HINT = formatMessage(USER_COPY.form.userName.helper, {
    min: USER_USERNAME_LIMITS.min,
    max: USER_USERNAME_LIMITS.max,
});


/** Ayuda del campo contraseña, con su mínimo ya dentro. */
export const USER_PASSWORD_HINT = formatMessage(USER_COPY.form.password.helper, {
    min: USER_PASSWORD_LIMITS.min,
});


/** La misma ayuda al editar, donde además hay que decir que se puede dejar vacía. */
export const USER_NEW_PASSWORD_HINT = formatMessage(USER_COPY.form.newPassword.helper, {
    min: USER_PASSWORD_LIMITS.min,
});


/**
 * Qué puede hacer cada rol, para la frase bajo el selector.
 *
 * `Record` sobre `UserRole` a propósito: al sumar un rol al catálogo, esto no
 * compila hasta que tenga su frase.
 */
export const USER_ROLE_HINTS: Record<UserRole, string> = {
    Administrador: USER_COPY.form.roleHints.Administrador,
    Cajero: USER_COPY.form.roleHints.Cajero,
    Mesero: USER_COPY.form.roleHints.Mesero,
    Cocina: USER_COPY.form.roleHints.Cocina,
};

/** La frase del rol elegido, o la invitación a elegir uno. */
export const getUserRoleHint = (role: UserRole | ""): string =>
    role === "" ? USER_COPY.form.roleHints.none : USER_ROLE_HINTS[role];


/** Aviso del interruptor. Explica qué pasa con el acceso al desactivar. */
export const USER_ACTIVE_HINT = USER_COPY.form.activeHint;
