"use client";

// ── Pantalla de caja ────────────────────────────────────────────────────────
// Dos estados que no conviven: con la caja cerrada solo se puede abrir; con la
// caja abierta el catálogo está siempre a la vista y la venta se arma en el
// panel de la derecha, que se despliega con "Crear orden" o al tocar el primer
// producto.
//
// El cobro se congela al abrir el modal (`checkout`): la venta se vacía cuando
// el backend confirma y, sin esa copia, el modal mostraría $ 0 y ningún
// producto mientras se desvanece. El nombre, el localizador y la nota viven en
// el formulario de cobro, que por lo mismo se vacía cuando el modal ya terminó
// de cerrarse. Cuando el cobro sale bien, en su lugar entra el modal de orden
// creada, con el cambio a la vista.

import { useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { ConfirmDialog, notify, PageHeader, StatusBadge } from "@/components";
import { useMediaQuery } from "@/hooks";
import { formatCurrency } from "@/lib/format";
import { isHttpError } from "@/lib/http";
import type { Product } from "@/lib/products";
import { formatMessage, formatPlural, messages } from "@/messages";
import { BREAKPOINT } from "@/tokens";

import CashierCatalog from "../components/catalog/CashierCatalog";
import CloseCashModal from "../components/close/CloseCashModal";
import CashierHeader from "../components/header/CashierHeader";
import OpenCashScreen from "../components/open/OpenCashScreen";
import CheckoutModal from "../components/payment/CheckoutModal";
import QuickSalePanel from "../components/quick-sale/QuickSalePanel";
import QuickSaleSummaryBar from "../components/quick-sale/QuickSaleSummaryBar";
import SaleSuccessModal from "../components/success/SaleSuccessModal";
import {
    useCashRegister,
    useCashSessionSummary,
    useCashierCatalog,
    useQuickSale,
    useSaleCheckout,
} from "../hooks";
import type {
    CashSessionClosing,
    CheckoutFormValues,
    CheckoutParams,
    CloseCashInput,
    SaleDetails,
    SaleLine,
    SaleReceipt,
} from "../interfaces";
import {
    CHECKOUT_FIELD_ERRORS,
    CHECKOUT_WITHOUT_CASH_SESSION,
    cleanNotes,
    EMPTY_CHECKOUT_FORM_VALUES,
} from "../libs";
import {
    cashierMainColumnVariants,
    cashierPageVariants,
    cashierStateVariants,
    cashierWorkspaceVariants,
} from "../style";


const COPY = messages.cashier;

/** A partir de aquí el panel cabe junto al catálogo; por debajo es una hoja. */
const PANEL_INLINE_QUERY = `(min-width: ${BREAKPOINT.lg}px)`;


interface Checkout {
    total: number;
    itemCount: number;
    lines: SaleLine[];
}


/**
 * El aviso del cierre, armado con lo que guardó el backend y no con lo que
 * mostraba la pantalla: es el registro que queda del turno.
 *
 * El título dice cómo quedó la caja. Un faltante pide atención pero no es un
 * fallo, y un sobrante solo se informa, con el mismo azul que tenía en el
 * recuadro de la diferencia.
 */
function announceClosing({ difference, sales }: CashSessionClosing) {
    const description = formatPlural(COPY.close.successDetail, sales.count, {
        total: formatCurrency(sales.total),
    });

    if (difference === 0) {
        notify.success(COPY.close.successBalanced, { description });
        return;
    }

    const amount = formatCurrency(Math.abs(difference));

    if (difference < 0) {
        notify.warning(formatMessage(COPY.close.successShortage, { amount }), { description });
        return;
    }

    notify.info(formatMessage(COPY.close.successSurplus, { amount }), { description });
}


export default function Cashier() {
    const register = useCashRegister();
    const sale = useQuickSale();
    const catalog = useCashierCatalog();

    const checkoutForm = useForm<CheckoutFormValues>({
        defaultValues: EMPTY_CHECKOUT_FORM_VALUES,
        mode: "onTouched",
        reValidateMode: "onChange",
    });

    // Se marca al cobrar y se consume cuando el modal termina de cerrarse.
    // Cancelar el modal no lo marca, porque el nombre y el localizador siguen
    // siendo de la venta que quedó en el panel.
    const resetFormOnCloseRef = useRef(false);

    const isPanelInline = useMediaQuery(PANEL_INLINE_QUERY);
    const [isPanelOpen, setIsPanelOpen] = useState(false);

    const [checkout, setCheckout] = useState<Checkout | null>(null);
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    const [isCloseOpen, setIsCloseOpen] = useState(false);
    const [isDiscardOpen, setIsDiscardOpen] = useState(false);

    const saleCheckout = useSaleCheckout();

    // El cuadre solo se pide con el cierre abierto. Mientras se vuelve a pedir
    // no se muestra el anterior, y si falló tampoco: quien cuenta el cajón no
    // puede cuadrar contra una cifra que está a punto de cambiar o que ya no
    // se sabe si vale.
    const shiftSummary = useCashSessionSummary(register.session?.id ?? null, isCloseOpen);
    const closeSummary = shiftSummary.isFetching || shiftSummary.isError
        ? null
        : shiftSummary.data ?? null;
    const isSummaryFailed = shiftSummary.isError && !shiftSummary.isFetching;

    // La orden cobrada se guarda aparte de su modal por lo mismo que `checkout`:
    // se borra cuando el modal terminó de cerrarse, no antes, para que no se
    // vacíe mientras se desvanece.
    const [receipt, setReceipt] = useState<SaleReceipt | null>(null);
    const [isSuccessOpen, setIsSuccessOpen] = useState(false);

    // Tocar un producto con el panel cerrado es pedir que se abra: el producto
    // entra y el panel se despliega en el mismo gesto.
    const handleAddProduct = (product: Product) => {
        sale.add(product);
        if (isPanelInline) setIsPanelOpen(true);
    };

    // Con la venta vacía el basurero solo cierra el panel; con productos,
    // descartar es irreversible y pide confirmación antes.
    const handleDiscard = () => {
        if (sale.isEmpty) {
            setIsPanelOpen(false);
            return;
        }

        setIsDiscardOpen(true);
    };

    // La venta y lo escrito en el cobro se van juntos: la siguiente venta no
    // hereda el nombre ni el localizador de esta.
    const clearSale = () => {
        sale.clear();
        checkoutForm.reset(EMPTY_CHECKOUT_FORM_VALUES);
    };

    const handleConfirmDiscard = () => {
        setIsDiscardOpen(false);
        setIsPanelOpen(false);
        clearSale();
    };

    // El botón del panel abre el modal: ahí se anotan el cliente, el
    // localizador y, con pago anticipado, cómo paga.
    const handlePlaceOrder = () => {
        if (sale.isEmpty) return;

        // El método y lo recibido son de cada cobro y empiezan de cero; el
        // nombre, el localizador y la nota se quedan como estaban.
        checkoutForm.resetField("method");
        checkoutForm.resetField("received");

        setCheckout({
            total: sale.total,
            itemCount: sale.itemCount,
            lines: sale.lines,
        });
        setIsCheckoutOpen(true);
    };

    const handleCheckoutOpenChangeComplete = (open: boolean) => {
        if (open || !resetFormOnCloseRef.current) return;

        resetFormOnCloseRef.current = false;
        checkoutForm.reset(EMPTY_CHECKOUT_FORM_VALUES);
    };

    // Si el backend rechaza un dato concreto, como un localizador que ya está
    // en uso, el campo se marca y recibe el foco para corregirlo ahí mismo.
    const markRejectedField = (error: unknown) => {
        const rejected = isHttpError(error) && error.code !== null
            ? CHECKOUT_FIELD_ERRORS[error.code]
            : undefined;

        if (!rejected) return;

        checkoutForm.setError(
            rejected.field,
            { type: "server", message: rejected.message },
            { shouldFocus: true }
        );
    };

    const completeSale = (values: CheckoutFormValues) => {
        const session = register.session;

        // El modal no deja cobrar sin localizador; esto solo lo confirma para
        // el tipo.
        const buzzer = values.buzzer;
        if (!session || !checkout || buzzer === null) return;

        const customerName = values.customerName.trim() || undefined;
        const notes = cleanNotes(values.notes);
        const received = values.method === "cash" ? values.received ?? undefined : undefined;

        const payment = { method: values.method, ...(received !== undefined && { received }) };

        // Las notas quedan como se escribieron mientras se arma la venta; aquí
        // se recortan y las que quedaron en blanco no se envían.
        const lines = checkout.lines.map(({ notes: lineNotes, ...line }) => {
            const cleaned = cleanNotes(lineNotes);
            return cleaned === undefined ? line : { ...line, notes: cleaned };
        });

        const details: Omit<SaleDetails, "method" | "received"> = {
            lines,
            buzzer,
            ...(customerName !== undefined && { customerName }),
            ...(notes !== undefined && { notes }),
        };

        // La orden entra en la caja abierta, que no tiene por qué estar en la
        // sucursal elegida en el navbar.
        const params: CheckoutParams = { ...details, ...payment, branchId: session.branchId };

        // La pantalla solo cambia cuando el backend confirma. Si rechaza la
        // venta, el modal sigue abierto con todo lo escrito y el motivo sale
        // en el aviso.
        saleCheckout.mutate(params, {
            onError: (error) => {
                markRejectedField(error);

                // Sin caja abierta no hay dónde cobrar: el modal se cierra y la
                // pantalla cae en la apertura, pero la venta y lo escrito en el
                // cobro se quedan para cobrarla en cuanto se abra la caja.
                if (isHttpError(error) && error.code === CHECKOUT_WITHOUT_CASH_SESSION) {
                    setIsCheckoutOpen(false);
                }
            },

            onSuccess: (result) => {
                resetFormOnCloseRef.current = true;
                setIsCheckoutOpen(false);
                sale.clear();

                // La venta terminó, así que el panel se cierra y el catálogo
                // vuelve a ocupar todo el ancho. La siguiente venta lo abre al
                // tocar el primer producto.
                setIsPanelOpen(false);

                // El éxito entra en el mismo gesto en que el cobro se va: los
                // dos velos se cruzan y la pantalla no parpadea entre uno y
                // otro.
                setReceipt({ ...result, ...details, ...payment, createdAt: new Date() });
                setIsSuccessOpen(true);
            },
        });
    };

    // La pantalla solo se limpia cuando el backend confirma el cierre. Si lo
    // rechaza, por ejemplo porque quedan órdenes sin pagar, el modal sigue
    // abierto con el conteo escrito y el motivo sale en el aviso.
    // El esperado es el que se mostró en el modal y no uno recalculado aquí:
    // el backend cierra contra la cifra que vio quien contó. Si lo rechaza, el
    // modal decide qué hacer con el motivo, porque es quien tiene el conteo.
    const handleCloseCash = (input: CloseCashInput, onRejected: (error: unknown) => void) => {
        register.closeCash(input, {
            onError: onRejected,
            onSuccess: (closing) => {
                announceClosing(closing);

                setIsCloseOpen(false);
                setIsPanelOpen(false);
                clearSale();
                catalog.clear();
            },
        });
    };

    // Casi nunca se ve porque la ruta precarga la caja abierta, pero si el
    // servidor no pudo (la sesión estaba renovándose, por ejemplo) se espera
    // aquí en vez de enseñar la apertura a quien ya tiene caja abierta.
    if (register.isChecking) {
        return (
            <div className={cashierPageVariants()}>
                <PageHeader
                    title={COPY.title}
                    badge={<StatusBadge tone="neutral" size="sm" label={COPY.header.checkingStatus} />}
                />
            </div>
        );
    }

    if (!register.session) {
        return (
            <div className={cashierPageVariants()}>
                <div key="closed" className={cashierStateVariants()}>
                    <PageHeader
                        title={COPY.title}
                        badge={<StatusBadge tone="neutral" size="sm" label={COPY.header.closedStatus} />}
                    />
                    <OpenCashScreen
                        onOpen={register.openCash}
                        canOpen={register.canOpen}
                        isWithoutBranch={register.isWithoutBranch}
                        hasPendingSale={!sale.isEmpty}
                        isOpening={register.isOpening}
                    />
                </div>
            </div>
        );
    }

    const showPanelInline = isPanelInline && isPanelOpen;

    return (
        <div className={cashierPageVariants({ fixedHeight: true })}>
            <div key="open" className={cashierStateVariants()}>
                {/* El panel va a la par de la cabecera, no debajo: así ocupa
                    todo el alto de la pantalla y el total y los medios de pago
                    tienen sitio sin apretar la lista de productos. */}
                <div className={cashierWorkspaceVariants({ withPanel: showPanelInline })}>
                    <div className={cashierMainColumnVariants()}>
                        <CashierHeader
                            session={register.session}
                            pendingItems={sale.itemCount}
                            isPanelOpen={isPanelOpen}
                            onOpenPanel={() => setIsPanelOpen(true)}
                            onCloseCash={() => setIsCloseOpen(true)}
                        />

                        <CashierCatalog
                            catalog={catalog}
                            quantityOf={sale.quantityOf}
                            onAdd={handleAddProduct}
                            withSummaryBar={!isPanelInline && !sale.isEmpty}
                        />
                    </div>

                    <QuickSalePanel
                        open={isPanelOpen}
                        onOpenChange={setIsPanelOpen}
                        inline={isPanelInline}
                        lines={sale.lines}
                        total={sale.total}
                        itemCount={sale.itemCount}
                        onIncrement={sale.increment}
                        onDecrement={sale.decrement}
                        onLineNotesChange={sale.setLineNotes}
                        onDiscard={handleDiscard}
                        onPlaceOrder={handlePlaceOrder}
                    />
                </div>
            </div>

            {!isPanelInline && !isPanelOpen && !sale.isEmpty && (
                <QuickSaleSummaryBar
                    itemCount={sale.itemCount}
                    total={sale.total}
                    onOpen={() => setIsPanelOpen(true)}
                />
            )}

            {checkout && (
                <FormProvider {...checkoutForm}>
                    <CheckoutModal
                        open={isCheckoutOpen}
                        onOpenChange={setIsCheckoutOpen}
                        onOpenChangeComplete={handleCheckoutOpenChangeComplete}
                        lines={checkout.lines}
                        total={checkout.total}
                        itemCount={checkout.itemCount}
                        isProcessing={saleCheckout.isPending}
                        onConfirm={completeSale}
                    />
                </FormProvider>
            )}

            <SaleSuccessModal
                open={isSuccessOpen}
                onOpenChange={setIsSuccessOpen}
                onOpenChangeComplete={(open) => {
                    if (!open) setReceipt(null);
                }}
                receipt={receipt}
            />

            <CloseCashModal
                open={isCloseOpen}
                onOpenChange={setIsCloseOpen}
                summary={closeSummary}
                summaryFailed={isSummaryFailed}
                onRetrySummary={() => void shiftSummary.refetch()}
                hasPendingSale={!sale.isEmpty}
                isClosing={register.isClosing}
                onConfirm={handleCloseCash}
            />

            <ConfirmDialog
                open={isDiscardOpen}
                onOpenChange={setIsDiscardOpen}
                title={COPY.quickSale.discardConfirm.title}
                description={formatMessage(COPY.quickSale.discardConfirm.description, {
                    items: formatPlural(COPY.quickSale.itemCount, sale.itemCount),
                })}
                confirmLabel={COPY.quickSale.discardConfirm.confirm}
                cancelLabel={COPY.quickSale.discardConfirm.cancel}
                onConfirm={handleConfirmDiscard}
            />
        </div>
    );
};
