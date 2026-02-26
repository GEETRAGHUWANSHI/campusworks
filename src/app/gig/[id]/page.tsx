"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Star, Clock, CheckCircle2, ArrowRight, ShoppingBag,
    ChevronLeft, ChevronRight, Eye, Loader2,
    Building2, Calendar, Zap
} from "lucide-react";
import { RazorpayButton } from "@/components/payment/RazorpayButton";

interface GigDetail {
    id: string;
    title: string;
    description: string;
    price: number;
    deliveryDays: number;
    category: string;
    tags: string[];
    images: string[];
    views: number;
    user: {
        id: string;
        name: string | null;
        username: string | null;
        profileImage: string | null;
        image: string | null;
        bio: string | null;
        averageRating: number;
        isVerified: boolean;
        university: string | null;
        skills: string[];
        createdAt: string;
        _count: { ordersAsFreelancer: number; gigs: number };
    };
    orders: Array<{
        review: {
            rating: number;
            comment: string;
            createdAt: string;
            reviewer: { name: string | null; username: string | null; profileImage: string | null; image: string | null };
        } | null;
    }>;
    _count: { orders: number };
}

export default function GigDetailPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const { data: session } = useSession();

    const [gig, setGig] = useState<GigDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [imgIdx, setImgIdx] = useState(0);
    const [requirements, setRequirements] = useState("");

    useEffect(() => {
        fetch(`/api/gigs/${id}`)
            .then((r) => r.json())
            .then((data) => { setGig(data); setLoading(false); })
            .catch(() => setLoading(false));
    }, [id]);

    const reviews = gig?.orders.map((o) => o.review).filter(Boolean) ?? [];
    const avgRating = reviews.length
        ? reviews.reduce((s, r) => s + (r?.rating ?? 0), 0) / reviews.length
        : 0;



    if (loading) {
        return (
            <div className="min-h-screen pt-24 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
            </div>
        );
    }

    if (!gig) {
        return (
            <div className="min-h-screen pt-24 flex flex-col items-center justify-center gap-4">
                <div className="text-6xl">🔍</div>
                <h2 className="text-xl font-bold text-text-primary">Gig not found</h2>
                <Link href="/explore" className="btn-secondary text-sm">Back to Explore</Link>
            </div>
        );
    }

    const isOwner = session?.user?.id === gig.user.id;
    const avatar = gig.user.profileImage || gig.user.image;

    return (
        <div className="min-h-screen pt-20 pb-16">
            <div className="section-container">
                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-sm text-text-muted mb-6">
                    <Link href="/explore" className="hover:text-text-secondary transition-colors">Explore</Link>
                    <span>›</span>
                    <span className="capitalize">{gig.category.replace(/-/g, " ")}</span>
                    <span>›</span>
                    <span className="text-text-primary truncate max-w-xs">{gig.title}</span>
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* ── Left: Gig Info ── */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Title */}
                        <div>
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                                <span className="badge text-xs capitalize">{gig.category.replace(/-/g, " ")}</span>
                                {gig.tags.slice(0, 3).map((t) => (
                                    <span key={t} className="text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-text-muted">#{t}</span>
                                ))}
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary leading-tight">{gig.title}</h1>

                            {/* Rating bar */}
                            {reviews.length > 0 && (
                                <div className="flex items-center gap-3 mt-3">
                                    <div className="flex gap-0.5">
                                        {[1, 2, 3, 4, 5].map((s) => (
                                            <Star key={s} className={`w-4 h-4 ${s <= Math.round(avgRating) ? "text-yellow-400 fill-yellow-400" : "text-text-muted"}`} />
                                        ))}
                                    </div>
                                    <span className="font-bold text-text-primary">{avgRating.toFixed(1)}</span>
                                    <span className="text-text-muted text-sm">({reviews.length} reviews)</span>
                                    <div className="flex items-center gap-1 text-sm text-text-muted ml-auto">
                                        <Eye className="w-4 h-4" /> {gig.views} views
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Seller quick row */}
                        <Link href={`/profile/${gig.user.username}`} className="flex items-center gap-3 glass-card p-4 hover:border-primary-500/30 transition-colors group">
                            <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0">
                                {avatar ? (
                                    <Image src={avatar} alt={gig.user.name ?? "Seller"} width={48} height={48} className="object-cover w-full h-full" />
                                ) : (
                                    <div className="w-full h-full bg-primary text-primary-foreground flex items-center justify-center text-white font-bold">
                                        {gig.user.name?.charAt(0) ?? "U"}
                                    </div>
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                    <p className="font-semibold text-text-primary group-hover:text-primary-300 transition-colors">{gig.user.name}</p>
                                    {gig.user.isVerified && <CheckCircle2 className="w-4 h-4 text-primary-400" />}
                                </div>
                                <p className="text-sm text-text-muted">@{gig.user.username}{gig.user.university ? ` · ${gig.user.university}` : ""}</p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary-400 transition-colors" />
                        </Link>

                        {/* Image carousel */}
                        {gig.images.length > 0 && (
                            <div className="glass-card overflow-hidden rounded-lg">
                                <div className="relative aspect-video">
                                    <Image src={gig.images[imgIdx]} alt={gig.title} fill className="object-cover" />
                                    {gig.images.length > 1 && (
                                        <>
                                            <button onClick={() => setImgIdx((i) => (i - 1 + gig.images.length) % gig.images.length)}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 backdrop-blur flex items-center justify-center hover:bg-black/80 transition-colors">
                                                <ChevronLeft className="w-5 h-5 text-white" />
                                            </button>
                                            <button onClick={() => setImgIdx((i) => (i + 1) % gig.images.length)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 backdrop-blur flex items-center justify-center hover:bg-black/80 transition-colors">
                                                <ChevronRight className="w-5 h-5 text-white" />
                                            </button>
                                            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                                                {gig.images.map((_, i) => (
                                                    <button key={i} onClick={() => setImgIdx(i)}
                                                        className={`rounded-full transition-all ${i === imgIdx ? "w-6 h-2 bg-white" : "w-2 h-2 bg-white/50"}`} />
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </div>
                                {/* Thumbnail strip */}
                                {gig.images.length > 1 && (
                                    <div className="flex gap-2 p-3 border-t border-white/10">
                                        {gig.images.map((img, i) => (
                                            <button key={i} onClick={() => setImgIdx(i)}
                                                className={`relative w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${i === imgIdx ? "border-primary-500" : "border-transparent opacity-60 hover:opacity-100"}`}>
                                                <Image src={img} alt="" fill className="object-cover" />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Description */}
                        <div className="glass-card p-6">
                            <h2 className="text-lg font-bold text-text-primary mb-4">About This Gig</h2>
                            <div className="text-text-secondary leading-relaxed whitespace-pre-wrap text-sm">
                                {gig.description}
                            </div>
                        </div>

                        {/* Reviews */}
                        {reviews.length > 0 && (
                            <div className="glass-card p-6">
                                <h2 className="text-lg font-bold text-text-primary mb-5">
                                    Reviews ({reviews.length})
                                </h2>
                                <div className="space-y-5">
                                    {reviews.map((review, i) => review && (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: i * 0.06 }}
                                            className="pb-5 border-b border-white/10 last:border-0 last:pb-0"
                                        >
                                            <div className="flex items-start justify-between gap-3 mb-2">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-9 h-9 rounded-full overflow-hidden">
                                                        {review.reviewer.profileImage || review.reviewer.image ? (
                                                            <Image src={(review.reviewer.profileImage || review.reviewer.image)!} alt={review.reviewer.name ?? "R"} width={36} height={36} className="object-cover w-full h-full" />
                                                        ) : (
                                                            <div className="w-full h-full bg-primary text-primary-foreground flex items-center justify-center text-white text-xs font-bold">
                                                                {review.reviewer.name?.charAt(0) ?? "R"}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold text-text-primary">{review.reviewer.name ?? "Anonymous"}</p>
                                                        <p className="text-xs text-text-muted">@{review.reviewer.username}</p>
                                                    </div>
                                                </div>
                                                <div className="flex gap-0.5 shrink-0">
                                                    {[1, 2, 3, 4, 5].map((s) => (
                                                        <Star key={s} className={`w-3.5 h-3.5 ${s <= review.rating ? "text-yellow-400 fill-yellow-400" : "text-text-muted"}`} />
                                                    ))}
                                                </div>
                                            </div>
                                            <p className="text-sm text-text-secondary ml-11">"{review.comment}"</p>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* About Seller */}
                        <div className="glass-card p-6">
                            <h2 className="text-lg font-bold text-text-primary mb-5">About the Seller</h2>
                            <div className="flex items-start gap-4">
                                <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0">
                                    {avatar ? (
                                        <Image src={avatar} alt={gig.user.name ?? "Seller"} width={64} height={64} className="object-cover w-full h-full" />
                                    ) : (
                                        <div className="w-full h-full bg-primary text-primary-foreground flex items-center justify-center text-white text-xl font-bold">
                                            {gig.user.name?.charAt(0) ?? "U"}
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5 mb-0.5">
                                        <p className="font-bold text-text-primary">{gig.user.name}</p>
                                        {gig.user.isVerified && <CheckCircle2 className="w-4 h-4 text-primary-400" />}
                                    </div>
                                    <p className="text-sm text-text-muted mb-2">@{gig.user.username}</p>
                                    {gig.user.bio && <p className="text-sm text-text-secondary mb-3 line-clamp-3">{gig.user.bio}</p>}
                                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-text-muted mb-3">
                                        <div className="flex items-center gap-1"><ShoppingBag className="w-3.5 h-3.5" /> {gig.user._count.ordersAsFreelancer} jobs done</div>
                                        <div className="flex items-center gap-1"><Zap className="w-3.5 h-3.5" /> {gig.user._count.gigs} gigs active</div>
                                        {gig.user.university && <div className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5" /> {gig.user.university}</div>}
                                        <div className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Joined {new Date(gig.user.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</div>
                                    </div>
                                    {gig.user.skills.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5">
                                            {gig.user.skills.map((s) => <span key={s} className="badge text-xs">{s}</span>)}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <Link href={`/profile/${gig.user.username}`} className="btn-secondary text-sm w-full mt-4 justify-center">
                                View Full Profile
                            </Link>
                        </div>
                    </div>

                    {/* ── Right: Order Card ── */}
                    <div className="lg:col-span-1">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="glass-card p-6 sticky top-24"
                        >
                            {/* Price */}
                            <div className="flex items-baseline gap-1 mb-5">
                                <span className="text-sm text-text-muted">Starting at</span>
                                <span className="text-3xl font-extrabold gradient-text">₹{gig.price.toLocaleString("en-IN")}</span>
                            </div>

                            {/* Delivery */}
                            <div className="flex items-center gap-2 text-sm text-text-secondary mb-6 pb-5 border-b border-white/10">
                                <Clock className="w-4 h-4 text-primary-400" />
                                <span>Delivered in <strong className="text-text-primary">{gig.deliveryDays} day{gig.deliveryDays > 1 ? "s" : ""}</strong></span>
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-2 gap-3 mb-6">
                                {[
                                    { label: "Orders", value: gig._count.orders },
                                    { label: "Rating", value: reviews.length > 0 ? `${avgRating.toFixed(1)} ⭐` : "New" },
                                ].map(({ label, value }) => (
                                    <div key={label} className="bg-white/5 rounded-lg p-3 text-center">
                                        <p className="font-bold text-text-primary">{value}</p>
                                        <p className="text-xs text-text-muted">{label}</p>
                                    </div>
                                ))}
                            </div>

                            {isOwner ? (
                                <div className="space-y-2">
                                    <p className="text-xs text-center text-text-muted mb-3">This is your gig</p>
                                    <Link href={`/create-gig?edit=${gig.id}`} className="btn-secondary w-full justify-center text-sm">Edit Gig</Link>
                                </div>
                            ) : !session ? (
                                <>
                                    <textarea value={requirements} onChange={(e) => setRequirements(e.target.value)} placeholder="Describe your requirements..." rows={3} className="input-field resize-none text-sm mb-4" />
                                    <Link href={`/auth/login?callbackUrl=/gig/${gig.id}`} className="btn-primary w-full py-4 text-base justify-center">
                                        <ShoppingBag className="w-5 h-5" /> Sign in to Hire
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <textarea value={requirements} onChange={(e) => setRequirements(e.target.value)} placeholder="Describe your requirements, goals, or any special requests..." rows={4} className="input-field resize-none text-sm mb-4" />
                                    <RazorpayButton
                                        gigId={gig.id}
                                        gigTitle={gig.title}
                                        price={gig.price}
                                        freelancerName={gig.user.name ?? "Freelancer"}
                                        requirements={requirements}
                                        userName={session.user?.name ?? ""}
                                        userEmail={session.user?.email ?? ""}
                                    />
                                </>
                            )}
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
}
