"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Star, Clock, CheckCircle2, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

export interface GigCardData {
    id: string;
    title: string;
    price: number;
    deliveryDays: number;
    category: string;
    images: string[];
    tags: string[];
    views: number;
    user: {
        id: string;
        name: string | null;
        username: string | null;
        profileImage: string | null;
        image: string | null;
        averageRating: number;
        isVerified: boolean;
        university: string | null;
    };
    _count: { orders: number };
}

interface GigCardProps {
    gig: GigCardData;
    index?: number;
}

export function GigCard({ gig, index = 0 }: GigCardProps) {
    const avatar = gig.user.profileImage || gig.user.image;
    const rating = gig.user.averageRating;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.06 }}
            whileHover={{ y: -6, transition: { duration: 0.2 } }}
        >
            <Link href={`/gig/${gig.id}`} className="flex flex-col glass-card overflow-hidden group h-full">
                {/* Thumbnail */}
                <div className="relative aspect-video overflow-hidden bg-background-secondary">
                    {gig.images[0] ? (
                        <Image
                            src={gig.images[0]}
                            alt={gig.title}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                    ) : (
                        <div className="flex items-center justify-center h-full bg-gradient-to-br from-primary-900/40 to-background">
                            <ShoppingBag className="w-12 h-12 text-primary-400/30" />
                        </div>
                    )}
                    {/* Category badge */}
                    <div className="absolute top-3 left-3">
                        <span className="badge text-xs backdrop-blur-md bg-black/40">{gig.category.replace(/-/g, " ")}</span>
                    </div>
                </div>

                {/* Body */}
                <div className="p-4 flex flex-col flex-1 gap-3">
                    {/* Freelancer info */}
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-white/10">
                            {avatar ? (
                                <Image src={avatar} alt={gig.user.name ?? "User"} width={32} height={32} className="object-cover w-full h-full" />
                            ) : (
                                <div className="w-full h-full bg-primary text-primary-foreground flex items-center justify-center text-white text-xs font-bold">
                                    {gig.user.name?.charAt(0) ?? "U"}
                                </div>
                            )}
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-1">
                                <p className="text-xs font-semibold text-text-primary truncate">{gig.user.name ?? gig.user.username}</p>
                                {gig.user.isVerified && <CheckCircle2 className="w-3 h-3 text-primary-400 shrink-0" />}
                            </div>
                            {gig.user.university && (
                                <p className="text-xs text-text-muted truncate">{gig.user.university}</p>
                            )}
                        </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-sm font-semibold text-text-primary leading-snug line-clamp-2 flex-1 group-hover:text-primary-300 transition-colors">
                        {gig.title}
                    </h3>

                    {/* Tags */}
                    {gig.tags.length > 0 && (
                        <div className="flex gap-1.5 flex-wrap">
                            {gig.tags.slice(0, 3).map((tag) => (
                                <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-text-muted">
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    )}

                    {/* Divider */}
                    <div className="h-px bg-white/10" />

                    {/* Footer: rating + price */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            {rating > 0 ? (
                                <div className="flex items-center gap-1">
                                    <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                                    <span className="text-xs font-semibold text-text-primary">{rating.toFixed(1)}</span>
                                    <span className="text-xs text-text-muted">({gig._count.orders})</span>
                                </div>
                            ) : (
                                <span className="text-xs text-text-muted">New</span>
                            )}
                            <div className="flex items-center gap-1 text-xs text-text-muted">
                                <Clock className="w-3.5 h-3.5" />
                                {gig.deliveryDays}d
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-text-muted leading-none mb-0.5">Starting at</p>
                            <p className="text-base font-extrabold gradient-text">₹{gig.price.toLocaleString("en-IN")}</p>
                        </div>
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
