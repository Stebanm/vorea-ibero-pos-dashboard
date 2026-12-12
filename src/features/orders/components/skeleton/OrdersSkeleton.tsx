import { messages } from "@/messages";

import { ordersPageBodyVariants, ordersPageVariants } from "../../style";
import OrderCardsSkeleton from "../cards/OrderCardsSkeleton";
import {
    ordersSkeletonBlockVariants as block,
    ordersSkeletonRowVariants,
    ordersSkeletonStackVariants,
    ordersSkeletonTabsVariants,
} from "./orders-skeleton.style";


const message = messages.orders.list;


/** La pantalla entera en gris mientras llegan el listado y las cantidades. */
export default function OrdersSkeleton() {
    return (
        <div className={ordersPageVariants()}>
            {/* El título sigue existiendo para quien navega por encabezados. */}
            <h1 className="sr-only">{message.title}</h1>

            <div aria-hidden className={ordersSkeletonStackVariants({ gap: "header" })}>
                <span className={block({ shape: "title" })} />
                <span className={block({ shape: "subtitle" })} />
            </div>

            <div className={ordersPageBodyVariants()}>
                <div aria-hidden className={ordersSkeletonStackVariants()}>
                    <div className={ordersSkeletonRowVariants()}>
                        <span className={block({ shape: "search" })} />
                        <span className={block({ shape: "segmented" })} />
                    </div>

                    <div className={ordersSkeletonTabsVariants()}>
                        <span className={block()} />
                        <span className={block()} />
                        <span className={block()} />
                    </div>
                </div>

                <OrderCardsSkeleton />
            </div>
        </div>
    );
}
