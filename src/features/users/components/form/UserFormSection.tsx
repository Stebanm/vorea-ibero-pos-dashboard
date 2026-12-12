import * as React from "react";

import { cn } from "@/lib/utils";

import {
    userFormSectionBodyVariants,
    userFormSectionHeaderVariants,
    userFormSectionHintVariants,
    userFormSectionTitleVariants,
    userFormSectionVariants,
} from "./user-form-section.style";


interface UserFormSectionProps {
    title: string;
    /** Para qué sirve el grupo. Se dice una vez aquí y no en cada campo. */
    hint: string;
    children: React.ReactNode;
    className?: string;
}


/**
 * Una tarjeta del formulario de usuario: título, bajada y contenido.
 *
 * La sección toma su nombre del título por `aria-labelledby`, así quien navega
 * por regiones con lector de pantalla oye "Datos personales" y no "región".
 */
export default function UserFormSection({
    title,
    hint,
    children,
    className,
}: UserFormSectionProps) {
    const titleId = React.useId();

    return (
        <section
            aria-labelledby={titleId}
            className={cn(userFormSectionVariants(), className)}
        >
            <header className={userFormSectionHeaderVariants()}>
                <h2 id={titleId} className={userFormSectionTitleVariants()}>
                    {title}
                </h2>
                <p className={userFormSectionHintVariants()}>{hint}</p>
            </header>

            <div className={userFormSectionBodyVariants()}>{children}</div>
        </section>
    );
}
