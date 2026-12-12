import type { BadgeTone, RoleCode } from "@/interfaces";
import { messages } from "@/messages";

import { UserFormValues, UserRole, UserSex } from "../interfaces";

/** Textos del módulo de usuarios. Con nombre propio: `copy` a secas no dice de dónde sale cada rótulo. Ver `@/messages`. */
const USER_COPY = messages.users;


/**
 * Marca de posición de un dato vacío.
 *
 * Una raya y no una celda en blanco: el hueco vacío se lee como un fallo de
 * carga, la raya dice "aquí no hay nada y es correcto".
 */
export const EMPTY_VALUE = "-";


/* -------------------------------------------------------------------------- */
/*  Sexo                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Valores que publica el backend.
 *
 * Se conservan tal cual porque son la clave de la tabla de rótulos: cambiar el
 * valor sin cambiar el rótulo —o al revés— es exactamente el desajuste que
 * `satisfies` se encarga de impedir.
 */
export const USER_SEX_VALUES = ["FEMALE", "MALE"] as const satisfies readonly UserSex[];

/** Rótulos legibles de cada valor, en el orden en que se leen. */
export const USER_SEX_LABELS: Record<UserSex, string> = USER_COPY.sexLabels;

/**
 * Opciones del selector.
 *
 * Se declara como constante de módulo —y no como literal en el JSX— porque el
 * selector memoiza su lista por identidad: un array nuevo en cada render la
 * recalcularía entera en cada tecla del buscador de al lado.
 */
export const USER_SEX_OPTIONS: {
    value: UserSex;
    label: string;
}[] = USER_SEX_VALUES.map((value) => ({
    value,
    label: USER_SEX_LABELS[value],
}));


/* -------------------------------------------------------------------------- */
/*  Rol                                                                        */
/* -------------------------------------------------------------------------- */

/**
 * Roles que publica el backend, en el orden en que se leen.
 *
 * Son los que el formulario sabe nombrar y explicar, no todo el catálogo
 * `GET rol`: de él solo se toma el `rolId` al crear. Los valores son los
 * `rolName` tal cual los responde el servidor —«Cajero», no `CAJERO»—.
 */
export const USER_ROLE_VALUES = [
    "Cajero",
    "Administrador",
    "Mesero",
    "Cocina",
] as const satisfies readonly UserRole[];

/** Rótulos legibles de cada rol, en el mismo orden que se leen. */
export const USER_ROLE_LABELS: Record<UserRole, string> = USER_COPY.roles;


/**
 * El código de cada rol, que es como se busca en el catálogo `GET rol`.
 *
 * Se busca por código y no por nombre porque el código es el contrato —el
 * mismo que devuelve el login— y el nombre es un texto que el backend puede
 * corregir sin avisar.
 */
export const USER_ROLE_CODES: Record<UserRole, RoleCode> = {
    Cajero: "CASHIER",
    Administrador: "ADMIN",
    Mesero: "WAITER",
    Cocina: "KITCHEN",
};


/**
 * Roles que trabajan en una sucursal. Son los que el backend llama
 * operativos: les exige sucursal (1028), y a los administrativos se la
 * rechaza (1027).
 */
const OPERATIONAL_ROLE_CODES: readonly RoleCode[] = ["SUPERVISOR", "CASHIER", "WAITER", "KITCHEN"];

/** ¿El rol elegido necesita sucursal? Sin rol elegido, todavía no. */
export const isOperationalRole = (role: UserRole | ""): boolean =>
    role !== "" && OPERATIONAL_ROLE_CODES.includes(USER_ROLE_CODES[role]);

/** El dueño es único en el negocio: ni cambia de rol ni se desactiva. */
export const isOwnerUser = (user: { rolCode: string } | undefined): boolean =>
    user?.rolCode === ("OWNER" satisfies RoleCode);

/**
 * Roles que se pueden asignar desde el formulario.
 *
 * Por ahora solo cajero y administrador: mesero y cocina siguen en el catálogo
 * porque hay usuarios que ya los tienen y la tabla y la edición los nombran,
 * pero no se ofrecen al crear ni al cambiar de rol.
 */
export const USER_ROLE_ASSIGNABLE = [
    "Cajero",
    "Administrador",
] as const satisfies readonly UserRole[];


type UserRoleOption = { value: string; label: string };

const toRoleOption = (value: UserRole): UserRoleOption => ({
    value,
    label: USER_ROLE_LABELS[value],
});


/**
 * Opciones del selector.
 *
 * Constante de módulo por el mismo motivo que las del sexo: el selector
 * memoiza su lista por identidad.
 */
