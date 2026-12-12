"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useRef } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";

import { GenericButton, NumberField, TextAreaField, TextField } from "@/components";
import { modalBackdropVariants, modalPopupVariants } from "@/components/modals/modal.style";
import { formatCurrency } from "@/lib/format";
import { formatMessage, formatPlural, messages } from "@/messages";
import { CONTROL_SIZE, ICON_STROKE_BY_SIZE, ICON_TOKENS } from "@/tokens";

import type { CheckoutFormValues, PaymentMethod, SaleLine } from "../../interfaces";
import {
    BUZZER_MAX_LENGTH,
    buzzerRules,
    cleanNotes,
    CUSTOMER_NAME_MAX_LENGTH,
    getCashDifference,
    getCheckoutBlockReason,
    ORDER_NOTES_MAX_LENGTH,
    receivedRules,
    suggestCashAmounts,
} from "../../libs";
import AmountChip from "../amount/AmountChip";
import HeightTransition from "./HeightTransition";
import PaymentMethodSelector from "./PaymentMethodSelector";

import {
    checkoutActionsVariants,
    checkoutBlockedVariants,
    checkoutBuzzerFieldVariants,
    checkoutCloseVariants,
    checkoutFormColumnVariants,
    checkoutHeaderVariants,
    checkoutItemAmountVariants,
    checkoutItemNameVariants,
    checkoutItemNoteVariants,
    checkoutItemQuantityVariants,
    checkoutItemTextVariants,
    checkoutItemVariants,
    checkoutItemsVariants,
    checkoutLayoutVariants,
    checkoutNotesFieldVariants,
    checkoutOrderFieldsVariants,
    checkoutSummaryColumnVariants,
    checkoutSummaryCountVariants,
    checkoutSummaryHeadVariants,
    checkoutSummaryTitleVariants,
    checkoutDescriptionVariants,
    checkoutTitleVariants,
    checkoutTotalsLabelVariants,
    checkoutTotalsRowVariants,
    checkoutTotalsValueVariants,
    checkoutTotalsVariants,
    paymentCashVariants,
    paymentChipsVariants,
    paymentExactButtonVariants,
    paymentReceivedFieldVariants,
    paymentReceivedRowVariants,
    paymentMethodDetailVariants,
    paymentMethodSectionVariants,
    paymentMethodTitleVariants,
    paymentNoteVariants,
} from "./payment-modal.style";


const COPY = messages.cashier.payment;
const METHOD_TITLE_ID = "checkout-method-title";
const SUMMARY_TITLE_ID = "checkout-summary-title";
const BLOCKED_ID = "checkout-blocked";


interface CheckoutModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Avisa cuando el modal terminó de abrirse o de cerrarse, animación incluida. */
    onOpenChangeComplete?: (open: boolean) => void;
    lines: SaleLine[];
    total: number;
    itemCount: number;
    /** El cobro está en el backend; mientras tanto no se puede pedir otro. */
    isProcessing: boolean;
    /** Recibe los valores ya validados. */
    onConfirm: (values: CheckoutFormValues) => void;
}


/**
 * El cobro de una venta.
 *
 * A la izquierda se completa el pedido y a la derecha se repasa, como un
 * recibo, con el botón de cobrar debajo de las cuentas. Un solo modal para los
 * tres medios: el cliente cambia de idea con el datáfono en la mano, y cambiar
 * de método aquí es tocar otra opción, no cerrar y volver a abrir.
 *
 * Los campos viven en un formulario de react-hook-form que monta la caja, no
 * el modal: así cerrar el modal no borra el nombre, el localizador ni la nota,
 * que son de la venta. El método y lo recibido los reinicia la caja en cada
 * apertura.
 *
 * La caja no habla con el banco ni con el datáfono: en los medios electrónicos
 * cobrar es confirmar que el pago llegó. En efectivo, además, no se puede
 * cobrar de menos, que es el error caro de una caja.
 */
