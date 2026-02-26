"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
    ArrowRight,
    Sparkles,
    Star,
    Users,
    Briefcase,
    Zap,
} from "lucide-react";

const stats = [
    { value: "12,000+", label: "Student Freelancers" },
    { value: "₹2.4Cr+", label: "Earned by Students" },
    { value: "850+", label: "Active Gigs" },
    { value: "4.9★", label: "Average Rating" },
];

const floatingCards = [
    {
        icon: "💻",
        title: "React Dashboard",
        user: "Arjun K.",
        price: "₹1,200",
        rating: 5,
        category: "Coding",
        position: "top-12 right-8 lg:right-16",
        delay: 0,
    },
    {
        icon: "🎨",
        title: "UI Kit Design",
        user: "Priya S.",
        price: "₹800",
        rating: 5,
        category: "Design",
        position: "bottom-24 right-4 lg:right-8",
        delay: 0.3,
    },
    {
        icon: "✍️",
        title: "Research Paper",
        user: "Rohit M.",
        price: "₹600",
        rating: 4,
        category: "Writing",
        position: "top-36 right-36 lg:right-56",
        delay: 0.6,
    },
];

const badge = {
    icon: Sparkles,
    text: "AI-Powered Student Collaboration",
};

export default function HeroSection() {
    return (
        <section className="relative min-h-screen flex items-center pt-20 lg:pt-28 overflow-hidden">
            {/* Glow orbs */}
            <div className="glow-orb w-[600px] h-[600px] bg-primary-600/20 -top-32 -left-32 animate-pulse-slow" />
            <div className="glow-orb w-[400px] h-[400px] bg-accent/10 bottom-0 right-0 animate-pulse-slow" style={{ animationDelay: "2s" }} />

            <div className="section-container w-full">
                <div className="grid lg:grid-cols-2 gap-16 items-center">
                    {/* Left: Text */}
                    <div className="relative z-10">
                        {/* Badge */}
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-600/15 border border-primary-500/30 mb-6"
                        >
                            <Sparkles className="w-4 h-4 text-primary-400" />
                            <span className="text-sm font-medium text-primary-300">
                                {badge.text}
                            </span>
                            <div className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" />
                        </motion.div>

                        {/* Headline */}
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7, delay: 0.1 }}
                            className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-tight tracking-tight mb-6"
                        >
                            Where{" "}
                            <span className="gradient-text">Students</span>
                            <br />
                            Hire{" "}
                            <span className="relative inline-block">
                                Students
                                <motion.div
                                    initial={{ scaleX: 0 }}
                                    animate={{ scaleX: 1 }}
                                    transition={{ duration: 0.6, delay: 0.8 }}
                                    className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-primary rounded-full origin-left"
                                />
                            </span>
                        </motion.h1>

                        {/* Sub */}
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7, delay: 0.25 }}
                            className="text-lg text-text-secondary leading-relaxed mb-8 max-w-lg"
                        >
                            The marketplace built for campus life. Find talented peers for
                            coding, design, and editing — then collaborate live in shared
                            workspaces with{" "}
                            <span className="text-primary-300 font-semibold">AI assistance</span>.
                        </motion.p>

                        {/* CTA Buttons */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7, delay: 0.4 }}
                            className="flex flex-wrap gap-4 mb-10"
                        >
                            <Link href="/explore" className="btn-primary text-base px-7 py-3.5">
                                <Briefcase className="w-5 h-5" />
                                Explore Gigs
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                            <Link href="/create-gig" className="btn-secondary text-base px-7 py-3.5">
                                <Zap className="w-5 h-5" />
                                Offer a Service
                            </Link>
                        </motion.div>

                        {/* Trust indicators */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.7, delay: 0.6 }}
                            className="flex items-center gap-4"
                        >
                            {/* Avatars */}
                            <div className="flex -space-x-2">
                                {["A", "P", "R", "S", "K"].map((letter, i) => (
                                    <div
                                        key={i}
                                        className="w-9 h-9 rounded-full border-2 border-background flex items-center justify-center text-xs font-bold text-white"
                                        style={{
                                            background: `hsl(${260 + i * 20}, 70%, 55%)`,
                                        }}
                                    >
                                        {letter}
                                    </div>
                                ))}
                            </div>
                            <div>
                                <div className="flex items-center gap-0.5">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                                    ))}
                                </div>
                                <p className="text-xs text-text-muted mt-0.5">
                                    <span className="text-text-secondary font-medium">12,000+ students</span> already thriving
                                </p>
                            </div>
                        </motion.div>
                    </div>

                    {/* Right: Visual */}
                    <div className="relative hidden lg:flex items-center justify-center h-[540px]">
                        {/* Central circles */}
                        <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.8, delay: 0.3 }}
                            className="relative"
                        >
                            <div className="w-72 h-72 rounded-full border border-primary-600/20 flex items-center justify-center">
                                <div className="w-52 h-52 rounded-full border border-primary-600/30 bg-primary-600/5 flex items-center justify-center">
                                    <div className="w-32 h-32 rounded-full bg-gradient-primary flex items-center justify-center shadow-glow animate-glow-pulse">
                                        <Zap className="w-16 h-16 text-white fill-white" />
                                    </div>
                                </div>
                            </div>
                            {/* Orbit dots */}
                            {[0, 60, 120, 180, 240, 300].map((deg, i) => (
                                <motion.div
                                    key={i}
                                    className="absolute w-3 h-3 rounded-full bg-primary-400"
                                    style={{
                                        top: "50%",
                                        left: "50%",
                                        transform: `rotate(${deg}deg) translateX(140px) translateY(-50%)`,
                                        opacity: 0.6 + (i % 3) * 0.13,
                                    }}
                                    animate={{ opacity: [0.4, 1, 0.4] }}
                                    transition={{ duration: 2, delay: i * 0.4, repeat: Infinity }}
                                />
                            ))}
                        </motion.div>

                        {/* Floating gig cards */}
                        {floatingCards.map((card, i) => (
                            <motion.div
                                key={card.title}
                                initial={{ opacity: 0, scale: 0.8, y: 30 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.5 + card.delay }}
                                className={`absolute ${card.position} glass-card p-3.5 w-44 shadow-card-hover animate-float`}
                                style={{ animationDelay: `${card.delay}s` }}
                            >
                                <div className="flex items-start gap-2.5 mb-2">
                                    <span className="text-2xl">{card.icon}</span>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-semibold text-text-primary truncate">
                                            {card.title}
                                        </p>
                                        <p className="text-xs text-text-muted">{card.user}</p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="badge text-xs py-0.5 px-2">{card.category}</span>
                                    <div className="text-right">
                                        <p className="text-xs font-bold text-primary-300">{card.price}</p>
                                        <div className="flex gap-0.5">
                                            {[...Array(card.rating)].map((_, j) => (
                                                <Star key={j} className="w-2.5 h-2.5 text-yellow-400 fill-yellow-400" />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}

                        {/* AI indicator */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, delay: 1.0 }}
                            className="absolute bottom-16 left-8 glass-card px-4 py-2.5 flex items-center gap-2"
                        >
                            <div className="w-2.5 h-2.5 rounded-full bg-success animate-pulse" />
                            <span className="text-xs font-medium text-text-secondary">
                                AI matching active
                            </span>
                        </motion.div>
                    </div>
                </div>

                {/* Stats */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.7 }}
                    className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4"
                >
                    {stats.map((stat, i) => (
                        <motion.div
                            key={stat.label}
                            whileHover={{ scale: 1.03 }}
                            className="glass-card p-5 text-center"
                        >
                            <p className="text-2xl font-extrabold gradient-text">{stat.value}</p>
                            <p className="text-sm text-text-muted mt-1">{stat.label}</p>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
}
