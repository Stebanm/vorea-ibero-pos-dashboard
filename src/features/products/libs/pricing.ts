// ── Cálculos del precio de venta ────────────────────────────────────────────
// El margen y el precio los calcula el backend (`products/profitability`), que
// es quien revisa que precio, costo y margen cuadren. Aquí solo queda la
// pregunta de si hay un costo con el que calcular.


/** Hay costo cuando es mayor que cero. */
export const hasCost = (cost: number): boolean => cost > 0;
