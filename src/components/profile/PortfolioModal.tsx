"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
    X, ChevronLeft, ChevronRight, ExternalLink, Github,
    Calendar, Wrench, Star, Eye
} from "lucide-react";
import { PortfolioItem } from "@/types/profile";

interface PortfolioModalProps {
    item: PortfolioItem;
    onClose: () => void;
}

export function PortfolioModal({ item, onClose }: PortfolioModalProps) {
    const [imgIdx, setImgIdx] = useState(0);

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="glass-card w-full max-w-3xl max-h-[90vh] overflow-y-auto"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Image carousel */}
                    {item.images.length > 0 && (
                        <div className="relative aspect-video bg-background-secondary rounded-t-2xl overflow-hidden">
                            {item.images[imgIdx].startsWith("data:") ? (
                                <img
                                    src={item.images[imgIdx]}
                                    alt={item.title}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <Image
                                    src={item.images[imgIdx]}
                                    alt={item.title}
                                    fill
                                    className="object-cover"
                                />
                            )}
                            {item.images.length > 1 && (
                                <>
                                    <button
                                        onClick={() => setImgIdx((i) => (i - 1 + item.images.length) % item.images.length)}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 backdrop-blur flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                                    >
                                        <ChevronLeft className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => setImgIdx((i) => (i + 1) % item.images.length)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 backdrop-blur flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                                    >
                                        <ChevronRight className="w-5 h-5" />
                                    </button>
                                    {/* Dots */}
                                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                                        {item.images.map((_, i) => (
                                            <button
                                                key={i}
                                                onClick={() => setImgIdx(i)}
                                                className={`w-2 h-2 rounded-full transition-all ${i === imgIdx ? "bg-white w-5" : "bg-white/50"}`}
                                            />
                                        ))}
                                    </div>
                                </>
                            )}
                            {/* Close */}
                            <button
                                onClick={onClose}
                                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/60 backdrop-blur flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                            {/* Featured badge */}
                            {item.featured && (
                                <div className="absolute top-3 left-3 flex items-center gap-1 px-3 py-1 rounded-full bg-primary-600/90 backdrop-blur text-xs font-semibold text-white">
                                    <Star className="w-3 h-3 fill-white" /> Featured
                                </div>
                            )}
                        </div>
                    )}

                    {/* Info */}
                    <div className="p-6 space-y-5">
                        <div className="flex items-start justify-between gap-4">
                            <h2 className="text-2xl font-bold text-text-primary">{item.title}</h2>
                            <div className="flex gap-2 shrink-0">
                                {item.liveUrl && (
                                    <a href={item.liveUrl} target="_blank" rel="noopener noreferrer"
                                        className="btn-secondary text-xs px-3 py-2 gap-1.5">
                                        <Eye className="w-3.5 h-3.5" /> Live Demo
                                    </a>
                                )}
                                {item.sourceUrl && (
                                    <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer"
                                        className="btn-secondary text-xs px-3 py-2 gap-1.5">
                                        <Github className="w-3.5 h-3.5" /> Source
                                    </a>
                                )}
                            </div>
                        </div>

                        {item.completedAt && (
                            <div className="flex items-center gap-2 text-sm text-text-muted">
                                <Calendar className="w-4 h-4" />
                                Completed {new Date(item.completedAt).toLocaleDateString("en-IN", { year: "numeric", month: "long" })}
                            </div>
                        )}

                        <p className="text-text-secondary leading-relaxed">{item.description}</p>

                        {item.tools.length > 0 && (
                            <div>
                                <div className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                                    <Wrench className="w-4 h-4" /> Tools Used
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {item.tools.map((tool) => (
                                        <span key={tool} className="badge text-xs">{tool}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
