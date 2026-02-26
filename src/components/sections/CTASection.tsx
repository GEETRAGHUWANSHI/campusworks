"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Briefcase, Zap, Star } from "lucide-react";

export default function CTASection() {
    return (
        <section className="py-24 relative overflow-hidden">
            <div className="section-container">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                    className="relative glass-card p-10 sm:p-16 text-center overflow-hidden"
                >
                    {/* Background glow */}
                    <div className="glow-orb w-96 h-96 bg-primary-600/25 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                    <div className="glow-orb w-64 h-64 bg-accent/15 -top-16 -right-16" />
                    <div className="glow-orb w-64 h-64 bg-primary-800/20 -bottom-16 -left-16" />

                    {/* Content */}
                    <div className="relative z-10">
                        <div className="flex items-center justify-center gap-2 mb-4">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                            ))}
                            <span className="text-text-secondary text-sm ml-1">
                                Trusted by 12,000+ students
                            </span>
                        </div>

                        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-text-primary mb-6 leading-tight">
                            Ready to unlock your{" "}
                            <span className="gradient-text">campus potential</span>?
                        </h2>

                        <p className="text-lg text-text-secondary max-w-2xl mx-auto mb-10">
                            Whether you need work done or you have skills to offer — CampusWorks
                            is your platform. Join thousands of students already earning, hiring, and collaborating.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link href="/signup" className="btn-primary text-lg px-8 py-4 w-full sm:w-auto">
                                <Zap className="w-5 h-5" />
                                Start for Free
                                <ArrowRight className="w-5 h-5" />
                            </Link>
                            <Link href="/explore" className="btn-secondary text-lg px-8 py-4 w-full sm:w-auto">
                                <Briefcase className="w-5 h-5" />
                                Browse Gigs
                            </Link>
                        </div>

                        <p className="text-xs text-text-muted mt-6">
                            No credit card required. Free to sign up with your university email.
                        </p>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
