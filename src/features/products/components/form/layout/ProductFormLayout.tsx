"use client";

import Link from "next/link";
import * as React from "react";

import { FormProvider } from "react-hook-form";

import GenericButton from "@/components/buttons/GenericButton";
import PageHeader from "@/components/layout/PageHeader";
import { messages } from "@/messages";

import { useProductForm } from "../../../hooks/use-product-form";
import { useProductPrice } from "../../../hooks/use-product-price";
import type { ProductFormLayoutProps } from "../../../interfaces";
import { BASICS_STEP, PRODUCTS_LIST_HREF } from "../../../libs";
import { ProductBasicsStep } from "../basics";
import { ProductPricingStep } from "../pricing";

import {
    productFormActionsVariants,
    productFormCancelVariants,
    productFormFooterNoteVariants,
    productFormGridVariants,
    productFormPageFooterVariants,
    productFormPageVariants,
    productFormSectionBodyVariants,
    productFormSectionHeaderVariants,
    productFormSectionHintVariants,
    productFormSectionTitleVariants,
    productFormSectionVariants,
    productFormVariants,
} from "./product-form-layout.style";


/**
 * El formulario del producto, el mismo para crear y para editar.
 *
 * Una sola página: a la izquierda los datos básicos y a la derecha el precio,
 * con un pie de acciones debajo de las dos.
 *
 * El estado del formulario lo lleva `useProductForm` (react-hook-form) y los
 * bloques son de presentación. Lo único que cambia entre crear y editar son
 * los textos, los valores con los que arranca y qué pasa al guardar, y todo
 * eso llega por props.
 */
export default function ProductFormLayout({
    formMessages,
    currentCategory,
    showAvailability = false,
    ...options
}: ProductFormLayoutProps) {
    const { form, canSubmit, submit } = useProductForm(options);

    // Va aquí y no dentro del bloque de precio porque, además de pintarse
    // allí, decide si se puede guardar: mientras haya un número sin calcular
    // o el backend no haya respondido, o si no pudo calcular, precio y margen
    // no cuadran y el alta los rechazaría.
    const pricing = useProductPrice(form);
    const isPricingSettled = !pricing.isOutdated && !pricing.errorMessage;

    const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
        if (!isPricingSettled) {
            event.preventDefault();
            return;
        }

        void submit(event);
    };

    // La disponibilidad vive en la tarjeta de datos básicos y solo al editar,
    // así que su pista la menciona solo entonces. La del precio ya no la trae.
    const basicsHint = showAvailability
        ? messages.products.edit.basicsHint
        : BASICS_STEP.subtitle;
    const pricingSection = messages.products.create.priceSection;

    const basicsTitleId = React.useId();
    const pricingTitleId = React.useId();

    return (
        <FormProvider {...form}>
            <div className={productFormPageVariants()}>
                <PageHeader
                    title={formMessages.title}
                    subtitle={formMessages.subtitle}
                    backHref={PRODUCTS_LIST_HREF}
                    backLabel={formMessages.backLabel}
                />

                {/* `noValidate`: la validación es la del formulario, con mensajes
                en español y pegados a su campo. Los globos del navegador
                aparecen de uno en uno y no se pueden estilar. */}
                <form
                    noValidate
                    onSubmit={handleSubmit}
                    className={productFormVariants()}
                >
                    <div className={productFormGridVariants()}>
                        <section
                            aria-labelledby={basicsTitleId}
                            className={productFormSectionVariants({ span: "basics" })}
                        >
                            <header className={productFormSectionHeaderVariants()}>
                                <h2 id={basicsTitleId} className={productFormSectionTitleVariants()}>
                                    {BASICS_STEP.title}
                                </h2>
                                <p className={productFormSectionHintVariants()}>
                                    {basicsHint}
                                </p>
                            </header>

                            <div className={productFormSectionBodyVariants()}>
                                <ProductBasicsStep
                                    currentCategory={currentCategory}
                                    showAvailability={showAvailability}
                                />
                            </div>
                        </section>

                        <section
                            aria-labelledby={pricingTitleId}
                            className={productFormSectionVariants({ span: "pricing" })}
                        >
                            <header className={productFormSectionHeaderVariants()}>
                                <h2 id={pricingTitleId} className={productFormSectionTitleVariants()}>
                                    {pricingSection.title}
                                </h2>
                                <p className={productFormSectionHintVariants()}>
                                    {pricingSection.hint}
                                </p>
                            </header>

                            <div className={productFormSectionBodyVariants()}>
                                <ProductPricingStep pricing={pricing} />
                            </div>
                        </section>
                    </div>

                    <footer className={productFormPageFooterVariants()}>
                        <p className={productFormFooterNoteVariants()}>
                            {messages.common.forms.requiredFields}
                        </p>

                        <div className={productFormActionsVariants()}>
                            <Link
                                href={PRODUCTS_LIST_HREF}
                                className={productFormCancelVariants()}
                            >
                                {messages.common.actions.cancel}
                            </Link>

                            {/* El único botón principal de la pantalla. Cuándo se
                            puede pulsar lo deciden `useProductForm` —todo lo
                            obligatorio lleno y válido, sin otro guardado en
                            camino y, al editar, con algo que haya cambiado— y
                            el cálculo del precio, que tiene que estar al día. */}
                            <GenericButton
                                type="submit"
                                variant="primary"
                                label={formMessages.submit}
                                disabled={!canSubmit || !isPricingSettled}
                            />
                        </div>
                    </footer>
                </form>
            </div>
        </FormProvider>
    );
};
