"use client";

import { CheckCircle2, Clock, Loader2, PackageCheck, Star } from "lucide-react";
import { motion } from "framer-motion";

const STEPS = [
    { status: "PENDING", label: "Order Placed", icon: Clock, desc: "Waiting for freelancer to accept" },
    { status: "ACTIVE", label: "In Progress", icon: Loader2, desc: "Freelancer is working on your project" },
    { status: "DELIVERED", label: "Delivered", icon: PackageCheck, desc: "Work submitted — review and approve" },
    { status: "COMPLETED", label: "Completed", icon: CheckCircle2, desc: "Project completed successfully" },
] as const;

const STATUS_ORDER = ["PENDING", "ACTIVE", "DELIVERED", "COMPLETED"];

interface StatusTimelineProps {
    currentStatus: string;
}

export function StatusTimeline({ currentStatus }: StatusTimelineProps) {
    const currentIdx = STATUS_ORDER.indexOf(currentStatus);
    const isCancelled = currentStatus === "CANCELLED";

    if (isCancelled) {
        return (
            <div className="flex items-center gap-3 px-5 py-4 rounded-2xl bg-red-500/10 border border-red-500/20">
                <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center shrink-0">
                    <Star className="w-5 h-5 text-red-400" />
                </div>
                <div>
                    <p className="font-semibold text-red-400">Order Cancelled</p>
                    <p className="text-xs text-text-muted">This order has been cancelled</p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative">
            {/* Connecting line */}
            <div className="absolute left-5 top-5 bottom-5 w-px bg-white/10 ml-0" />

            <div className="space-y-0">
                {STEPS.map((step, i) => {
                    const done = i < currentIdx;
                    const active = i === currentIdx;
                    const Icon = step.icon;

                    return (
                        <motion.div
                            key={step.status}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.08 }}
                            className="flex items-start gap-4 pl-0 relative pb-6 last:pb-0"
                        >
                            {/* Dot */}
                            <div className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${done ? "bg-primary-600 border-primary-500 shadow-glow-sm" :
                                    active ? "bg-primary-600/20 border-primary-500 animate-pulse" :
                                        "bg-white/5 border-white/10"
                                }`}>
                                <Icon className={`w-4 h-4 ${done ? "text-white" :
                                        active ? "text-primary-400" :
                                            "text-text-muted"
                                    } ${active && step.status === "ACTIVE" ? "animate-spin" : ""}`} />
                            </div>

                            {/* Content */}
                            <div className={`pt-1.5 ${!active && !done ? "opacity-40" : ""}`}>
                                <p className={`font-semibold text-sm ${done || active ? "text-text-primary" : "text-text-muted"}`}>
                                    {step.label}
                                    {active && <span className="ml-2 text-xs font-normal text-primary-400">● Current</span>}
                                </p>
                                <p className="text-xs text-text-muted mt-0.5">{step.desc}</p>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}
