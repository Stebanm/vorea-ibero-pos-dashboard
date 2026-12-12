"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useId, useRef, useState } from "react";

import { Alert, GenericButton, NumberField, TextAreaField } from "@/components";
import {
    modalBackdropVariants,
    modalBodyVariants,
    modalCloseVariants,
    modalFooterVariants,
    modalHeaderVariants,
    modalHeadingVariants,
    modalPopupVariants,
    modalTitleVariants,
} from "@/components/modals/modal.style";
import { formatCurrency } from "@/lib/format";
import { getApiErrorMessage, isHttpError } from "@/lib/http";
import { formatMessage, formatPlural, messages } from "@/messages";
import { CONTROL_SIZE, ICON_STROKE_BY_SIZE, ICON_TOKENS } from "@/tokens";

import type { CashSessionSummary, CloseCashInput } from "../../interfaces";
import {
    CASH_SESSION_EXPECTED_MISMATCH,
    CASH_SESSION_INVALID_NOTES,
    CASH_SESSION_PENDING_ORDERS,
    cleanNotes,
    CLOSE_NOTES_MAX_LENGTH,
} from "../../libs";
import HeightTransition from "../payment/HeightTransition";

import {
    closeCashBodyVariants,
    closeCashConfirmPromptVariants,
    closeCashDescriptionVariants,
    closeCashDifferenceLabelVariants,
    closeCashDifferenceValueVariants,
    closeCashDifferenceVariants,
    closeCashFooterVariants,
    closeCashListVariants,
    closeCashRowVariants,
    closeCashScreenReaderVariants,
    closeCashSectionTitleVariants,
    closeCashSectionVariants,
    closeCashValueSkeletonVariants,
    closeCashValueVariants,
} from "./close-cash-modal.style";


const COPY = messages.cashier.close;
const FORM_ID = "close-cash-form";

/**
 * Cuánto tiempo, después de pasar a confirmar, se ignora el botón. El primer
 * clic de un doble clic pide confirmar y el segundo cerraría la caja sin que
 * nadie leyera la pregunta.
 */
const CONFIRM_GUARD_MS = 400;


interface CloseCashModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /**
     * El cuadre del turno según el backend, o `null` mientras se pide o si no
     * se pudo pedir. Sin él no hay contra qué contar, así que no se cierra.
     */
    summary: CashSessionSummary | null;
    /** El cuadre falló y no se está volviendo a pedir. */
    summaryFailed: boolean;
    onRetrySummary: () => void;
    /** Hay productos en el panel sin cobrar: se avisa antes de perderlos. */
    hasPendingSale: boolean;
    /** El cierre va al backend; mientras tanto no se puede pedir otro. */
    isClosing: boolean;
    /**
     * Envía el cierre. `onRejected` devuelve el rechazo al modal, que es quien
     * sabe qué hacer con cada uno: pedir recontar, marcar la nota o bloquear.
     */
    onConfirm: (input: CloseCashInput, onRejected: (error: unknown) => void) => void;
}


type Step = "count" | "confirm";


/** El tono de la diferencia: cuadra, sobra o falta. */
const differenceTone = (difference: number | null) => {
    if (difference === null) return "empty";
    if (difference === 0) return "success";
    return difference > 0 ? "info" : "error";
};


/**
 * Cierre de caja.
 *
 * Pide el conteo antes de dejar cerrar: la diferencia es la razón de ser del
 * cierre, y un turno cerrado sin contar no se puede auditar después.
 *
 * Va por bloques, en el orden en que se cuadra una caja: lo que tiene que
 * haber en el cajón, el resto del turno, el conteo y su diferencia. Las cifras
 * son las del cuadre del backend, el mismo contra el que cierra, así que
 * cuentan también lo cobrado desde otra pestaña.
 *
 * Si el conteo no cuadra aparece la nota, para explicar la diferencia, y
 * cerrar pide un segundo paso en el pie: la pregunta con la cifra y el botón
 * que dice con qué se cierra. Con la caja cuadrada se cierra en un paso.
 *
 * Se arma sobre el diálogo de Base UI y no sobre el `Modal` compartido, igual
 * que el cobro: la bajada va un escalón más pequeña que la del `Modal`, y la
 * cabecera, el cuerpo y el pie reutilizan sus estilos para que siga siendo
 * reconocible como un modal del sistema.
 *
 * Mientras el cierre va al backend no se puede cerrar el modal: si lo rechaza,
 * el conteo y la nota siguen escritos.
 */
