"use client";

import { motion } from "framer-motion";
import { Search, CreditCard, Laptop, CheckCircle2, ArrowRight } from "lucide-react";

const steps = [
    {
        step: "01",
        icon: Search,
        title: "Describe Your Project",
        description:
            "Tell us what you need in plain language. Our AI instantly shows you the most relevant student freelancers based on skills, ratings, and past work.",
        color: "from-primary-600 to-primary-400",
        shadow: "shadow-glow-sm",
    },
    {
        step: "02",
        icon: CreditCard,
        title: "Hire & Pay Securely",
        description:
            "Browse profiles, review portfolios, and place your order. Payment is held in escrow — you only release it when you're 100% satisfied.",
        color: "from-accent to-primary-400",
        shadow: "shadow-glow-cyan",
    },
    {
        step: "03",
        icon: Laptop,
        title: "Collaborate in Real-Time",
        description:
            "A private workspace opens instantly — shared editor, whiteboard, AI assistant, and milestones tracker. Work together seamlessly.",
        color: "from-green-500 to-accent",
        shadow: "shadow-[0_0_20px_rgba(16,185,129,0.3)]",
    },
    {
        step: "04",
        icon: CheckCircle2,
        title: "Review & Get Paid",
        description:
            "Approve the delivery, leave a review, and the freelancer gets paid. Build your campus reputation with every completed project.",
        color: "from-yellow-500 to-orange-400",
        shadow: "shadow-[0_0_20px_rgba(245,158,11,0.3)]",
    },
];

export default function HowItWorksSection() {
    return (
        <section id="how-it-works" className="py-24 relative">
            <div className="section-container">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-16"
                >
                    <h2 className="text-4xl sm:text-5xl font-extrabold text-text-primary mb-4">
                        How it <span className="gradient-text">works</span>
                    </h2>
                    <p className="text-lg text-text-secondary max-w-xl mx-auto">
                        From idea to delivered project in four simple steps.
                    </p>
                </motion.div>

                {/* Steps */}
                <div className="relative">
                    {/* Connector line (desktop) */}
                    <div className="hidden lg:block absolute top-16 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-primary-600/0 via-primary-600/40 to-primary-600/0" />

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {steps.map((step, i) => {
                            const Icon = step.icon;
                            return (
                                <motion.div
                                    key={step.step}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.5, delay: i * 0.12 }}
                                    className="flex flex-col items-center text-center group"
                                >
                                    {/* Icon circle */}
                                    <div className="relative mb-6">
                                        <div
                                            className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} ${step.shadow} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
                                        >
                                            <Icon className="w-8 h-8 text-white" />
                                        </div>
                                        <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-background border border-primary-600/30 text-xs font-bold text-primary-300 flex items-center justify-center">
                                            {step.step.slice(-1)}
                                        </span>
                                    </div>
                                    <h3 className="text-lg font-semibold text-text-primary mb-2">
                                        {step.title}
                                    </h3>
                                    <p className="text-sm text-text-secondary leading-relaxed">
                                        {step.description}
                                    </p>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* CTA nudge */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                    className="text-center mt-14"
                >
                    <a href="/explore" className="btn-primary text-base px-8 py-3.5 inline-flex">
                        Browse Gigs Now
                        <ArrowRight className="w-5 h-5" />
                    </a>
                </motion.div>
            </div>
        </section>
    );
}
