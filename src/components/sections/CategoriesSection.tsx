"use client";

import { motion } from "framer-motion";
import { Code2, Palette, PenTool, Video, Calculator, Music } from "lucide-react";
import Link from "next/link";

const categories = [
    { name: "Coding & Dev", icon: Code2, count: 312, color: "text-blue-400", bg: "bg-blue-400/10 border-blue-400/20", href: "/explore?category=coding" },
    { name: "Design & UI", icon: Palette, count: 185, color: "text-pink-400", bg: "bg-pink-400/10 border-pink-400/20", href: "/explore?category=design" },
    { name: "Writing & Editing", icon: PenTool, count: 147, color: "text-green-400", bg: "bg-green-400/10 border-green-400/20", href: "/explore?category=writing" },
    { name: "Video & Media", icon: Video, count: 98, color: "text-orange-400", bg: "bg-orange-400/10 border-orange-400/20", href: "/explore?category=media" },
    { name: "Data & Analytics", icon: Calculator, count: 73, color: "text-cyan-400", bg: "bg-cyan-400/10 border-cyan-400/20", href: "/explore?category=data" },
    { name: "Music & Audio", icon: Music, count: 42, color: "text-yellow-400", bg: "bg-yellow-400/10 border-yellow-400/20", href: "/explore?category=music" },
];

export default function CategoriesSection() {
    return (
        <section className="py-20 relative">
            <div className="section-container">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-12"
                >
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-text-primary mb-3">
                        Browse by <span className="gradient-text">category</span>
                    </h2>
                    <p className="text-text-secondary">Find exactly the skill you need</p>
                </motion.div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                    {categories.map((cat, i) => {
                        const Icon = cat.icon;
                        return (
                            <motion.div
                                key={cat.name}
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: i * 0.06 }}
                                whileHover={{ y: -5 }}
                            >
                                <Link
                                    href={cat.href}
                                    className={`glass-card-hover p-5 flex flex-col items-center gap-3 text-center border ${cat.bg} group`}
                                >
                                    <div className={`w-12 h-12 rounded-lg border flex items-center justify-center ${cat.bg} group-hover:scale-110 transition-transform duration-300`}>
                                        <Icon className={`w-6 h-6 ${cat.color}`} />
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-text-primary mb-0.5">{cat.name}</p>
                                        <p className="text-xs text-text-muted">{cat.count} gigs</p>
                                    </div>
                                </Link>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