export default function CloseCashModal({
    open,
    onOpenChange,
    summary,
    summaryFailed,
    onRetrySummary,
    hasPendingSale,
    isClosing,
    onConfirm,
}: CloseCashModalProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const notesRef = useRef<HTMLTextAreaElement>(null);
    const confirmArmedAtRef = useRef(0);

    const [counted, setCounted] = useState<number | null>(null);
    const [notes, setNotes] = useState("");
    const [step, setStep] = useState<Step>("count");

    // Lo que dijo el backend al rechazar el último intento.
    const [notesError, setNotesError] = useState<string | null>(null);
    const [mustRecount, setMustRecount] = useState(false);
    const [pendingOrdersRejected, setPendingOrdersRejected] = useState(false);

    const cashTitleId = useId();
    const shiftTitleId = useId();
    const promptId = useId();

    // Cada apertura empieza de cero, ajustado en el render y no en un efecto.
    const [wasOpen, setWasOpen] = useState(open);
    if (open !== wasOpen) {
        setWasOpen(open);
        if (open) {
            setCounted(null);
            setNotes("");
            setStep("count");
            setNotesError(null);
            setMustRecount(false);
            setPendingOrdersRejected(false);
        }
    }

    const expectedCash = summary?.cash.expectedAmount ?? null;
    const difference = counted === null || expectedCash === null ? null : counted - expectedCash;
    const isBalanced = difference === 0;
    const showNotes = difference !== null && !isBalanced;

    // El backend puede rechazar por órdenes pendientes antes de que el cuadre
    // las cuente, así que el rechazo bloquea aunque el número siga en cero.
    const pendingOrdersCount = summary?.pendingOrders.count ?? 0;
    const hasPendingOrders = pendingOrdersCount > 0 || pendingOrdersRejected;

    const canSubmit = counted !== null && summary !== null && !hasPendingOrders && !isClosing;

    const focusCount = () => requestAnimationFrame(() => inputRef.current?.focus());

    // Cambiar el conteo después de pedir confirmación invalida la pregunta,
    // que hablaba de otra cifra.
    const handleCountedChange = (value: number | null) => {
        setCounted(value);
        setStep("count");
        setMustRecount(false);
    };

    const handleNotesChange = (value: string) => {
        setNotes(value);
        setNotesError(null);
    };

    const handleRecount = () => {
        setStep("count");
        focusCount();
    };

    const handleOpenChange = (next: boolean) => {
        if (!next && isClosing) return;
        onOpenChange(next);
    };

    // Cada rechazo deja el modal en el primer paso, con lo escrito intacto. El
    // aviso general sale solo; aquí se marca lo que hay que hacer.
    const handleRejected = (error: unknown) => {
        setStep("count");

        const code = isHttpError(error) ? error.code : null;

        if (code === CASH_SESSION_EXPECTED_MISMATCH) {
            setMustRecount(true);
            focusCount();
        }

        if (code === CASH_SESSION_INVALID_NOTES) {
            setNotesError(getApiErrorMessage(error));
            requestAnimationFrame(() => notesRef.current?.focus());
        }

        if (code === CASH_SESSION_PENDING_ORDERS) setPendingOrdersRejected(true);
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!canSubmit || counted === null || expectedCash === null) return;

        if (!isBalanced && step === "count") {
            confirmArmedAtRef.current = performance.now();
            setStep("confirm");
            return;
        }

        if (performance.now() - confirmArmedAtRef.current < CONFIRM_GUARD_MS) return;

        // La nota solo viaja si se ve: con la caja cuadrada el campo no está y
        // mandar lo que quedó escrito sorprendería en el registro.
        const cleanedNotes = showNotes ? cleanNotes(notes) : undefined;

        onConfirm(
            {
                countedAmount: counted,
                expectedAmount: expectedCash,
                ...(cleanedNotes !== undefined && { notes: cleanedNotes }),
            },
            handleRejected
        );
    };

    // Una cifra del cuadre: la barra que late mientras llega, una raya si no
    // llegó, y el lector de pantalla dice lo que pasa en vez de leer la barra.
    const figure = (text: string | null, size: "inherit" | "result" = "inherit") => {
        if (text !== null) return text;
        if (summaryFailed) return COPY.differenceEmpty;

        return (
            <>
                <span aria-hidden="true" className={closeCashValueSkeletonVariants({ size })} />
                <span className={closeCashScreenReaderVariants()}>{COPY.valuePending}</span>
            </>
        );
    };

    const amount = (value: number | undefined) =>
        value === undefined ? null : formatCurrency(value);

    const confirmPrompt = difference === null || isBalanced
        ? null
        : formatMessage(difference > 0 ? COPY.confirmSurplus : COPY.confirmShortage, {
            amount: formatCurrency(Math.abs(difference)),
        });

    const isConfirming = step === "confirm" && confirmPrompt !== null;

    const submitLabel = !isConfirming
        ? COPY.confirm
        : difference !== null && difference > 0
            ? COPY.confirmSurplusAction
            : COPY.confirmShortageAction;

    return (
        <Dialog.Root open={open} onOpenChange={handleOpenChange}>
            <Dialog.Portal>
                <Dialog.Backdrop className={modalBackdropVariants()} />

                <Dialog.Popup initialFocus={inputRef} className={modalPopupVariants({ size: "md" })}>

                    {/* ── Cabecera ─────────────────────────────────────────── */}
                    <div className={modalHeaderVariants()}>
                        <div className={modalHeadingVariants()}>
                            <Dialog.Title className={modalTitleVariants()}>{COPY.title}</Dialog.Title>
                            <Dialog.Description className={closeCashDescriptionVariants()}>
                                {COPY.description}
                            </Dialog.Description>
                        </div>

                        <Dialog.Close
                            aria-label={messages.components.modal.close}
                            className={modalCloseVariants()}
                        >
                            <ICON_TOKENS.CLOSE
                                size={CONTROL_SIZE.sm.iconSize}
                                strokeWidth={ICON_STROKE_BY_SIZE.sm}
                                aria-hidden="true"
                            />
                        </Dialog.Close>
                    </div>

                    {/* ── Cuerpo ───────────────────────────────────────────── */}
                    <div className={modalBodyVariants()}>
                        <form id={FORM_ID} onSubmit={handleSubmit} className={closeCashBodyVariants()}>

                            {/* Lo que impide cerrar va primero: es lo que hay
                                que resolver antes de ponerse a contar. */}
                            {summaryFailed && (
                                <Alert
                                    tone="error"
                                    size="sm"
                                    dismissible={false}
                                    title={COPY.summaryError.title}
                                    description={COPY.summaryError.description}
                                    actions={
                                        <GenericButton
                                            variant="ghost"
                                            size="sm"
                                            label={COPY.summaryError.retry}
                                            onClick={onRetrySummary}
                                        />
                                    }
                                />
                            )}

                            {hasPendingOrders && (
                                <Alert
                                    tone="error"
                                    size="sm"
                                    dismissible={false}
                                    title={pendingOrdersCount > 0
                                        ? formatPlural(COPY.pendingOrders, pendingOrdersCount)
                                        : COPY.pendingOrdersUnknown}
                                    description={COPY.pendingOrdersDetail}
                                />
                            )}

                            {mustRecount && (
                                <Alert
                                    tone="warning"
                                    size="sm"
                                    dismissible={false}
                                    title={COPY.expectedChanged.title}
                                    description={COPY.expectedChanged.description}
                                />
                            )}

                            {/* Lo que tiene que haber en el cajón */}
                            <section aria-labelledby={cashTitleId} className={closeCashSectionVariants()}>
                                <h3 id={cashTitleId} className={closeCashSectionTitleVariants()}>
                                    {COPY.cashSection}
                                </h3>

                                <dl
                                    aria-busy={summary === null && !summaryFailed}
                                    className={closeCashListVariants({ surface: "cash" })}
                                >
                                    <div className={closeCashRowVariants()}>
                                        <dt>{COPY.openingAmount}</dt>
                                        <dd className={closeCashValueVariants()}>
                                            {figure(amount(summary?.openingAmount))}
                                        </dd>
                                    </div>
                                    <div className={closeCashRowVariants()}>
                                        <dt>{COPY.cashSales}</dt>
                                        <dd className={closeCashValueVariants()}>
                                            {figure(summary
                                                ? formatMessage(COPY.addition, {
                                                    amount: formatCurrency(summary.cash.salesAmount),
                                                })
                                                : null)}
                                        </dd>
                                    </div>
                                    <div className={closeCashRowVariants({ emphasis: "result" })}>
                                        <dt>{COPY.expectedCash}</dt>
                                        <dd className={closeCashValueVariants({ size: "result" })}>
                                            {figure(amount(summary?.cash.expectedAmount), "result")}
                                        </dd>
                                    </div>
                                </dl>
                            </section>

                            {/* El resto del turno: se informa, no se cuenta */}
                            <section aria-labelledby={shiftTitleId} className={closeCashSectionVariants()}>
                                <h3 id={shiftTitleId} className={closeCashSectionTitleVariants()}>
                                    {COPY.shiftSection}
                                </h3>

                                <dl
                                    aria-busy={summary === null && !summaryFailed}
                                    className={closeCashListVariants()}
                                >
                                    <div className={closeCashRowVariants({ emphasis: "muted" })}>
                                        <dt>{COPY.transferSales}</dt>
                                        <dd className={closeCashValueVariants()}>
                                            {figure(amount(summary?.sales.byMethod.transfer.total))}
                                        </dd>
                                    </div>
                                    <div className={closeCashRowVariants({ emphasis: "muted" })}>
                                        <dt>{COPY.cardSales}</dt>
                                        <dd className={closeCashValueVariants()}>
                                            {figure(amount(summary?.sales.byMethod.card.total))}
                                        </dd>
                                    </div>
                                    <div className={closeCashRowVariants({ emphasis: "muted" })}>
                                        <dt>{COPY.salesCount}</dt>
                                        <dd className={closeCashValueVariants()}>
                                            {figure(summary
                                                ? formatPlural(messages.cashier.header.salesCount, summary.sales.count)
                                                : null)}
                                        </dd>
                                    </div>
                                    <div className={closeCashRowVariants({ emphasis: "total" })}>
                                        <dt>{COPY.totalSales}</dt>
                                        <dd className={closeCashValueVariants()}>
                                            {figure(amount(summary?.sales.total))}
                                        </dd>
                                    </div>
                                </dl>
                            </section>

                            {/* El conteo, su diferencia y, si no cuadra, por qué */}
                            <section className={closeCashSectionVariants()}>
                                <NumberField
                                    ref={inputRef}
                                    label={COPY.countedLabel}
                                    helperText={COPY.countedHelper}
                                    value={counted}
                                    onChange={handleCountedChange}
                                    prefix="$"
                                    maxDecimals={0}
                                    size="lg"
                                />

                                <div
                                    aria-live="polite"
                                    className={closeCashDifferenceVariants({ tone: differenceTone(difference) })}
                                >
                                    <span className={closeCashDifferenceLabelVariants()}>
                                        {COPY.differenceLabel}
                                    </span>
                                    <span className={closeCashDifferenceValueVariants()}>
                                        {difference === null
                                            ? COPY.differenceEmpty
                                            : isBalanced
                                                ? COPY.balanced
                                                : formatMessage(difference > 0 ? COPY.surplus : COPY.shortage, {
                                                    amount: formatCurrency(Math.abs(difference)),
                                                })}
                                    </span>
                                </div>

                                <HeightTransition>
                                    {showNotes && (
                                        <TextAreaField
                                            ref={notesRef}
                                            label={COPY.notesLabel}
                                            placeholder={COPY.notesPlaceholder}
                                            helperText={COPY.notesHelper}
                                            value={notes}
                                            onChange={handleNotesChange}
                                            maxLength={CLOSE_NOTES_MAX_LENGTH}
                                            rows={2}
                                            {...(notesError !== null && { error: notesError })}
                                        />
                                    )}
                                </HeightTransition>
                            </section>

                            {hasPendingSale && (
                                <Alert tone="warning" size="sm" dismissible={false} title={COPY.pendingSale} />
                            )}
                        </form>
                    </div>

                    {/* ── Pie ──────────────────────────────────────────────── */}
                    {/* "Seguir vendiendo" en `ghost` y no en `secondary`: la
                        etiqueta de `secondary` es tan clara que se leía como un
                        botón apagado. En el segundo paso el mismo botón vuelve
                        al conteo en vez de cerrar el modal. */}
                    <div className={modalFooterVariants({ className: closeCashFooterVariants() })}>
                        {isConfirming && (
                            <p
                                id={promptId}
                                role="status"
                                className={closeCashConfirmPromptVariants({
                                    tone: difference !== null && difference > 0 ? "info" : "error",
                                })}
                            >
                                {confirmPrompt}
                            </p>
                        )}

                        <GenericButton
                            variant="ghost"
                            label={isConfirming ? COPY.recount : COPY.cancel}
                            disabled={isClosing}
                            onClick={isConfirming ? handleRecount : () => handleOpenChange(false)}
                        />
                        <GenericButton
                            type="submit"
                            form={FORM_ID}
                            label={submitLabel}
                            disabled={!canSubmit}
                            aria-describedby={isConfirming ? promptId : undefined}
                        />
                    </div>
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    );
};
