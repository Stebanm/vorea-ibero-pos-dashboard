import type { RegisterOptions } from "react-hook-form";

import type { ProductFormValues } from "./products.interfaces";


export type ProductCostRules = RegisterOptions<ProductFormValues, "cost">;

export type ProductPriceRules = RegisterOptions<ProductFormValues, "price">;

export type ProductMarginRules = RegisterOptions<ProductFormValues, "margin">;