export const USER_ROLE_OPTIONS: UserRoleOption[] = USER_ROLE_ASSIGNABLE.map(toRoleOption);


/**
 * La lista para cada rol que no se asigna, con ese rol al final.
 *
 * Al editar a alguien que ya es mesero o cocina, su rol tiene que seguir en
 * la lista: sin él, el selector abriría vacío y parecería que no tiene rol.
 * Se arman de una vez aquí, y no al pintar, para que cada lista conserve su
 * identidad entre renders.
 */
const USER_ROLE_OPTIONS_WITH_CURRENT = Object.fromEntries(
    USER_ROLE_VALUES.map((role) => [
        role,
        (USER_ROLE_ASSIGNABLE as readonly UserRole[]).includes(role)
            ? USER_ROLE_OPTIONS
            : [...USER_ROLE_OPTIONS, toRoleOption(role)],
    ])
) as Record<UserRole, UserRoleOption[]>;


/** Las opciones del selector, sumando el rol que ya tenía si no es asignable. */
export const getUserRoleOptions = (currentRole: UserRole | "" | undefined): UserRoleOption[] => {
    if (!currentRole) return USER_ROLE_OPTIONS;

    // El backend puede mandar un rol fuera del catálogo, como el del dueño: se
    // suma con su propio nombre para que el selector pueda mostrarlo.
    return USER_ROLE_OPTIONS_WITH_CURRENT[currentRole]
        ?? [...USER_ROLE_OPTIONS, { value: currentRole, label: currentRole }];
};


/* -------------------------------------------------------------------------- */
/*  Filtro por estado                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Valores del filtro de estado.
 *
 * `all` es un valor de verdad y no la ausencia de filtro: el selector siempre
 * tiene algo elegido, y "Todos" es una opción tan explícita como las otras dos.
 */
export const USER_STATUS_FILTERS = ["all", "active", "inactive"] as const;

export type UserStatusFilter = (typeof USER_STATUS_FILTERS)[number];

/*
 * Se declara con `satisfies` y no con una anotación de tipo para que conserve
 * su tipo literal (`"all"`, no `UserStatusFilter`): comparar contra esta
 * constante **descarta** `"all"` del resto de ramas, que es lo que permite
 * indexar los rótulos de estado sin un `as` de por medio.
 */
export const DEFAULT_USER_STATUS_FILTER = "all" satisfies UserStatusFilter;


/**
 * Qué valor de `isActive` exige cada opción del filtro.
 *
 * El estado laboral es un booleano, pero el filtro tiene **tres** posiciones:
 * sí, no, y "me da igual". Traducirlo a una tabla de correspondencias lo
 * vuelve declarativo: `null` significa "no filtra".
 */
export const USER_STATUS_TO_IS_ACTIVE: Record<
    UserStatusFilter,
    boolean | null
> = {
    all: null,
    active: true,
    inactive: false,
};


/* -------------------------------------------------------------------------- */
/*  Presentación del estado                                                    */
/* -------------------------------------------------------------------------- */
// El rótulo y el tono se resuelven aquí y no en la tabla para que cualquier
// vista que muestre un usuario lo pinte igual.

export const USER_STATUS_LABELS = USER_COPY.status;

/** Los mismos estados en plural y minúscula, para meterlos dentro de una frase. */
export const USER_STATUS_PLURAL_LABELS = USER_COPY.statusPlural;

export const USER_STATUS_TONES: Record<
    keyof typeof USER_STATUS_LABELS,
    BadgeTone
> = {
    active: "success",
    inactive: "neutral",
};


/**
 * Opciones del selector, en el orden en que se leen.
 */
export const USER_STATUS_OPTIONS: {
    value: UserStatusFilter;
    label: string;
}[] = [
        { value: "all", label: USER_COPY.toolbar.allStatuses },
        { value: "active", label: USER_STATUS_LABELS.active },
        { value: "inactive", label: USER_STATUS_LABELS.inactive },
    ];


/* -------------------------------------------------------------------------- */
/*  Formulario                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * El alta parte de esta plantilla.
 *
 * `sex`, `role` y `branchId` arrancan en cadena vacía —nadie ha elegido nada—
 * y el interruptor, en `true`: todo usuario nuevo nace activo.
 */
export const EMPTY_USER_FORM_VALUES: UserFormValues = {
    userName: "",
    password: "",
    currentPassword: "",
    email: "",
    firstName: "",
    secondName: "",
    firstLastName: "",
    secondLastName: "",
    birthDate: "",
    role: "",
    branchId: "",
    sex: "",
    phone: "",
    isActive: true,
};