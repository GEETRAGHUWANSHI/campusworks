"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
    Star, MapPin, Globe, Github, Linkedin, Twitter, Instagram,
    CheckCircle2, Briefcase, Calendar, ArrowRight, MessageSquare,
    ExternalLink, Building2, Zap, Award, Eye
} from "lucide-react";
import { PortfolioModal } from "@/components/profile/PortfolioModal";
import type { UserProfile, PortfolioItem, WorkHistory, ReviewWithReviewer } from "@/types/profile";

interface Props {
    user: UserProfile;
}

const TABS = ["Portfolio", "Experience", "Reviews"] as const;
type Tab = (typeof TABS)[number];

function Avatar({ src, alt, size = 96 }: { src?: string | null; alt: string; size?: number }) {
    if (src) {
        return src.startsWith("data:") ? (
            <img src={src} alt={alt} className="w-full h-full object-cover" />
        ) : (
            <Image src={src} alt={alt} width={size} height={size} className="w-full h-full object-cover" />
        );
    }
    return (
        <div className="w-full h-full flex items-center justify-center bg-primary text-primary-foreground text-white font-bold" style={{ fontSize: size * 0.35 }}>
            {alt.charAt(0).toUpperCase()}
        </div>
    );
}

function StarRating({ rating }: { rating: number }) {
    return (
        <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className={`w-4 h-4 ${s <= rating ? "text-yellow-400 fill-yellow-400" : "text-text-muted"}`} />
            ))}
        </div>
    );
}

