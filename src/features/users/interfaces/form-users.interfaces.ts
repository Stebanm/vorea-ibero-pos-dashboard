import type { UserList, UserRole, UserSex } from "./users.interfaces";

/**
 * Valores del formulario de usuario
 *
 * **Un solo tipo para el alta y para la edición.** Los dos modos comparten
 * campos, reglas y mensajes; lo único que cambia es si el interruptor de estado
 * se enseña o no, y eso es una decisión de pintado, no de datos.
 *
 * Todos los campos son obligatorios, y eso no es un descuido: react-hook-form
 * alimenta con esto controles **controlados**, y un control controlado necesita
 * un valor concreto en cada render. Declarar `email?: string` hace que el
 * `<TextField value={...}>` reciba `string | undefined`, que React interpreta
 * como "este campo pasa a ser no controlado" — el aviso clásico de *"a component
 * is changing a controlled input to be uncontrolled"*, con el cursor saltando al
 * final del texto al escribir.
 *
 * La ausencia se representa con el **valor vacío** del tipo, no quitando la
 * propiedad: `""` para el texto, `""` para el sexo antes de elegir, `true` para
 * el estado inicial. Convertir eso en lo que espera la API —donde un correo
 * vacío sí se omite— es trabajo de `toCreateUserParams` y
 * `toUpdateUserParams`, en la frontera.
 */
export interface UserFormValues {
    userName: string;
    /**
     * En el alta es la contraseña con la que entrará. Al editar es la nueva y
     * es opcional: vacía no se cambia, y escrita viaja aparte, a
     * `PATCH user/password`.
     */
    password: string;
    /**
     * Solo al editar la cuenta propia: el backend pide la actual para cambiar
     * la de uno mismo. En los demás casos queda vacía y no viaja.
     */
    currentPassword: string;
    /** Cadena vacía = no hay correo. */
    email: string;
    firstName: string;
    /** Cadena vacía = no tiene segundo nombre. */
    secondName: string;
    firstLastName: string;
    /** Cadena vacía = no tiene segundo apellido. */
    secondLastName: string;
    /** `YYYY-MM-DD`, el formato que acepta el `<input type="date">`. */
    birthDate: string;
    /**
     * Cadena vacía hasta elegir una opción.
     *
     * Se limita a las opciones del catálogo —y no se acepta cualquier string,
     * a diferencia del `sex`— porque el backend publica *cada* sexo pero solo
     * los `rolName` que el negocio conoce. Si un usuario trae un rol fuera de
     * la lista, el selector abre vacío y hay que ampliar `USER_ROLE_VALUES`.
     */
    role: UserRole | "";
    /**
     * Cadena vacía hasta elegir una. Solo cuenta con un rol operativo: con uno
     * administrativo el campo no se enseña y la sucursal no viaja.
     */
    branchId: string;
    /** Cadena vacía hasta elegir una opción. */
    sex: UserSex | "";
    /** Cadena vacía = no tiene teléfono. */
    phone: string;
    isActive: boolean;
}

/**
 * Lo que el formulario necesita saber de quien lo usa.
 *
 * No sabe si está creando o editando: recibe con qué valores arranca y qué
 * hacer al guardar, igual que el de productos.
 */
export interface UserFormOptions {
    defaultValues: UserFormValues;
    /** Recibe el formulario entero, ya validado. */
    onSave: (values: UserFormValues) => void;
    /** Mientras sea `true`, el botón de guardar se bloquea. */
    isSaving: boolean;
    /**
     * Bloquea el botón mientras el formulario siga como empezó. Lo usa la
     * edición: guardar sin cambios manda una petición que deja todo igual.
     */
    requireChanges?: boolean | undefined;
}


/**
 * Los textos que cambian entre crear y editar. Tienen la forma de los bloques
 * `create` y `edit` de `messages.users`, así la pantalla los pasa tal cual.
 */
export interface UserFormMessages {
    title: string;
    subtitle: string;
    backLabel: string;
    submit: string;
}


/**
 * Qué está haciendo el formulario.
 *
 * El alta pide la contraseña y la sucursal; la edición enseña el interruptor
 * de estado, porque un usuario nuevo nace activo. Lo demás es igual.
 */
export type UserFormMode = "create" | "edit";


export interface UserFormLayoutProps extends UserFormOptions {
    formMessages: UserFormMessages;
    mode: UserFormMode;
    /**
     * Si quien edita es el mismo usuario. Cambiar la contraseña propia pide la
     * actual; la de otra persona, no.
     */
    isSelf?: boolean | undefined;
    /** El usuario que se edita; en el alta no hay. */
    user?: UserList | undefined;
}