export default function CheckoutModal({
    open,
    onOpenChange,
    onOpenChangeComplete,
    lines,
    total,
    itemCount,
    isProcessing,
    onConfirm,
}: CheckoutModalProps) {
    const { control, formState, handleSubmit, setValue, clearErrors } =
        useFormContext<CheckoutFormValues>();

    const nameRef = useRef<HTMLInputElement>(null);
    const methodRef = useRef<HTMLInputElement>(null);
    const receivedRef = useRef<HTMLInputElement>(null);

    const [buzzer, method, received] = useWatch({
        control,
        name: ["buzzer", "method", "received"],
    });

    const difference = received === null ? null : getCashDifference(received, total);

    // El botón se apaga con lo que falta aunque nadie haya tocado el campo
    // todavía. Los errores del formulario, en cambio, solo aparecen al salir
    // de un campo o cuando el backend rechaza un dato que parecía bueno.
    const blocked = getCheckoutBlockReason({ buzzer, method, received }, total);

    // El localizador y lo recibido son campos angostos y su error no cabe
    // debajo de ellos, así que el campo se marca en rojo y el motivo sale
    // junto al botón. Lo recibido solo cuenta en efectivo.
    const fieldError =
        formState.errors.buzzer?.message
        ?? (method === "cash" ? formState.errors.received?.message : undefined);
    const hint = fieldError ?? blocked;

    // Con puntero, elegir efectivo lleva directo a escribir lo recibido. Espera
    // un frame porque el campo aún no existe y, al soltar sobre la etiqueta,
    // el navegador le devuelve el foco al radio.
    const handleMethodChange = (
        next: PaymentMethod,
        onChange: (method: PaymentMethod) => void,
        { viaPointer }: { viaPointer: boolean }
    ) => {
        onChange(next);

        // El campo de lo recibido se desmonta al cambiar de método y su error
        // se quedaría marcando un campo que ya no está.
        clearErrors("received");

        if (viaPointer && next === "cash") {
            requestAnimationFrame(() => receivedRef.current?.focus());
        }
    };

    // El atajo rellena y devuelve el foco al campo: así Enter cobra en el acto
    // en lugar de volver a pulsar el atajo que acaba de recibir el foco.
    const pickAmount = (amount: number) => {
        setValue("received", amount, { shouldDirty: true, shouldValidate: true });
        receivedRef.current?.focus();
    };

    // Mientras el cobro va al backend el modal no se cierra: si fallara, el
    // motivo tiene que aparecer con el formulario a la vista para corregirlo.
    const handleOpenChange = (next: boolean) => {
        if (!next && isProcessing) return;
        onOpenChange(next);
    };

    return (
        <Dialog.Root
            open={open}
            onOpenChange={handleOpenChange}
            {...(onOpenChangeComplete && { onOpenChangeComplete })}
        >
            <Dialog.Portal>
                <Dialog.Backdrop className={modalBackdropVariants()} />

                <Dialog.Popup
                    initialFocus={nameRef}
                    className={modalPopupVariants({ size: "2xl" })}
                >
                    <form
                        noValidate
                        onSubmit={handleSubmit(onConfirm)}
                        className={checkoutLayoutVariants()}
                    >

                        {/* ── El pedido ───────────────────────────────────── */}
                        <div className={checkoutFormColumnVariants()}>
                            <div className={checkoutHeaderVariants()}>
                                <Dialog.Title className={checkoutTitleVariants()}>
                                    {COPY.title}
                                </Dialog.Title>
                                <Dialog.Description className={checkoutDescriptionVariants()}>
                                    {COPY.description}
                                </Dialog.Description>
                            </div>

                            <div className={checkoutOrderFieldsVariants()}>
                                <Controller
                                    control={control}
                                    name="customerName"
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            // La usan react-hook-form, para enfocar
                                            // el campo, y el modal, para el foco
                                            // inicial.
                                            ref={(node) => {
                                                field.ref(node);
                                                nameRef.current = node;
                                            }}
                                            label={COPY.customerLabel}
                                            placeholder={COPY.customerPlaceholder}
                                            maxLength={CUSTOMER_NAME_MAX_LENGTH}
                                            autoComplete="off"
                                        />
                                    )}
                                />

                                <Controller
                                    control={control}
                                    name="buzzer"
                                    rules={buzzerRules}
                                    render={({ field, fieldState }) => (
                                        <NumberField
                                            ref={field.ref}
                                            name={field.name}
                                            value={field.value}
                                            onChange={field.onChange}
                                            onBlur={field.onBlur}
                                            label={COPY.buzzerLabel}
                                            placeholder={COPY.buzzerPlaceholder}
                                            maxDecimals={0}
                                            maxLength={BUZZER_MAX_LENGTH}
                                            error={fieldState.invalid}
                                            required
                                            className={checkoutBuzzerFieldVariants()}
                                        />
                                    )}
                                />

                                <Controller
                                    control={control}
                                    name="notes"
                                    render={({ field }) => (
                                        <TextAreaField
                                            {...field}
                                            label={COPY.notesLabel}
                                            placeholder={COPY.notesPlaceholder}
                                            maxLength={ORDER_NOTES_MAX_LENGTH}
                                            rows={2}
                                            className={checkoutNotesFieldVariants()}
                                        />
                                    )}
                                />
                            </div>

                            <div className={paymentMethodSectionVariants()}>
                                    <span id={METHOD_TITLE_ID} className={paymentMethodTitleVariants()}>
                                        {COPY.methodTitle}
                                    </span>

                                    <Controller
                                        control={control}
                                        name="method"
                                        render={({ field }) => (
                                            <PaymentMethodSelector
                                                labelledBy={METHOD_TITLE_ID}
                                                value={field.value}
                                                firstInputRef={methodRef}
                                                onChange={(next, options) =>
                                                    handleMethodChange(next, field.onChange, options)
                                                }
                                            />
                                        )}
                                    />

                                    <HeightTransition>
                                        {method === "cash" && (
                                            <div className={paymentCashVariants()}>
                                                {/* "Exacto" va pegado al campo y no entre los
                                                    billetes: es la respuesta más común a
                                                    "¿con cuánto paga?" y se elige por otro
                                                    motivo que un billete. */}
                                                <div className={paymentReceivedRowVariants()}>
                                                    <Controller
                                                        control={control}
                                                        name="received"
                                                        rules={receivedRules(total)}
                                                        render={({ field, fieldState }) => (
                                                            <NumberField
                                                                ref={(node) => {
                                                                    field.ref(node);
                                                                    receivedRef.current = node;
                                                                }}
                                                                name={field.name}
                                                                value={field.value}
                                                                onChange={field.onChange}
                                                                onBlur={field.onBlur}
                                                                label={COPY.cash.receivedLabel}
                                                                prefix="$"
                                                                maxDecimals={0}
                                                                error={fieldState.invalid}
                                                                required
                                                                className={paymentReceivedFieldVariants()}
                                                            />
                                                        )}
                                                    />

                                                    <button
                                                        type="button"
                                                        aria-pressed={received === total}
                                                        aria-label={formatMessage(COPY.cash.exactLabel, {
                                                            amount: formatCurrency(total),
                                                        })}
                                                        data-selected={received === total}
                                                        onClick={() => pickAmount(total)}
                                                        className={paymentExactButtonVariants()}
                                                    >
                                                        {COPY.cash.exact}
                                                    </button>
                                                </div>

                                                <div
                                                    role="group"
                                                    aria-label={COPY.cash.quickLabel}
                                                    className={paymentChipsVariants()}
                                                >
                                                    {suggestCashAmounts(total).map((amount) => (
                                                        <AmountChip
                                                            key={amount}
                                                            label={formatCurrency(amount)}
                                                            selected={received === amount}
                                                            onSelect={() => pickAmount(amount)}
                                                            tone="soft"
                                                            size="md"
                                                            stretch
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {(method === "transfer" || method === "card") && (
                                            <div className={paymentMethodDetailVariants()}>
                                                <p className={paymentNoteVariants()}>{COPY[method].description}</p>
                                            </div>
                                        )}
                                    </HeightTransition>
                            </div>
                        </div>

                        {/* ── El resumen ──────────────────────────────────── */}
                        <section
                            aria-labelledby={SUMMARY_TITLE_ID}
                            className={checkoutSummaryColumnVariants()}
                        >
                            <div className={checkoutSummaryHeadVariants()}>
                                <h3 id={SUMMARY_TITLE_ID} className={checkoutSummaryTitleVariants()}>
                                    {COPY.summary.title}
                                </h3>
                                <p className={checkoutSummaryCountVariants()}>
                                    {formatPlural(COPY.summary.itemCount, itemCount)}
                                </p>
                            </div>

                            <ul className={checkoutItemsVariants()}>
                                {lines.map((line) => {
                                    const lineNotes = cleanNotes(line.notes);

                                    return (
                                        <li key={line.productId} className={checkoutItemVariants()}>
                                            <span className={checkoutItemTextVariants()}>
                                                <span className={checkoutItemNameVariants()}>
                                                    <span className={checkoutItemQuantityVariants()}>
                                                        {formatMessage(COPY.summary.quantity, {
                                                            count: String(line.quantity),
                                                        })}
                                                    </span>
                                                    {line.name}
                                                </span>
    
                                                {lineNotes && (
                                                    <span className={checkoutItemNoteVariants()}>
                                                        {lineNotes}
                                                    </span>
                                                )}
                                            </span>
                                            <span className={checkoutItemAmountVariants()}>
                                                {formatCurrency(line.unitPrice * line.quantity)}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>

                            <dl className={checkoutTotalsVariants()}>
                                <div className={checkoutTotalsRowVariants()}>
                                    <dt className={checkoutTotalsLabelVariants()}>{COPY.summary.total}</dt>
                                    <dd className={checkoutTotalsValueVariants({ emphasis: "total" })}>
                                        {formatCurrency(total)}
                                    </dd>
                                </div>

                                {method === "cash" && (
                                    <>
                                        <div className={checkoutTotalsRowVariants()}>
                                            <dt className={checkoutTotalsLabelVariants()}>
                                                {COPY.summary.received}
                                            </dt>
                                            <dd
                                                className={checkoutTotalsValueVariants({
                                                    tone: received === null ? "muted" : "neutral",
                                                })}
                                            >
                                                {received === null ? COPY.summary.empty : formatCurrency(received)}
                                            </dd>
                                        </div>

                                        {/* Se anuncia sola mientras se escribe: es
                                            la cifra que se le entrega al cliente. */}
                                        <div aria-live="polite" className={checkoutTotalsRowVariants()}>
                                            <dt className={checkoutTotalsLabelVariants()}>
                                                {difference !== null && difference < 0
                                                    ? COPY.summary.missing
                                                    : COPY.summary.change}
                                            </dt>
                                            <dd
                                                className={checkoutTotalsValueVariants({
                                                    emphasis: "change",
                                                    tone:
                                                        difference === null ? "muted"
                                                        : difference < 0 ? "error"
                                                        : "success",
                                                })}
                                            >
                                                {difference === null
                                                    ? COPY.summary.empty
                                                    : formatCurrency(Math.abs(difference))}
                                            </dd>
                                        </div>
                                    </>
                                )}

                                {(method === "transfer" || method === "card") && (
                                    <div className={checkoutTotalsRowVariants()}>
                                        <dt className={checkoutTotalsLabelVariants()}>{COPY.summary.method}</dt>
                                        <dd className={checkoutTotalsValueVariants()}>{COPY.methods[method]}</dd>
                                    </div>
                                )}
                            </dl>

                            <div className={checkoutActionsVariants()}>
                                <GenericButton
                                    type="submit"
                                    variant="primary"
                                    size="xl"
                                    fullWidth
                                    label={COPY.submit}
                                    disabled={blocked !== null || isProcessing}
                                    aria-describedby={hint === null ? undefined : BLOCKED_ID}
                                />

                                {hint !== null && (
                                    <p id={BLOCKED_ID} className={checkoutBlockedVariants()}>
                                        {hint}
                                    </p>
                                )}
                            </div>
                        </section>
                    </form>

                    <Dialog.Close
                        aria-label={messages.components.modal.close}
                        className={checkoutCloseVariants()}
                    >
                        <ICON_TOKENS.CLOSE
                            size={CONTROL_SIZE.sm.iconSize}
                            strokeWidth={ICON_STROKE_BY_SIZE.sm}
                            aria-hidden="true"
                        />
                    </Dialog.Close>
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    );
};
