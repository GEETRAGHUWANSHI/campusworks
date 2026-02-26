"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ShoppingBag, Briefcase, Loader2 } from "lucide-react";
import { OrderCard, type OrderStatus } from "@/components/orders/OrderCard";

type Tab = "as_client" | "as_freelancer";

interface Order {
    id: string;
    amount: number;
    status: OrderStatus;
    deliveryDate: string;
    createdAt: string;
    gig: { id: string; title: string; images: string[] };
    client: { name: string | null; username: string | null; profileImage: string | null; image: string | null };
    freelancer: { name: string | null; username: string | null; profileImage: string | null; image: string | null };
}

export default function OrdersPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [tab, setTab] = useState<Tab>("as_client");
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (status === "unauthenticated") router.replace("/auth/login?callbackUrl=/orders");
    }, [status, router]);

    useEffect(() => {
        if (status !== "authenticated") return;
        setLoading(true);
        const role = tab === "as_client" ? "client" : "freelancer";
        fetch(`/api/orders?role=${role}`)
            .then((r) => r.json())
            .then((data) => { setOrders(Array.isArray(data) ? data : []); setLoading(false); })
            .catch(() => setLoading(false));
    }, [tab, status]);

    const statusGroups: Record<string, Order[]> = {
        active: orders.filter((o) => ["PENDING", "ACTIVE", "DELIVERED"].includes(o.status)),
        completed: orders.filter((o) => o.status === "COMPLETED"),
        cancelled: orders.filter((o) => o.status === "CANCELLED"),
    };

    return (
        <div className="min-h-screen pt-24 pb-16">
            <div className="section-container max-w-3xl">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-extrabold text-text-primary">My Orders</h1>
                    <p className="text-text-muted mt-1">Track and manage your active and past orders</p>
                </div>

                {/* Role tabs */}
                <div className="flex gap-1 p-1 bg-white/5 rounded-2xl mb-8 border border-white/10">
                    {([["as_client", ShoppingBag, "As Client"], ["as_freelancer", Briefcase, "As Freelancer"]] as const).map(([t, Icon, lbl]) => (
                        <button
                            key={t}
                            onClick={() => setTab(t)}
                            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${tab === t ? "bg-primary-600 text-white shadow-glow-sm" : "text-text-muted hover:text-text-secondary"}`}
                        >
                            <Icon className="w-4 h-4" /> {lbl}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
                    </div>
                ) : orders.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="text-6xl mb-4">📭</div>
                        <p className="text-text-secondary font-medium mb-2">No orders yet</p>
                        <p className="text-sm text-text-muted">
                            {tab === "as_client" ? "Browse gigs and place your first order." : "Create a gig to start receiving orders."}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {statusGroups.active.length > 0 && (
                            <div>
                                <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">Active ({statusGroups.active.length})</h2>
                                <div className="space-y-3">
                                    {statusGroups.active.map((o, i) => (
                                        <OrderCard key={o.id} order={o} viewAs={tab === "as_client" ? "client" : "freelancer"} index={i} />
                                    ))}
                                </div>
                            </div>
                        )}
                        {statusGroups.completed.length > 0 && (
                            <div>
                                <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">Completed ({statusGroups.completed.length})</h2>
                                <div className="space-y-3">
                                    {statusGroups.completed.map((o, i) => (
                                        <OrderCard key={o.id} order={o} viewAs={tab === "as_client" ? "client" : "freelancer"} index={i} />
                                    ))}
                                </div>
                            </div>
                        )}
                        {statusGroups.cancelled.length > 0 && (
                            <div>
                                <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">Cancelled ({statusGroups.cancelled.length})</h2>
                                <div className="space-y-3 opacity-60">
                                    {statusGroups.cancelled.map((o, i) => (
                                        <OrderCard key={o.id} order={o} viewAs={tab === "as_client" ? "client" : "freelancer"} index={i} />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
