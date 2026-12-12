import type {
    CreateUserParams,
    UserFormValues,
    UserList,
    UserListApiResponse,
    UserRol,
    UserRolApiResponse,
    UserRole,
    UserSex,
    UpdateUserParams,
    UserEditPlan,
} from "../interfaces";
import { hasAssignmentChanges, isOperationalRole } from "../libs";


/**
 * Traductores entre el backend y el dominio
 *
 * Frontera de una sola dirección: lo que entra tiene la forma que decidió el
 * backend, lo que sale tiene la forma con la que quiere trabajar la aplicación.
 * Todo lo que hay más adentro —caché, pantallas, tabla, formulario— ve
 * `UserList` y sólo `UserList`.
 *
 * El trabajo concreto es **normalizar ausencias**: convertir los campos que
 * pueden no venir en valores que siempre existen. Eso es lo que quita los `??`
 * repartidos por el JSX, que era el objetivo.
 *
 * Lo que aquí NO se decide es cómo se ve una ausencia. Que un correo vacío se
 * pinte con una raya es cosa de la tabla, no del dominio: el mismo dato aparece
 * en el formulario de edición, donde una raya sería un texto que nadie escribió
 * y que se guardaría como si sí.
 */


/**
 * Un usuario del backend a uno del dominio.
 *
 * Está separado del de la lista porque `POST`, `PUT` y el detalle devuelven un
 * único objeto, y también tienen que pasar por aquí: si sólo se mapeara el
 * listado, el usuario recién creado entraría en la caché con la forma cruda
 * y sería la única fila de la tabla que no cumple el contrato.
 */
export const toUser = (user: UserListApiResponse): UserList => ({
    id: user.userId,
    branchId: user.branchId ?? "",
    userName: user.userName,

    // Cadena vacía y no la raya de "sin correo": `""` es falsy, así que la
    // tabla sigue distinguiendo el hueco y pintando su marca de posición, y el
    // formulario de edición abre el campo vacío en vez de con un `-` dentro
    // que se guardaría como correo de verdad.
    email: user.email ?? "",
    firstName: user.firstName,
    secondName: user.secondName ?? "",
    firstLastName: user.firstLastName,
    secondLastName: user.secondLastName ?? "",

    // La fecha de nacimiento NO se formatea en el mapper: la consume también
    // el `<input type="date">` de la edición, y ese input sólo acepta el mismo
    // formato ISO en el que la manda el backend. Formatearla aquí la haría
    // ilegible para el control; de mostrarla con otro formato se encarga la
    // tabla cuando quiera.
    birthDate: user.birthDate,

    sex: user.sex,
    phone: user.phone ?? "",
    rolName: user.rolName,
    rolCode: user.rolCode,
    isActive: user.isActive,

    // Sin formatear, como `birthDate`: esta columna ordena, y un texto con
    // formato se ordenaría por día ("01/01/2026" antes que "31/12/2025").
    updatedAt: user.updatedAt,
});


/** El listado completo. */
export const toUserList = (
    users: UserListApiResponse[]
): UserList[] => users.map(toUser);


/** El catálogo de roles, con lo único que el alta necesita de cada uno. */
export const toUserRoles = (roles: UserRolApiResponse[]): UserRol[] =>
    roles.map((rol) => ({ id: rol.rolId, code: rol.code }));


/** Convierte un usuario guardado en los valores que edita el formulario. */
export const toUserFormValues = (user: UserList): UserFormValues => ({
    userName: user.userName,
    // La contraseña guardada nunca sale del backend: al editar, el campo es
    // la nueva y arranca vacío, que significa «no la cambies».
    password: "",
    currentPassword: "",
    email: user.email,
    firstName: user.firstName,
    secondName: user.secondName,
    firstLastName: user.firstLastName,
    secondLastName: user.secondLastName,
    birthDate: user.birthDate,
    // El dominio guarda el valor crudo tal como lo manda el backend; el
    // formulario sólo admite las opciones de la lista, que es justo lo que ese
    // valor ya es. El `as` es la frontera entre los dos contratos. Si el rol
    // viene fuera del catálogo provisional, la edición abre el selector vacío
    // y la lista de roles hay que ampliarla, no adivinar un texto guardado.
    role: user.rolName as UserRole,
    branchId: user.branchId,
    // Igual pero con el sexo en mayúsculas que publica el backend.
    sex: user.sex as UserSex,
    phone: user.phone,
    isActive: user.isActive,
});


/**
 * El camino de vuelta: los datos de la persona, completos, para el alta.
 *
 * Recorta los extremos —un nombre con espacios delante se ordena antes que
 * todos los demás en la tabla y nadie entiende por qué— y, si un campo opcional
 * queda vacío, **la propiedad desaparece** en lugar de viajar como `""`: son
 * dos cosas distintas para el backend, "no tiene" y "tiene una vacía".
 */
