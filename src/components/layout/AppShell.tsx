"use client";

import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

import { useSidebarLayout } from "@/context";
import { useSessionRefresh, useSessionSync } from "@/features/auth/hooks";
import { useRoleAccess } from "@/hooks";
import { LOGIN_HREF } from "@/utils";

import Sidebar from "../sidebar/Sidebar";
import { useSidebarWidthStyle } from "../sidebar/sidebar.motion";
import Navbar from "../navbar/Navbar";
import RoleGuard from "./RoleGuard";


export default function AppShell({ children }: { children: React.ReactNode }) {
    const { sidebarWidth } = useSidebarLayout();

    // El relleno lee el mismo valor animado que el ancho del sidebar: los dos
    // se mueven en el mismo fotograma y no queda hueco ni solape entre ellos.
    const widthStyle = useSidebarWidthStyle(sidebarWidth);

    const pathname = usePathname();
    const isLogin = pathname === LOGIN_HREF;

    const { isReady, hasSession } = useRoleAccess();
    const isSessionRedirecting = useSessionSync();

    useSessionRefresh(!isLogin && isReady && !isSessionRedirecting);

    // La navegación completa puede tardar después de vaciar la sesión.
    // Durante ese intervalo tampoco se montan el menú ni sus consultas.
    if (isSessionRedirecting) return null;

    if (isLogin) {
        return <>{children}</>;
    }

    if (!isReady || !hasSession) return null;

    return (
        <div className="flex min-h-screen">
            <Sidebar />

            <motion.div
                style={widthStyle}
                className="w-full bg-neutral-50 md:pl-(--sidebar-width)"
            >
                <Navbar />

                <main className="isolate mx-auto w-full max-w-screen-2xl overflow-hidden p-4 md:p-6 2xl:p-10">
                    <RoleGuard>{children}</RoleGuard>
                </main>
            </motion.div>
        </div>
    );
};
