"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    Loader2, CheckCircle2, ArrowRight, MessageSquare,
    Calendar, DollarSign, Clock, ExternalLink, Star, Sparkles
} from "lucide-react";
import { StatusTimeline } from "@/components/orders/StatusTimeline";
import { WritingAssistantModal } from "@/components/ai";

type OrderStatus = "PENDING" | "ACTIVE" | "DELIVERED" | "COMPLETED" | "CANCELLED";

interface OrderDetail {
    id: string;
    amount: number;
    status: OrderStatus;
    requirements: string | null;
    deliveryDate: string;
    completedAt: string | null;
    createdAt: string;
    gig: { id: string; title: string; images: string[]; category: string; deliveryDays: number };
    client: { id: string; name: string | null; username: string | null; profileImage: string | null; image: string | null };
    freelancer: { id: string; name: string | null; username: string | null; profileImage: string | null; image: string | null };
    review: { rating: number; comment: string } | null;
}

function Avatar({ src, name, size = 40 }: { src?: string | null; name: string; size?: number }) {
    if (src) return <Image src={src} alt={name} width={size} height={size} className="object-cover w-full h-full" />;
    return <div className="w-full h-full bg-primary text-primary-foreground flex items-center justify-center text-white text-sm font-bold">{name.charAt(0)}</div>;
}