const toUserPersonParams = (values: UserFormValues) => {
    const email = values.email.trim();
    const secondName = values.secondName.trim();
    const secondLastName = values.secondLastName.trim();
    const phone = values.phone.trim();

    return {
        userName: values.userName.trim(),
        ...(email ? { email } : {}),
        firstName: values.firstName.trim(),
        ...(secondName ? { secondName } : {}),
        firstLastName: values.firstLastName.trim(),
        ...(secondLastName ? { secondLastName } : {}),
        birthDate: values.birthDate,
        // La validación de campo obligatorio garantiza que al enviarse hay un
        // valor; aquí se afirma el paso de la cadena vacía al tipo estricto.
        sex: values.sex as UserSex,
        ...(phone ? { phone } : {}),
    };
};


/**
 * Lo que se manda al **crear**.
 *
 * El `rolId` entra aparte porque el formulario no lo conoce: elige un rol por
 * nombre y el hook del alta lo busca en el catálogo antes de llamar aquí.
 *
 * La sucursal solo viaja con un rol operativo. El campo se esconde al pasar a
 * administrador, pero el valor elegido antes sigue en el formulario, y el
 * backend rechaza a un administrador con sucursal (1027).
 *
 * La contraseña va sin recortar: un espacio al final es parte de ella.
 */
export const toCreateUserParams = (
    values: UserFormValues,
    rolId: string
): CreateUserParams => ({
    ...toUserPersonParams(values),
    rolId,
    ...(isOperationalRole(values.role) && values.branchId ? { branchId: values.branchId } : {}),
    password: values.password,
});


/** Los campos de texto de la persona que `user/update` acepta. */
type UserTextField = "userName" | "email" | "firstName" | "secondName" | "firstLastName" | "secondLastName" | "phone";

/** Los que se pueden vaciar: vacíos viajan en `null`, que los borra. */
const OPTIONAL_TEXT_FIELDS = ["email", "secondName", "secondLastName", "phone"] as const satisfies readonly UserTextField[];

const REQUIRED_TEXT_FIELDS = ["userName", "firstName", "firstLastName"] as const satisfies readonly UserTextField[];


/**
 * Los datos de la persona que cambiaron, o `null` si no cambió ninguno.
 *
 * Solo viaja lo que difiere de lo que vio la persona al abrir: el backend
 * responde 1030 a un cuerpo sin cambios, y reenviar el usuario o el correo sin
 * tocarlos los vuelve a comprobar contra los demás sin motivo. Se compara
 * recortado, igual que `hasUserChanges`.
 */
const toUpdateUserParams = (
    userId: string,
    values: UserFormValues,
    initial: UserFormValues
): UpdateUserParams | null => {
    const changes: Omit<UpdateUserParams, "userId"> = {};

    for (const field of REQUIRED_TEXT_FIELDS) {
        const value = values[field].trim();

        if (value !== initial[field].trim()) changes[field] = value;
    }

    for (const field of OPTIONAL_TEXT_FIELDS) {
        const value = values[field].trim();

        if (value !== initial[field].trim()) changes[field] = value || null;
    }

    if (values.birthDate !== initial.birthDate) changes.birthDate = values.birthDate;

    // La validación garantiza que hay un sexo elegido.
    if (values.sex !== initial.sex) changes.sex = values.sex as UserSex;

    return Object.keys(changes).length > 0 ? { userId, ...changes } : null;
};


/**
 * Lo que se manda al **editar**, repartido entre las rutas del backend.
 *
 * La sucursal sigue la misma regla que en el alta: solo con un rol operativo.
 * Al pasar a administrador viaja `null`, que es como el backend le quita la
 * sucursal.
 *
 * La contraseña va sin recortar, como en el alta, y la actual solo si se
 * escribió: fuera de la cuenta propia el campo no se enseña.
 */
export const toUserEditPlan = (
    userId: string,
    values: UserFormValues,
    initial: UserFormValues
): UserEditPlan => ({
    update: toUpdateUserParams(userId, values, initial),

    reassign: hasAssignmentChanges(values, initial)
        ? {
            // La validación garantiza que hay un rol elegido.
            role: values.role as UserRole,
            branchId: isOperationalRole(values.role) ? values.branchId : null,
        }
        : null,

    password: values.password.length > 0
        ? {
            userId,
            ...(values.currentPassword.length > 0 ? { currentPassword: values.currentPassword } : {}),
            newPassword: values.password,
        }
        : null,

    toggleStatus: values.isActive !== initial.isActive,
});
