import type { PaginationParams } from "@/interfaces";


/**
 * Valores de sexo que publica el backend.
 *
 * Son las claves que el formulario y la tabla comparten: la traducción a
 * "Femenino" / "Masculino" vive en los mensajes, no aquí.
 */
export type UserSex = "FEMALE" | "MALE";


/**
 * Roles de un usuario dentro del negocio.
 *
 * Son los `rolName` tal cual los publica el backend —«Cajero», no `CAJERO»—.
 * El alta no los manda: los traduce a su código (`USER_ROLE_CODES`) y busca
 * el `rolId` en el catálogo `GET rol`.
 *
 * La lista es la que el formulario sabe nombrar y explicar, no todo el
 * catálogo. La constante `USER_ROLE_VALUES` se declara contra este tipo con
 * `satisfies`: ampliar la lista es tocar solo esa constante, y si el
 * formulario o los rótulos se quedan atrás, el compilador lo dice.
 */
export type UserRole = "Cajero" | "Administrador" | "Mesero" | "Cocina";


/**
 * Una fila de `GET user`, tal cual la publica el backend.
 *
 * Los campos que el backend deja vacíos llegan como `null` —correo, segundos
 * nombres, teléfono— y el identificador se llama `userId`. Normalizar las dos
 * cosas es trabajo del mapper, no de este tipo.
 */
export interface UserListApiResponse {
    userId: string;
    tenantId: string;
    /** `null` en los roles administrativos: trabajan en todo el negocio. */
    branchId: string | null;
    rolId: string;
    /** `ADMIN`, `CASHIER`… El mismo código que el login devuelve en `rolCode`. */
    rolCode: string;
    /** Nombre del rol para leer: «Cajero», «Cocina». */
    rolName: string;
    userName: string;
    email: string | null;
    firstName: string;
    secondName: string | null;
    firstLastName: string;
    secondLastName: string | null;
    /** Fecha de nacimiento en `YYYY-MM-DD`. */
    birthDate: string;
    sex: string;
    phone: string | null;
    createdAt: string; // ISO 8601
    updatedAt: string; // ISO 8601
    isActive: boolean;
}


/**
 * Usuario del dominio, ya normalizado.
 *
 * Todo campo que el backend puede no mandar existe siempre: los `null` se
 * convierten en cadena vacía, de ahí que aquí no haya ni un `??` ni un campo
 * opcional que el JSX tenga que adivinar.
 *
 * `birthDate` se conserva en el formato del backend (`YYYY-MM-DD`) y **sin
 * formatear a propósito**: la consume la tabla y el `<input type="date">` del
 * formulario de edición, y ese input solo acepta el formato ISO. Formatearla
 * en el mapper rompería la edición.
 */
export interface UserList {
    id: string;
    /** Cadena vacía en los roles administrativos, que no tienen sucursal. */
    branchId: string;
    userName: string;
    /** Cadena vacía cuando el backend manda `null`. */
    email: string;
    firstName: string;
    /** Cadena vacía cuando el backend manda `null`. */
    secondName: string;
    firstLastName: string;
    /** Cadena vacía cuando el backend manda `null`. */
    secondLastName: string;
    /** Fecha de nacimiento en `YYYY-MM-DD`, sin formatear (ver arriba). */
    birthDate: string;
    /** Valores que publica el backend (`FEMALE` / `MALE`). */
    sex: string;
    /** Cadena vacía cuando el backend manda `null`. */
    phone: string;
    rolName: string;
    /** Código del rol (`ADMIN`, `CASHIER`…), el que sirve para comparar. */
    rolCode: string;
    isActive: boolean;
    /** Fecha de la última actualización en ISO 8601, sin formatear: la tabla la ordena y la muestra. */
    updatedAt: string;
}


/**
 * Los datos de la persona, que el alta y la edición mandan igual.
 *
 * Los campos opcionales viajan sin la clave cuando quedan vacíos —`""`
 * significaría "guarda una vacía" para el backend—; de eso se encarga el
 * mapper.
 */
interface UserPersonParams {
    userName: string;
    /** Se omite cuando está vacío: `""` significaría "guarda una vacía". */
    email?: string;
    firstName: string;
    /** Se omite cuando está vacío. */
    secondName?: string;
    firstLastName: string;
    /** Se omite cuando está vacío. */
    secondLastName?: string;
    /** Fecha de nacimiento en `YYYY-MM-DD`, como la pide el backend. */
    birthDate: string;
    sex: UserSex;
    /** Se omite cuando está vacío. */
    phone?: string;
}