export default function OrderDetailPage() {
    const { id } = useParams<{ id: string }>();
    const { data: session } = useSession();
    const router = useRouter();
    const searchParams = useSearchParams();
    const isSuccess = searchParams.get("success") === "1";

    const [order, setOrder] = useState<OrderDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Review state
    const [showReview, setShowReview] = useState(false);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [reviewLoading, setReviewLoading] = useState(false);

    // Writing Assistant state
    const [showWritingAssistant, setShowWritingAssistant] = useState(false);

    const fetchOrder = () =>
        fetch(`/api/orders/${id}`).then((r) => r.json()).then((d) => { setOrder(d); setLoading(false); });

    useEffect(() => { fetchOrder(); }, [id]);

    const takeAction = async (action: string) => {
        setActionLoading(true);
        setError(null);
        const res = await fetch(`/api/orders/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action }),
        });
        const data = await res.json();
        if (!res.ok) { setError(data.error ?? "Action failed"); setActionLoading(false); return; }
        setOrder((prev) => prev ? { ...prev, status: data.status, completedAt: data.completedAt } : prev);
        setActionLoading(false);
    };

    const submitReview = async () => {
        if (!order) return;
        setReviewLoading(true);
        await fetch("/api/reviews", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId: order.id, rating, comment }),
        });
        await fetchOrder();
        setShowReview(false);
        setReviewLoading(false);
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center pt-24"><Loader2 className="w-8 h-8 text-primary-400 animate-spin" /></div>;
    if (!order) return <div className="min-h-screen pt-24 flex flex-col items-center justify-center gap-3"><p className="text-text-primary font-semibold">Order not found</p><Link href="/orders" className="btn-secondary text-sm">Back to Orders</Link></div>;

    const isClient = session?.user?.id === order.client.id;
    const isFreelancer = session?.user?.id === order.freelancer.id;

    return (
        <div className="min-h-screen pt-20 pb-16">
            <div className="section-container max-w-4xl">

                {/* Success banner */}
                {isSuccess && (
                    <motion.div
                        initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
                        className="mb-6 flex items-center gap-3 px-5 py-4 rounded-lg bg-green-500/10 border border-green-500/30"
                    >
                        <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
                        <div>
                            <p className="font-semibold text-green-400">Payment Successful! 🎉</p>
                            <p className="text-sm text-text-muted">Your order has been placed. The freelancer will accept it soon.</p>
                        </div>
                    </motion.div>
                )}

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* ── Left: Timeline + Details ── */}
                    <div className="lg:col-span-2 space-y-5">
                        {/* Gig info */}
                        <div className="glass-card p-5">
                            <div className="flex gap-4">
                                <div className="relative w-20 h-16 rounded-lg overflow-hidden bg-background-secondary shrink-0">
                                    {order.gig.images?.[0] ? (
                                        <Image src={order.gig.images[0]} alt={order.gig.title} fill className="object-cover" />
                                    ) : (
                                        <div className="flex items-center justify-center h-full text-2xl">📦</div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <Link href={`/gig/${order.gig.id}`} className="font-semibold text-text-primary hover:text-primary-300 transition-colors flex items-center gap-1">
                                        {order.gig.title} <ExternalLink className="w-3.5 h-3.5" />
                                    </Link>
                                    <p className="text-xs text-text-muted mt-0.5 capitalize">{order.gig.category.replace(/-/g, " ")}</p>
                                    <div className="flex items-center gap-3 mt-2 text-xs text-text-muted">
                                        <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" />₹{order.amount.toLocaleString("en-IN")}</span>
                                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{order.gig.deliveryDays} days</span>
                                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />Due {new Date(order.deliveryDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Requirements */}
                            {order.requirements && (
                                <div className="mt-4 pt-4 border-t border-white/10">
                                    <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1.5">Requirements</p>
                                    <p className="text-sm text-text-secondary leading-relaxed">{order.requirements}</p>
                                </div>
                            )}
                        </div>

                        {/* Timeline */}
                        <div className="glass-card p-6">
                            <h2 className="text-base font-bold text-text-primary mb-5">Order Progress</h2>
                            <StatusTimeline currentStatus={order.status} />
                        </div>

                        {/* Action buttons */}
                        {error && <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">{error}</div>}

                        <div className="glass-card p-5 space-y-3">
                            <h2 className="text-base font-bold text-text-primary">Actions</h2>

                            {isFreelancer && order.status === "PENDING" && (
                                <button onClick={() => takeAction("accept")} disabled={actionLoading} className="btn-primary w-full py-3.5">
                                    {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CheckCircle2 className="w-4 h-4" /> Accept Order</>}
                                </button>
                            )}

                            {isFreelancer && order.status === "ACTIVE" && (
                                <button onClick={() => takeAction("deliver")} disabled={actionLoading} className="btn-primary w-full py-3.5">
                                    {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><ArrowRight className="w-4 h-4" /> Mark as Delivered</>}
                                </button>
                            )}

                            {isClient && order.status === "DELIVERED" && (
                                <>
                                    <button onClick={() => takeAction("complete")} disabled={actionLoading} className="btn-primary w-full py-3.5">
                                        {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CheckCircle2 className="w-4 h-4" /> Mark as Complete</>}
                                    </button>
                                    <p className="text-xs text-text-muted text-center">Review the delivered work above before completing</p>
                                </>
                            )}

                            {isClient && order.status === "COMPLETED" && !order.review && (
                                <button onClick={() => setShowReview(true)} className="btn-secondary w-full py-3.5">
                                    <Star className="w-4 h-4" /> Leave a Review
                                </button>
                            )}

                            {order.status === "COMPLETED" && order.completedAt && (
                                <div className="flex items-center gap-2 text-xs text-green-400 justify-center">
                                    <CheckCircle2 className="w-4 h-4" />
                                    Completed on {new Date(order.completedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                                </div>
                            )}

                            {["PENDING", "ACTIVE"].includes(order.status) && (
                                <button onClick={() => takeAction("cancel")} disabled={actionLoading} className="w-full py-3 rounded-lg text-sm text-red-400 border border-red-500/20 hover:bg-red-500/10 transition-all">
                                    Cancel Order
                                </button>
                            )}
                        </div>

                        {/* AI Writing Assistant */}
                        {["ACTIVE", "DELIVERED"].includes(order.status) && (
                            <div className="glass-card p-5">
                                <button
                                    onClick={() => setShowWritingAssistant(!showWritingAssistant)}
                                    className="flex items-center gap-2 text-primary-400 hover:text-primary-300 transition-colors text-sm font-semibold"
                                >
                                    <Sparkles className="w-4 h-4" />
                                    {showWritingAssistant ? "Close" : "Open"} Writing Assistant
                                </button>
                                {showWritingAssistant && (
                                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 pt-4 border-t border-white/10">
                                        <WritingAssistantModal
                                            text={order.requirements || ""}
                                            onApply={(_improved) => {
                                                // User can copy and use the improved text
                                                alert("Improved text is ready to copy and use in your messages!");
                                            }}
                                            onClose={() => setShowWritingAssistant(false)}
                                        />
                                    </motion.div>
                                )}
                            </div>
                        )}

                        {/* Review modal */}
                        {showReview && (
                            <div className="glass-card p-6 space-y-4 border-primary-500/30">
                                <h3 className="font-bold text-text-primary">Leave a Review</h3>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map((s) => (
                                        <button key={s} onClick={() => setRating(s)}>
                                            <Star className={`w-7 h-7 transition-colors ${s <= rating ? "text-yellow-400 fill-yellow-400" : "text-text-muted hover:text-yellow-300"}`} />
                                        </button>
                                    ))}
                                </div>
                                <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} placeholder="Share your experience working with this freelancer..." className="input-field resize-none text-sm" />
                                <div className="flex gap-3">
                                    <button onClick={() => setShowReview(false)} className="btn-secondary flex-1 py-3">Cancel</button>
                                    <button onClick={submitReview} disabled={reviewLoading || !comment.trim()} className="btn-primary flex-1 py-3">
                                        {reviewLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Submit Review"}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Existing review */}
                        {order.review && (
                            <div className="glass-card p-5">
                                <h3 className="font-bold text-text-primary mb-3 text-sm">Your Review</h3>
                                <div className="flex gap-0.5 mb-2">
                                    {[1, 2, 3, 4, 5].map((s) => <Star key={s} className={`w-4 h-4 ${s <= order.review!.rating ? "text-yellow-400 fill-yellow-400" : "text-text-muted"}`} />)}
                                </div>
                                <p className="text-sm text-text-secondary">"{order.review.comment}"</p>
                            </div>
                        )}
                    </div>

                    {/* ── Right: Parties + Order info ── */}
                    <div className="space-y-5">
                        {/* Order info */}
                        <div className="glass-card p-5">
                            <h3 className="text-sm font-bold text-text-primary mb-4">Order Details</h3>
                            <div className="space-y-2.5 text-sm">
                                {[
                                    { label: "Order ID", value: `#${order.id.slice(-8).toUpperCase()}` },
                                    { label: "Amount Paid", value: `₹${order.amount.toLocaleString("en-IN")}` },
                                    { label: "Placed On", value: new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) },
                                    { label: "Due By", value: new Date(order.deliveryDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) },
                                ].filter(Boolean).map((item: any) => (
                                    <div key={item.label} className="flex justify-between gap-2">
                                        <span className="text-text-muted">{item.label}</span>
                                        <span className="text-text-secondary text-right text-xs">{item.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Client */}
                        <div className="glass-card p-5">
                            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Client</p>
                            <Link href={`/profile/${order.client.username}`} className="flex items-center gap-3 group">
                                <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                                    <Avatar src={order.client.profileImage || order.client.image} name={order.client.name ?? "C"} size={40} />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-text-primary group-hover:text-primary-300 transition-colors">{order.client.name}</p>
                                    <p className="text-xs text-text-muted">@{order.client.username}</p>
                                </div>
                            </Link>
                        </div>

                        {/* Freelancer */}
                        <div className="glass-card p-5">
                            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Freelancer</p>
                            <Link href={`/profile/${order.freelancer.username}`} className="flex items-center gap-3 group">
                                <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                                    <Avatar src={order.freelancer.profileImage || order.freelancer.image} name={order.freelancer.name ?? "F"} size={40} />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-text-primary group-hover:text-primary-300 transition-colors">{order.freelancer.name}</p>
                                    <p className="text-xs text-text-muted">@{order.freelancer.username}</p>
                                </div>
                            </Link>
                            <Link href={`/workspace?order=${order.id}`} className="btn-secondary w-full mt-4 text-sm justify-center">
                                <MessageSquare className="w-4 h-4" /> Open Workspace
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
