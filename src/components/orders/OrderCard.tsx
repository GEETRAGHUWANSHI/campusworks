"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Clock, CheckCircle2, Loader2, PackageCheck, XCircle, ArrowRight } from "lucide-react";

export type OrderStatus = "PENDING" | "ACTIVE" | "DELIVERED" | "COMPLETED" | "CANCELLED";

interface OrderCardData {
    id: string;
    amount: number;
    status: OrderStatus;
    deliveryDate: string;
    createdAt: string;
    gig: { id: string; title: string; images: string[] };
    client: { name: string | null; username: string | null; profileImage: string | null; image: string | null };
    freelancer: { name: string | null; username: string | null; profileImage: string | null; image: string | null };
}

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; bg: string; icon: any }> = {
    PENDING: { label: "Pending", color: "text-yellow-400", bg: "bg-yellow-400/10 border-yellow-400/30", icon: Clock },
    ACTIVE: { label: "In Progress", color: "text-primary-400", bg: "bg-primary-400/10 border-primary-400/30", icon: Loader2 },
    DELIVERED: { label: "Delivered", color: "text-blue-400", bg: "bg-blue-400/10 border-blue-400/30", icon: PackageCheck },
    COMPLETED: { label: "Completed", color: "text-green-400", bg: "bg-green-400/10 border-green-400/30", icon: CheckCircle2 },
    CANCELLED: { label: "Cancelled", color: "text-red-400", bg: "bg-red-400/10 border-red-400/30", icon: XCircle },
};

interface Props {
    order: OrderCardData;
    viewAs: "client" | "freelancer";
    index?: number;
}

export function OrderCard({ order, viewAs, index = 0 }: Props) {
    const cfg = STATUS_CONFIG[order.status];
    const Icon = cfg.icon;
    const other = viewAs === "client" ? order.freelancer : order.client;
    const otherLabel = viewAs === "client" ? "Freelancer" : "Client";
    const otherAvatar = other.profileImage || other.image;
    const thumbnail = order.gig.images?.[0];

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.06 }}
            whileHover={{ y: -3 }}
        >
            <Link href={`/orders/${order.id}`} className="glass-card-hover flex flex-col sm:flex-row gap-4 p-4 group">
                {/* Thumbnail */}
                <div className="relative w-full sm:w-28 h-20 rounded-lg overflow-hidden bg-background-secondary shrink-0">
                    {thumbnail ? (
                        <Image src={thumbnail} alt={order.gig.title} fill className="object-cover group-hover:scale-105 transition-transform duration-400" />
                    ) : (
                        <div className="flex items-center justify-center h-full text-text-muted opacity-30 text-3xl">📦</div>
                    )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                        <p className="font-semibold text-text-primary text-sm line-clamp-1 group-hover:text-primary-300 transition-colors">
                            {order.gig.title}
                        </p>
                        <span className={`shrink-0 flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border ${cfg.color} ${cfg.bg}`}>
                            <Icon className="w-3 h-3" /> {cfg.label}
                        </span>
                    </div>

                    {/* Other party */}
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full overflow-hidden">
                            {otherAvatar ? (
                                <Image src={otherAvatar} alt={other.name ?? ""} width={24} height={24} className="object-cover w-full h-full" />
                            ) : (
                                <div className="w-full h-full bg-primary text-primary-foreground flex items-center justify-center text-white text-xs font-bold">
                                    {other.name?.charAt(0) ?? "?"}
                                </div>
                            )}
                        </div>
                        <p className="text-xs text-text-muted">
                            {otherLabel}: <span className="text-text-secondary">{other.name ?? `@${other.username}`}</span>
                        </p>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between mt-auto">
                        <div className="flex items-center gap-3 text-xs text-text-muted">
                            <span>Due {new Date(order.deliveryDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                            <span className="font-semibold text-text-primary">₹{order.amount.toLocaleString("en-IN")}</span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary-400 transition-colors" />
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
