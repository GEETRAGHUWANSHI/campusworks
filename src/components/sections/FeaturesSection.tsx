"use client";

import { motion } from "framer-motion";
import {
    Sparkles,
    Users,
    Search,
    MessageSquare,
    Bot,
    Shield,
    TrendingUp,
    Layers,
} from "lucide-react";

const features = [
    {
        icon: Search,
        color: "text-primary-400",
        bg: "bg-primary-600/10 border-primary-500/20",
        title: "Smart Gig Discovery",
        description:
            "AI reads your project description and instantly surfaces the best-matched student freelancers from thousands of profiles.",
        tag: "AI Powered",
    },
    {
        icon: Layers,
        color: "text-accent",
        bg: "bg-accent/10 border-accent/20",
        title: "Live Collaboration Workspace",
        description:
            "Every hire spawns a private real-time workspace — shared documents, whiteboard, chat, file uploads, and milestone tracker.",
        tag: "Real-Time",
    },
    {
        icon: Bot,
        color: "text-green-400",
        bg: "bg-green-400/10 border-green-400/20",
        title: "AI Writing Assistant",
        description:
            "Inside any workspace, your AI co-pilot helps generate content, fix grammar, write code snippets, and summarize documents.",
        tag: "Gemini AI",
    },
    {
        icon: Shield,
        color: "text-yellow-400",
        bg: "bg-yellow-400/10 border-yellow-400/20",
        title: "Verified Student Identity",
        description:
            "University email verification and AI-powered quality checks ensure every freelancer is a legitimate, skilled student.",
        tag: "Trusted",
    },
    {
        icon: TrendingUp,
        color: "text-pink-400",
        bg: "bg-pink-400/10 border-pink-400/20",
        title: "AI Pricing Suggestions",
        description:
            "Market-aware AI analyzes similar gigs and suggests fair price ranges so freelancers price competitively and clients pay fairly.",
        tag: "Smart Pricing",
    },
    {
        icon: MessageSquare,
        color: "text-orange-400",
        bg: "bg-orange-400/10 border-orange-400/20",
        title: "Escrow & Secure Payments",
        description:
            "Client funds are held in escrow until work is approved. Ratings, reviews, and milestone-based releases protect everyone.",
        tag: "Secure",
    },
];

const containerVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.1,
        },
    },
};

const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

export default function FeaturesSection() {
    return (
        <section id="features" className="py-24 relative overflow-hidden">
            {/* Background glow */}
            <div className="glow-orb w-96 h-96 bg-primary-600/10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

            <div className="section-container relative z-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-16"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-600/15 border border-primary-500/30 mb-4">
                        <Sparkles className="w-4 h-4 text-primary-400" />
                        <span className="text-sm font-medium text-primary-300">
                            Everything you need
                        </span>
                    </div>
                    <h2 className="text-4xl sm:text-5xl font-extrabold text-text-primary mb-4">
                        Built different.{" "}
                        <span className="gradient-text">By design.</span>
                    </h2>
                    <p className="text-lg text-text-secondary max-w-2xl mx-auto">
                        CampusWorks fuses a freelancer marketplace with real-time
                        collaboration — then layers AI on top of everything.
                    </p>
                </motion.div>

                {/* Feature grid */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-50px" }}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                    {features.map((feature, i) => {
                        const Icon = feature.icon;
                        return (
                            <motion.div
                                key={feature.title}
                                variants={cardVariants}
                                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                                className="glass-card-hover p-6 flex flex-col gap-4 group"
                            >
                                <div className="flex items-start justify-between">
                                    <div
                                        className={`w-12 h-12 rounded-lg border flex items-center justify-center ${feature.bg} group-hover:scale-110 transition-transform duration-300`}
                                    >
                                        <Icon className={`w-6 h-6 ${feature.color}`} />
                                    </div>
                                    <span className="badge text-xs">{feature.tag}</span>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-text-primary mb-2">
                                        {feature.title}
                                    </h3>
                                    <p className="text-sm text-text-secondary leading-relaxed">
                                        {feature.description}
                                    </p>
                                </div>
                                {/* Animated bottom accent */}
                                <div className="h-0.5 w-0 group-hover:w-full bg-primary text-primary-foreground rounded-full transition-all duration-500" />
                            </motion.div>
                        );
                    })}
                </motion.div>
            </div>
        </section>
    );
}
