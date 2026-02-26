"use client";

import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

const testimonials = [
    {
        name: "Aditya Sharma",
        role: "B.Tech CSE – IIT Delhi",
        avatar: "AS",
        avatarBg: "from-purple-600 to-violet-500",
        rating: 5,
        text: "I built my entire final year project UI using a designer I found on CampusWorks. The live workspace was a game-changer — it felt like she was sitting right next to me the whole time.",
        earned: "Client",
        highlight: "from-purple-600/10 to-violet-500/5",
        border: "border-purple-500/20",
    },
    {
        name: "Priya Nair",
        role: "Design Student – NID Ahmedabad",
        avatar: "PN",
        avatarBg: "from-pink-500 to-rose-400",
        rating: 5,
        text: "I've earned over ₹48,000 in my second year just doing Figma projects on CampusWorks. The AI description generator made writing gig listings effortless, and clients love how clear my proposals are.",
        earned: "₹48,000+ earned",
        highlight: "from-pink-600/10 to-rose-500/5",
        border: "border-pink-500/20",
    },
    {
        name: "Rohan Mehta",
        role: "MBA – IIM Bangalore",
        avatar: "RM",
        avatarBg: "from-cyan-500 to-blue-400",
        rating: 5,
        text: "Needed a business analyst and a coder for a startup pitch. Found both on CampusWorks in under an hour. The smart matching is scarily accurate — they were perfect fits.",
        earned: "Client",
        highlight: "from-cyan-600/10 to-blue-500/5",
        border: "border-cyan-500/20",
    },
    {
        name: "Sneha Kulkarni",
        role: "BCA Student – Pune University",
        avatar: "SK",
        avatarBg: "from-green-500 to-emerald-400",
        rating: 5,
        text: "The AI writing assistant inside the workspace is incredible. I delivered 3X faster on my editing gigs because the AI handles the repetitive parts automatically.",
        earned: "₹22,000+ earned",
        highlight: "from-green-600/10 to-emerald-500/5",
        border: "border-green-500/20",
    },
    {
        name: "Arjun Krishnan",
        role: "MCA – VIT Vellore",
        avatar: "AK",
        avatarBg: "from-orange-500 to-amber-400",
        rating: 5,
        text: "CampusWorks taught me that my college skills have real market value. The payment system is fast and the escrow gives clients confidence. My ratings speak for themselves.",
        earned: "₹61,000+ earned",
        highlight: "from-orange-600/10 to-amber-500/5",
        border: "border-orange-500/20",
    },
    {
        name: "Meera Joshi",
        role: "B.Des – Symbiosis, Pune",
        avatar: "MJ",
        avatarBg: "from-indigo-500 to-purple-400",
        rating: 5,
        text: "I was skeptical at first, but my first gig was booked within 24 hours of posting. The AI-suggested price was spot on — higher than what I would have charged on my own!",
        earned: "₹15,000+ earned",
        highlight: "from-indigo-600/10 to-purple-500/5",
        border: "border-indigo-500/20",
    },
];

export default function TestimonialsSection() {
    return (
        <section id="testimonials" className="py-24 relative overflow-hidden">
            {/* Background */}
            <div className="glow-orb w-[500px] h-[500px] bg-primary-600/10 top-0 right-0 animate-pulse-slow" />

            <div className="section-container relative z-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-16"
                >
                    <h2 className="text-4xl sm:text-5xl font-extrabold text-text-primary mb-4">
                        Loved by{" "}
                        <span className="gradient-text">students</span> across India
                    </h2>
                    <p className="text-lg text-text-secondary max-w-xl mx-auto">
                        Real stories from real students who changed how they work and earn.
                    </p>
                </motion.div>

                {/* Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {testimonials.map((t, i) => (
                        <motion.div
                            key={t.name}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: i * 0.08 }}
                            whileHover={{ y: -4 }}
                            className={`glass-card p-6 flex flex-col gap-4 bg-gradient-to-br ${t.highlight} border ${t.border} group`}
                        >
                            {/* Quote icon */}
                            <Quote className="w-8 h-8 text-primary-600/40" />

                            {/* Stars */}
                            <div className="flex gap-0.5">
                                {[...Array(t.rating)].map((_, j) => (
                                    <Star key={j} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                ))}
                            </div>

                            {/* Text */}
                            <p className="text-sm text-text-secondary leading-relaxed flex-1">
                                "{t.text}"
                            </p>

                            {/* Author */}
                            <div className="flex items-center gap-3 pt-2 border-t border-white/5">
                                <div
                                    className={`w-10 h-10 rounded-xl bg-gradient-to-br ${t.avatarBg} flex items-center justify-center text-sm font-bold text-white`}
                                >
                                    {t.avatar}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-text-primary">{t.name}</p>
                                    <p className="text-xs text-text-muted truncate">{t.role}</p>
                                </div>
                                {t.earned !== "Client" && (
                                    <span className="text-xs font-bold text-green-400 bg-green-400/10 border border-green-400/20 rounded-lg px-2 py-1 whitespace-nowrap">
                                        {t.earned}
                                    </span>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
