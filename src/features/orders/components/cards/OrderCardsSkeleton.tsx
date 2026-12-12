import { cn } from "@/lib/utils";
import { messages } from "@/messages";

import {
    orderCardBodyVariants,
    orderCardSkeletonBarVariants,
    orderCardSkeletonFactVariants,
    orderCardSkeletonRowVariants,
    orderCardSkeletonVariants,
    orderCardTimelineVariants,
    ordersGridItemVariants,
    ordersGridVariants,
} from "./order-cards.style";


const message = messages.orders.list;

/** Dos filas en un escritorio. */
const SKELETON_COUNT = 6;


/** Fantasmas de las tarjetas, con la misma caja que las reales. */
export default function OrderCardsSkeleton({ className }: { className?: string | undefined }) {
    return (
        <ul aria-busy aria-label={message.loading} className={cn(ordersGridVariants(), className)}>
            {Array.from({ length: SKELETON_COUNT }, (_, index) => (
                <li key={index} className={ordersGridItemVariants()}>
                    <div aria-hidden className={orderCardSkeletonVariants()}>
                        <div className={orderCardSkeletonRowVariants()}>
                            <span className={orderCardSkeletonBarVariants({ line: "title" })} />
                            <span className={orderCardSkeletonBarVariants({ line: "badge" })} />
                        </div>

                        <div className={orderCardBodyVariants()}>
                            <div className={orderCardSkeletonRowVariants()}>
                                <div className={orderCardSkeletonFactVariants()}>
                                    <span className={orderCardSkeletonBarVariants({ line: "label" })} />
                                    <span className={orderCardSkeletonBarVariants({ line: "value" })} />
                                </div>
                                <div className={orderCardSkeletonFactVariants({ align: "end" })}>
                                    <span className={orderCardSkeletonBarVariants({ line: "label" })} />
                                    <span className={orderCardSkeletonBarVariants({ line: "short" })} />
                                </div>
                            </div>

                            <div className={orderCardTimelineVariants()}>
                                <span className={orderCardSkeletonBarVariants({ line: "date" })} />
                                <span className={orderCardSkeletonBarVariants({ line: "waiting" })} />
                            </div>
                        </div>

                        <div className={orderCardSkeletonRowVariants()}>
                            <span className={orderCardSkeletonBarVariants({ line: "count" })} />
                            <span className={orderCardSkeletonBarVariants({ line: "total" })} />
                        </div>
                    </div>
                </li>
            ))}
        </ul>
    );
}
