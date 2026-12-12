/**
 * Textos del módulo de usuarios
 *
 * Todo lo que se lee en la pantalla de usuarios: títulos, rótulos de campo,
 * mensajes de validación, estados vacíos y las etiquetas accesibles de sus
 * controles.
 *
 * Los mensajes de validación viven con su pantalla y no en un bloque aparte
 * porque el número que los provoca y el texto que lo explica tienen que viajar
 * juntos: un `max: 40` en las reglas y un "no puede pasar de 40" en otro
 * archivo se desincronizan al primer cambio. Por eso el límite entra como
 * hueco `{max}` en lugar de escrito a mano — las reglas lo inyectan desde la
 * constante que además usa la ayuda del campo.
 */

import type { Plural } from "../../types";


export const users = {

    /* ====================================================================== */
    /*  Metadatos de las rutas                                                */
    /* ====================================================================== */

    metadata: {
        list: {
            title: "Usuarios · Vorea",
            description: "Equipo de trabajo y acceso de tus sucursales.",
        },
        create: {
            title: "Nuevo usuario · Vorea",
            description: "Agrega a alguien de tu equipo al panel.",
        },
        edit: {
            title: "Editar usuario · Vorea",
            description: "Actualiza los datos o el acceso de alguien de tu equipo.",
        },
    },


    /* ====================================================================== */
    /*  Listado                                                               */
    /* ====================================================================== */

    title: "Usuarios",
    subtitle:
        "Gestiona el equipo que atiende tus sucursales, su acceso y su estado laboral.",
    backLabel: "Volver al inicio",

    /** `1 usuario` · `22 usuarios` */
    count: {
        one: "{count} usuario",
        other: "{count} usuarios",
    } satisfies Plural,

    /**
     * Cómo se llama lo que se pagina, en el pie de la tabla.
     *
     * Es sólo el nombre, sin la cantidad: el pie ya escribe el número por su
     * cuenta —"Mostrando 1–12 de 40 usuarios"— y un `{count}` aquí saldría
     * repetido.
     */
    itemLabel: {
        one: "usuario",
        other: "usuarios",
    } satisfies Plural,

    /**
     * Qué dice la tabla cuando no pinta filas.
     *
     * Son cuatro situaciones y la diferencia importa: cargando, la API falló,
     * no hay equipo, o el filtro no encontró nada. Un único "sin resultados"
     * para las cuatro es el camino corto a que alguien dé por perdidos a sus
     * usuarios durante un corte de red.
     */
    loading: "Cargando usuarios…",
    loadError: "No pudimos cargar los usuarios. Revisa tu conexión y vuelve a intentarlo.",
    emptyCatalog:
        "Todavía no hay usuarios. Crea el primero para empezar a armar el equipo.",

    /**
     * Cuando el filtro no encuentra nada.
     *
     * Son tres frases y no una porque el motivo del vacío es distinto en cada
     * caso, y la salida también: con un término escrito lo probable es una
     * errata, con un estado elegido lo probable es que ese estado esté vacío,
     * y con los dos hay que decir cuál aflojar primero.
     */
    emptyFiltered: {
        withQuery:
            "Ningún usuario coincide con «{query}». Revisa la escritura o prueba con una palabra más corta.",
        withStatus:
            "No hay usuarios {status} en este momento. Cambia el filtro de estado para ver el resto del equipo.",
        withBoth:
            "Ningún usuario {status} coincide con «{query}». Prueba con otro término o quita el filtro de estado.",
    },

    saveError: "No se pudo guardar el usuario.",

    /* ── Estado ─────────────────────────────────────────────────────────── */

    status: {
        active: "Activo",
        inactive: "Inactivo",
    },

    /**
     * El mismo estado, en plural y en minúscula.
     *
     * Existe porque estos rótulos van **dentro** de una frase —"No hay usuarios
     * inactivos"— y los de arriba van solos, dentro de una insignia.
     */
    statusPlural: {
        active: "activos",
        inactive: "inactivos",
    },

    /* ── Sexo ───────────────────────────────────────────────────────────── */
    // Las claves son los valores que publica el backend, no traducciones.

    sexLabels: {
        FEMALE: "Femenino",
        MALE: "Masculino",
    },

    /* ── Roles ──────────────────────────────────────────────────────────── */
    // El texto de aquí es, hoy, el mismo `rolName` que el backend publica;
    // viven separados porque los rótulos son UX y los valores son datos, y
    // algún día pueden divergir sin que el contrato con el servidor cambie.

    roles: {
        Cajero: "Cajero",
        Administrador: "Administrador",
        Mesero: "Mesero",
        Cocina: "Cocina",
    },

    /* ── Barra de filtros ───────────────────────────────────────────────── */

    toolbar: {
        searchPlaceholder: "Buscar por nombre, usuario o correo",
        searchLabel: "Buscar usuarios",

        filterLabel: "Filtrar usuarios por estado",
        /** Opción del filtro que no filtra. Es un valor, no la ausencia de uno. */
        allStatuses: "Todos los estados",

        create: "Crear usuario",

        /** `3 usuarios de 8` — cuántos quedan tras filtrar. */
        summary: "{visible} de {total}",
    },

    /* ── Tabla ──────────────────────────────────────────────────────────── */

    table: {
        userName: "Usuario",
        fullName: "Nombre",
        email: "Correo",
        role: "Rol",
        status: "Estado",
        updatedAt: "Fecha de actualización",

        noEmail: "Sin correo",

        /**
         * Acciones de fila.
         *
         * La etiqueta accesible nombra al usuario y no sólo la acción: con
         * ocho filas iguales, ocho botones que dicen "Editar" no se distinguen
         * entre sí al navegar por la lista de controles.
         */
        edit: "Editar",
        editUser: "Editar a {name}",
        delete: "Eliminar",
        deleteUser: "Eliminar a {name}",
    },

    /* ── Alta y edición ─────────────────────────────────────────────────── */
    // Las dos pantallas comparten formulario; cambian el encabezado, el botón y
    // si se enseña el interruptor de estado. Los bloques tienen la misma forma
    // para que la pantalla reciba uno u otro tal cual.

    create: {
        title: "Nuevo usuario",
        subtitle: "Agrega a alguien de tu equipo y elige qué puede hacer en el panel.",
        backLabel: "Volver a usuarios",
        submit: "Crear usuario",
    },
    edit: {
        title: "Editar usuario",
        /** `{name}` es el nombre completo, o el usuario si no tiene nombre. */
        subtitle: "Actualiza los datos de {name}.",
        backLabel: "Volver a usuarios",
        submit: "Guardar cambios",
        /**
         * Aviso cuando el guardado tocó varias cosas a la vez —datos, rol,
         * contraseña, estado—: cada ruta responde su propio mensaje y ninguno
         * de ellos lo cuenta todo.
         */
        saved: "Cambios guardados exitosamente.",
    },

    form: {
        /**
         * Título y bajada de cada tarjeta.
         *
         * La bajada dice para qué sirve el grupo una sola vez, en lugar de
         * repetir una ayuda en cada campo.
         */
        sections: {
            access: {
                title: "Acceso al panel",
                hint: "Con este usuario iniciará sesión. El rol decide qué pantallas verá.",
                legend: "Usuario, contraseña, rol y sucursal",
            },
            personal: {
                title: "Datos personales",
                hint: "Como aparecen en su documento de identidad.",
                legend: "Nombres, apellidos, fecha de nacimiento y sexo",
            },
            contact: {
                title: "Contacto",
                hint: "Opcional. Para ubicarlo si hace falta.",
                legend: "Correo y teléfono",
            },
            status: {
                title: "Estado",
                hint: "Desactívalo si deja de trabajar contigo. No se borra nada.",
            },
        },

        userName: {
            label: "Usuario",
            placeholder: "Ej. luna.bedoya",
            helper: "De {min} a {max} caracteres. Puede llevar letras sin tilde, números, punto, guion y guion bajo.",
        },
        password: {
            label: "Contraseña",
            placeholder: "Escribe una contraseña",
            helper: "Mínimo {min} caracteres, con una mayúscula, una minúscula y un número.",
        },
        newPassword: {
            label: "Nueva contraseña",
            placeholder: "Déjala vacía para no cambiarla",
            helper: "Opcional. Mínimo {min} caracteres, con una mayúscula, una minúscula y un número.",
        },
        currentPassword: {
            label: "Contraseña actual",
            placeholder: "Escribe tu contraseña actual",
            helper: "Es tu propia cuenta: para cambiar la contraseña hay que confirmar la actual.",
        },
        email: {
            label: "Correo",
            placeholder: "Ej. luna@correo.com",
        },
        firstName: {
            label: "Primer nombre",
            placeholder: "Ej. Luna",
        },
        secondName: {
            label: "Segundo nombre",
            placeholder: "Ej. Valentina",
        },
        firstLastName: {
            label: "Primer apellido",
            placeholder: "Ej. Bedoya",
        },
        secondLastName: {
            label: "Segundo apellido",
            placeholder: "Ej. Restrepo",
        },
        birthDate: {
            label: "Fecha de nacimiento",
        },
        sex: {
            label: "Sexo",
            placeholder: "Selecciona una opción",
        },
        role: {
            label: "Rol",
            placeholder: "Selecciona un rol",
            lockedHelper: "El negocio tiene un solo dueño y su rol no se puede cambiar.",
        },
        branch: {
            label: "Sucursal",
            placeholder: "Selecciona una sucursal",
            helper: "Donde va a trabajar. Solo verá lo de esta sucursal.",
            empty: "No hay sucursales activas.",
        },
        phone: {
            label: "Teléfono",
            placeholder: "Ej. 315 185 7908",
        },

        /**
         * Qué puede hacer cada rol, debajo del selector.
         *
         * Sale de las pantallas que hoy le da `ROLE_ACCESS`: si un rol gana o
         * pierde pantallas, esta frase se actualiza con él.
         */
        roleHints: {
            none: "Elige un rol para ver qué podrá hacer.",
            Administrador: "Ve el inicio, los productos, las órdenes y el equipo.",
            Cajero: "Abre y cierra la caja, cobra y sigue las órdenes.",
            Mesero: "Consulta las órdenes en curso.",
            Cocina: "Consulta las órdenes en curso.",
        },

        activeLabel: "Usuario activo",
        /** Qué significa mover el interruptor. */
        activeHint: {
            on: "Puede iniciar sesión y trabajar en el panel.",
            off: "No podrá iniciar sesión. Su historial se conserva.",
        },
    },

    /* ── Validación ─────────────────────────────────────────────────────── */

    validation: {
        userNameRequired: "Escribe el usuario con el que iniciará sesión.",
        userNameMax: "El usuario no puede pasar de {max} caracteres.",
        userNameMin: "El usuario necesita al menos {min} caracteres.",
        userNameChars: "Usa solo letras sin tilde ni ñ, números, punto, guion o guion bajo.",

        passwordRequired: "Escribe la contraseña con la que iniciará sesión.",
        passwordMin: "La contraseña necesita al menos {min} caracteres.",
        passwordMax: "La contraseña no puede pasar de {max} caracteres.",
        passwordMix: "Incluye al menos una mayúscula, una minúscula y un número.",
        currentPasswordRequired: "Escribe tu contraseña actual para cambiarla.",

        emailMax: "El correo no puede pasar de {max} caracteres.",
        emailFormat: "Escribe un correo válido.",

        firstNameRequired: "Escribe el primer nombre.",
        firstLastNameRequired: "Escribe el primer apellido.",
        nameMax: "No puede pasar de {max} caracteres.",
        nameMin: "Escribe al menos {min} letras.",
        nameChars: "Usa solo letras, espacios, guion o apóstrofo.",

        /** Vacío sí vale —el campo es opcional—; a medias, no. */
        nameOptionalMin: "Escribe al menos {min} letras o deja el campo vacío.",

        birthDateRequired: "Elige la fecha de nacimiento.",
        birthDateFormat: "Elige una fecha válida.",
        birthDateFuture: "La fecha de nacimiento no puede ser futura.",

        sexRequired: "Selecciona el sexo.",

        roleRequired: "Selecciona un rol.",
        branchRequired: "Selecciona la sucursal donde va a trabajar.",

        phoneMax: "El teléfono no puede pasar de {max} caracteres.",
        phoneMin: "El teléfono necesita al menos {min} caracteres.",
        phoneChars: "Usa solo números, espacios y los signos + ( ) -.",
    },

    /* ── Espera ─────────────────────────────────────────────────────────── */

    /** Lo que dice el loader global mientras el servidor responde. */
    pending: {
        create: "Creando usuario…",
        update: "Guardando cambios…",
        delete: "Eliminando usuario…",
    },

    /* ── Borrado ────────────────────────────────────────────────────────── */

    delete: {
        title: "Eliminar usuario",
        confirm: "Eliminar",
        cancel: "Cancelar",

        /**
         * Qué se pierde al borrar.
         *
         * Nombra al usuario en lugar de decir "este usuario": el diálogo se
         * abre desde una fila cualquiera de una tabla de ocho iguales.
         *
         * Y ofrece la salida buena. Desactivar es lo que se quiere hacer nueve
         * de cada diez veces, así que el diálogo lo dice justo donde alguien
         * está a punto de borrar por no saber que existía.
         */
        description:
            "Se eliminará «{name}» y perderá el acceso al panel. Si solo quieres que deje de trabajar, desactívalo en su lugar.",
    },
} as const;