export default function PublicProfileClient({ user }: Props) {
    const [activeTab, setActiveTab] = useState<Tab>("Portfolio");
    const [selectedProject, setSelectedProject] = useState<PortfolioItem | null>(null);
    const socialLinks = (user.socialLinks as any) ?? {};

    const avatarSrc = user.profileImage || user.image;

    return (
        <div className="min-h-screen pt-16">
            {/* ── Cover Image ── */}
            <div className="relative h-52 sm:h-64 lg:h-72 bg-gradient-to-br from-primary-900 to-background overflow-hidden">
                {user.coverImage ? (
                    user.coverImage.startsWith("data:") ? (
                        <img src={user.coverImage} alt="Cover" className="w-full h-full object-cover opacity-60" />
                    ) : (
                        <Image src={user.coverImage} alt="Cover" fill className="object-cover opacity-60" />
                    )
                ) : (
                    <div className="absolute inset-0 bg-grid opacity-40" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
                {/* Glow orbs */}
                <div className="glow-orb w-64 h-64 bg-primary-600/20 -top-10 -right-10" />
                <div className="glow-orb w-48 h-48 bg-accent/10 -bottom-5 left-20" />
            </div>

            <div className="section-container">
                {/* ── Profile Header ── */}
                <div className="-mt-16 sm:-mt-20 pb-6 border-b border-white/10">
                    <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
                        {/* Avatar */}
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.4 }}
                            className="relative shrink-0"
                        >
                            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-lg overflow-hidden border-4 border-background shadow-sm">
                                <Avatar src={avatarSrc} alt={user.name ?? "User"} size={144} />
                            </div>
                            {user.isVerified && (
                                <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-primary-600 border-2 border-background flex items-center justify-center">
                                    <CheckCircle2 className="w-4 h-4 text-white fill-white" />
                                </div>
                            )}
                        </motion.div>

                        {/* Name + info */}
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="flex-1 min-w-0"
                        >
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                                <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary">
                                    {user.name ?? user.username}
                                </h1>
                                {user.isVerified && (
                                    <span className="badge gap-1 text-xs">
                                        <CheckCircle2 className="w-3 h-3" /> Verified
                                    </span>
                                )}
                                <span className="badge text-xs capitalize">{user.role?.toLowerCase()}</span>
                            </div>

                            <p className="text-text-muted text-sm mb-2">@{user.username}</p>

                            {user.university && (
                                <div className="flex items-center gap-1.5 text-sm text-text-secondary mb-2">
                                    <MapPin className="w-4 h-4" /> {user.university}
                                </div>
                            )}

                            {user.averageRating > 0 && (
                                <div className="flex items-center gap-2">
                                    <StarRating rating={Math.round(user.averageRating)} />
                                    <span className="text-sm font-semibold text-text-primary">{user.averageRating.toFixed(1)}</span>
                                    <span className="text-text-muted text-xs">({user.reviewsReceived?.length ?? 0} reviews)</span>
                                </div>
                            )}
                        </motion.div>

                        {/* CTA */}
                        <motion.div
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="shrink-0 flex gap-3"
                        >
                            <Link href={`/messages?to=${user.username}`} className="btn-secondary text-sm">
                                <MessageSquare className="w-4 h-4" /> Message
                            </Link>
                            <Link href={`/explore?freelancer=${user.username}`} className="btn-primary text-sm">
                                <Briefcase className="w-4 h-4" /> Hire Me
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </motion.div>
                    </div>

                    {/* Bio */}
                    {user.bio && (
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.25 }}
                            className="mt-5 text-text-secondary leading-relaxed max-w-2xl"
                        >
                            {user.bio}
                        </motion.p>
                    )}

                    {/* Skills */}
                    {user.skills?.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="flex flex-wrap gap-2 mt-4"
                        >
                            {user.skills.map((skill) => (
                                <span key={skill} className="badge text-xs">{skill}</span>
                            ))}
                        </motion.div>
                    )}

                    {/* Social Links */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.35 }}
                        className="flex flex-wrap gap-3 mt-4"
                    >
                        {user.website && (
                            <a href={user.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-primary-300 transition-colors">
                                <Globe className="w-4 h-4" /> Website
                            </a>
                        )}
                        {socialLinks.github && (
                            <a href={socialLinks.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary transition-colors">
                                <Github className="w-4 h-4" /> GitHub
                            </a>
                        )}
                        {socialLinks.linkedin && (
                            <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-blue-400 transition-colors">
                                <Linkedin className="w-4 h-4" /> LinkedIn
                            </a>
                        )}
                        {socialLinks.twitter && (
                            <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-sky-400 transition-colors">
                                <Twitter className="w-4 h-4" /> Twitter
                            </a>
                        )}
                        {socialLinks.instagram && (
                            <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-pink-400 transition-colors">
                                <Instagram className="w-4 h-4" /> Instagram
                            </a>
                        )}
                    </motion.div>
                </div>

                {/* ── Stats row ── */}
                <div className="grid grid-cols-3 gap-4 py-5 border-b border-white/10">
                    {[
                        { label: "Projects", value: user.portfolioItems?.length ?? 0, icon: Award },
                        { label: "Jobs Done", value: user._count?.ordersAsFreelancer ?? 0, icon: Briefcase },
                        { label: "Listed Gigs", value: user._count?.gigs ?? 0, icon: Zap },
                    ].map(({ label, value, icon: Icon }) => (
                        <div key={label} className="text-center">
                            <div className="flex items-center justify-center gap-1.5 mb-1">
                                <Icon className="w-4 h-4 text-primary-400" />
                                <span className="text-xl font-extrabold gradient-text">{value}</span>
                            </div>
                            <p className="text-xs text-text-muted">{label}</p>
                        </div>
                    ))}
                </div>

                {/* ── Tabs ── */}
                <div className="flex gap-1 py-4 border-b border-white/10 mb-8">
                    {TABS.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`relative px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === tab
                                    ? "text-text-primary bg-primary-600/20 border border-primary-500/30"
                                    : "text-text-muted hover:text-text-secondary hover:bg-white/5"
                                }`}
                        >
                            {tab}
                            {activeTab === tab && (
                                <motion.div layoutId="tab-indicator" className="absolute inset-0 rounded-lg border border-primary-500/30 bg-primary-600/10" style={{ zIndex: -1 }} />
                            )}
                        </button>
                    ))}
                </div>

                {/* ── Tab Content ── */}
                <AnimatePresence mode="wait">
                    {/* PORTFOLIO */}
                    {activeTab === "Portfolio" && (
                        <motion.div key="portfolio" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
                            {user.portfolioItems?.length > 0 ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pb-16">
                                    {user.portfolioItems.map((item, i) => (
                                        <motion.div
                                            key={item.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.4, delay: i * 0.07 }}
                                            whileHover={{ y: -5 }}
                                            className="glass-card-hover overflow-hidden group cursor-pointer"
                                            onClick={() => setSelectedProject(item)}
                                        >
                                            {/* Thumbnail */}
                                            <div className="relative aspect-video bg-background-secondary overflow-hidden">
                                                {item.images?.[0] ? (
                                                    item.images[0].startsWith("data:") ? (
                                                        <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                                    ) : (
                                                        <Image src={item.images[0]} alt={item.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                                                    )
                                                ) : (
                                                    <div className="flex items-center justify-center h-full text-text-muted">
                                                        <Briefcase className="w-12 h-12 opacity-30" />
                                                    </div>
                                                )}
                                                {/* Hover overlay */}
                                                <div className="absolute inset-0 bg-primary-600/0 group-hover:bg-primary-600/20 transition-colors duration-300 flex items-center justify-center">
                                                    <Eye className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 scale-75 group-hover:scale-100" />
                                                </div>
                                                {item.featured && (
                                                    <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-600/80 backdrop-blur text-xs font-semibold text-white">
                                                        <Star className="w-2.5 h-2.5 fill-white" /> Featured
                                                    </div>
                                                )}
                                                {item.images?.length > 1 && (
                                                    <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/50 backdrop-blur text-xs text-white">
                                                        +{item.images.length - 1}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Card body */}
                                            <div className="p-4">
                                                <h3 className="font-semibold text-text-primary mb-1 truncate">{item.title}</h3>
                                                <p className="text-xs text-text-muted line-clamp-2 mb-3">{item.description}</p>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {item.tools?.slice(0, 3).map((tool) => (
                                                        <span key={tool} className="badge text-xs py-0.5 px-2">{tool}</span>
                                                    ))}
                                                    {(item.tools?.length ?? 0) > 3 && (
                                                        <span className="badge text-xs py-0.5 px-2">+{item.tools.length - 3}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-20 text-text-muted">
                                    <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-30" />
                                    <p>No projects yet</p>
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* EXPERIENCE */}
                    {activeTab === "Experience" && (
                        <motion.div key="experience" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
                            {user.workHistory?.length > 0 ? (
                                <div className="space-y-4 pb-16 max-w-2xl">
                                    {user.workHistory.map((entry, i) => (
                                        <motion.div
                                            key={entry.id}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ duration: 0.4, delay: i * 0.08 }}
                                            className="glass-card p-5 flex gap-4"
                                        >
                                            {/* Timeline dot */}
                                            <div className="flex flex-col items-center gap-1 shrink-0">
                                                <div className="w-10 h-10 rounded-lg bg-primary-600/15 border border-primary-500/20 flex items-center justify-center">
                                                    <Building2 className="w-5 h-5 text-primary-400" />
                                                </div>
                                                {i < user.workHistory.length - 1 && <div className="w-px flex-1 bg-primary-600/20 mt-1" />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start justify-between gap-2 flex-wrap">
                                                    <div>
                                                        <p className="font-semibold text-text-primary">{entry.role}</p>
                                                        <p className="text-sm text-primary-300">{entry.company}</p>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-xs text-text-muted shrink-0">
                                                        <Calendar className="w-3.5 h-3.5" />
                                                        {new Date(entry.startDate).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                                                        {" – "}
                                                        {entry.isCurrent ? (
                                                            <span className="text-green-400 font-medium">Present</span>
                                                        ) : entry.endDate ? (
                                                            new Date(entry.endDate).toLocaleDateString("en-IN", { month: "short", year: "numeric" })
                                                        ) : "–"}
                                                    </div>
                                                </div>
                                                {entry.description && (
                                                    <p className="text-sm text-text-secondary mt-2 leading-relaxed">{entry.description}</p>
                                                )}
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-20 text-text-muted">
                                    <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
                                    <p>No work experience added yet</p>
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* REVIEWS */}
                    {activeTab === "Reviews" && (
                        <motion.div key="reviews" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
                            {user.reviewsReceived?.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-16">
                                    {user.reviewsReceived.map((review, i) => (
                                        <motion.div
                                            key={review.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.4, delay: i * 0.07 }}
                                            className="glass-card p-5 space-y-3"
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-lg overflow-hidden">
                                                        <Avatar src={review.reviewer?.profileImage || review.reviewer?.image} alt={review.reviewer?.name ?? "R"} size={40} />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold text-text-primary">{review.reviewer?.name ?? "Anonymous"}</p>
                                                        <p className="text-xs text-text-muted">@{review.reviewer?.username}</p>
                                                    </div>
                                                </div>
                                                <StarRating rating={review.rating} />
                                            </div>
                                            <p className="text-sm text-text-secondary leading-relaxed">"{review.comment}"</p>
                                            <p className="text-xs text-text-muted">
                                                {new Date(review.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}
                                            </p>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-20 text-text-muted">
                                    <Star className="w-12 h-12 mx-auto mb-3 opacity-30" />
                                    <p>No reviews yet</p>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Portfolio Modal */}
            {selectedProject && (
                <PortfolioModal item={selectedProject} onClose={() => setSelectedProject(null)} />
            )}
        </div>
    );
}