/**
 * El cuerpo de `POST user`.
 *
 * Sin `isActive`: el backend da de alta a todo usuario activo. Sin `tenantId`:
 * lo toma de la sesión y mandarlo responde 1107.
 *
 * El rol viaja como `rolId`, el identificador del catálogo `GET rol`, y no
 * como el nombre que elige el formulario: el mapper no lo conoce, lo resuelve
 * el hook del alta contra el catálogo.
 */
export interface CreateUserParams extends UserPersonParams {
    rolId: string;
    /**
     * Solo en los roles operativos, que la exigen (1028). Los administrativos
     * la rechazan (1027), así que en ellos la clave no viaja.
     */
    branchId?: string;
    password: string;
}


/**
 * El cuerpo de `PATCH user/update`.
 *
 * Solo viaja lo que cambió: un campo sin tocar no lleva clave. Los opcionales
 * que la persona vació van en `null`, que para el backend es «bórralo»; sin la
 * clave, en cambio, entiende «déjalo como está».
 */
export interface UpdateUserParams {
    userId: string;
    userName?: string;
    email?: string | null;
    firstName?: string;
    secondName?: string | null;
    firstLastName?: string;
    secondLastName?: string | null;
    /** Fecha de nacimiento en `YYYY-MM-DD`. */
    birthDate?: string;
    sex?: UserSex;
    phone?: string | null;
}


/**
 * El cuerpo de `PATCH user/reassign`.
 *
 * El rol y la sucursal viajan siempre juntos aunque solo cambie uno, porque el
 * backend revisa que casen: un administrador va con `null` y uno operativo con
 * su sucursal.
 */
export interface ReassignUserParams {
    userId: string;
    rolId: string;
    branchId: string | null;
}


/**
 * El cuerpo de `PATCH user/password`.
 *
 * `currentPassword` solo cuando alguien cambia la suya: sobre otra persona el
 * backend no la pide, le basta con que quien cambia sea administrativo.
 */
export interface ChangeUserPasswordParams {
    userId: string;
    currentPassword?: string;
    newPassword: string;
}


/**
 * Qué peticiones hacen falta para guardar una edición.
 *
 * El backend reparte la edición en cuatro rutas y el formulario es uno solo;
 * esto es la traducción de uno a otras. Cada parte es `null` (o `false`)
 * cuando no hay nada que mandarle.
 */
export interface UserEditPlan {
    update: UpdateUserParams | null;
    /**
     * El rol va por nombre: el `rolId` lo busca el hook en el catálogo, igual
     * que en el alta.
     */
    reassign: { role: UserRole; branchId: string | null } | null;
    password: ChangeUserPasswordParams | null;
    /** `user/status` alterna el estado, así que basta con saber si cambió. */
    toggleStatus: boolean;
}


/* -------------------------------------------------------------------------- */
/*  Catálogo de roles                                                          */
/* -------------------------------------------------------------------------- */

/** Un rol de `GET rol`, tal cual lo publica el backend. */
export interface UserRolApiResponse {
    rolId: string;
    /** `ADMIN`, `CASHIER`… El mismo código que el login devuelve en `rolCode`. */
    code: string;
    name: string;
    createdAt: string;
    updatedAt: string;
}


/**
 * Un rol del catálogo, con lo único que el panel usa de él.
 *
 * El código queda como `string` y no como `RoleCode`: el catálogo puede traer
 * un rol que el panel todavía no conoce, y basta con que no coincida con nadie.
 */
export interface UserRol {
    id: string;
    code: string;
}


/* -------------------------------------------------------------------------- */
/*  Consulta del listado                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Filtros que entiende el backend.
 *
 * Los nombres son los suyos: `text` para el texto libre —que él busca en el
 * nombre, el usuario y el correo, por eso es uno y no tres— e `isActive` para
 * el estado laboral.
 *
 * Los dos son opcionales y se construyen **por omisión**: un filtro sin elegir
 * no se manda vacío. `?text=` o `?isActive=` no significan "sin filtro" para el
 * backend, significan "filtra por cadena vacía", y devolverían cero resultados.
 */
export interface UserFilters {
    /** Texto libre. Ya recortado; si no hay nada que buscar, no está la clave. */
    text?: string;

    /** `true` sólo activos, `false` sólo inactivos, ausente ambos. */
    isActive?: boolean;
}


/**
 * Todo lo que define una página del listado: qué trozo y de qué resultados.
 *
 * Van juntos en un solo objeto porque juntos son la identidad de la respuesta,
 * y es exactamente lo que tiene que entrar en la clave de caché: la página 2 de
 * "Luna" no tiene nada que ver con la página 2 sin filtros.
 */
export type UserListParams = PaginationParams & UserFilters;