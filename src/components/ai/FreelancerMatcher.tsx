"use client";

import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

interface FreelancerMatch {
    id: string;
    name: string;
    username: string;
    matchScore: number;
    reasoning: string;
    skills: string[];
    user?: {
        id: string;
        name: string | null;
        username: string | null;
        profileImage: string | null;
        bio: string | null;
        averageRating: number;
        _count: { gigs: number; ordersAsFreelancer: number };
    };
}

interface FreelancerMatcherProps {
    onMatched?: (matches: FreelancerMatch[]) => void;
}

export function FreelancerMatcher({ onMatched }: FreelancerMatcherProps) {
    const [projectDescription, setProjectDescription] = useState("");
    const [matches, setMatches] = useState<FreelancerMatch[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const findMatches = async () => {
        if (!projectDescription.trim()) {
            setError("Please describe your project");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await fetch("/api/ai/match-freelancers", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ projectDescription }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error);

            setMatches(data.matches);
            onMatched?.(data.matches);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 space-y-4"
        >
            <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-primary-400" />
                <h3 className="text-lg font-bold text-text-primary">
                    Smart Freelancer Matching
                </h3>
            </div>

            {/* Project Description */}
            <div className="space-y-2">
                <label className="text-sm font-semibold text-text-primary">
                    Project Description
                </label>
                <textarea
                    value={projectDescription}
                    onChange={(e) => setProjectDescription(e.target.value)}
                    placeholder="Describe your project, requirements, skills needed, timeline, budget..."
                    rows={4}
                    className="input-field resize-none text-sm"
                />
            </div>

            {/* Error Message */}
            {error && (
                <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-sm text-red-300">
                    {error}
                </div>
            )}

            {/* Find Matches Button */}
            <button
                onClick={findMatches}
                disabled={loading || !projectDescription.trim()}
                className="btn-primary w-full py-3"
            >
                {loading ? (
                    <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Finding matches...
                    </>
                ) : (
                    <>
                        <Sparkles className="w-4 h-4" /> Find Best Matches
                    </>
                )}
            </button>

            {/* Matches List */}
            {matches.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3 pt-4 border-t border-white/10"
                >
                    <h4 className="font-semibold text-text-primary">
                        Top Matches ({matches.length})
                    </h4>

                    <div className="space-y-3">
                        {matches.map((match, i) => (
                            <motion.div
                                key={match.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="glass-card-hover p-4 border border-white/10"
                            >
                                {/* Header with Score */}
                                <div className="flex items-start justify-between mb-3">
                                    {match.user && (
                                        <Link
                                            href={`/profile/${match.username}`}
                                            className="flex items-center gap-3 flex-1 group"
                                        >
                                            <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0">
                                                {match.user.profileImage && (
                                                    <Image
                                                        src={match.user.profileImage}
                                                        alt={match.name}
                                                        fill
                                                        className="object-cover"
                                                    />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-text-primary group-hover:text-primary-300 transition-colors">
                                                    {match.name}
                                                </p>
                                                <p className="text-xs text-text-muted">
                                                    @{match.username}
                                                </p>
                                            </div>
                                        </Link>
                                    )}
                                    <div className="text-right shrink-0">
                                        <div className="text-2xl font-bold gradient-text">
                                            {match.matchScore}%
                                        </div>
                                        <p className="text-xs text-text-muted">Match</p>
                                    </div>
                                </div>

                                {/* Stats */}
                                {match.user && (
                                    <div className="flex gap-4 mb-3 text-xs text-text-muted">
                                        <span>⭐ {match.user.averageRating.toFixed(1)} rating</span>
                                        <span>📦 {match.user._count.ordersAsFreelancer} jobs</span>
                                        <span>🔨 {match.user._count.gigs} gigs</span>
                                    </div>
                                )}

                                {/* Reasoning */}
                                <p className="text-sm text-text-secondary mb-3">
                                    {match.reasoning}
                                </p>

                                {/* Skills */}
                                {match.skills.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mb-3">
                                        {match.skills.slice(0, 4).map((skill) => (
                                            <span
                                                key={skill}
                                                className="text-xs px-2 py-1 rounded-full bg-primary-600/20 border border-primary-500/30 text-primary-300"
                                            >
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                {/* View Profile Link */}
                                <Link
                                    href={`/profile/${match.username}`}
                                    className="text-xs text-primary-400 hover:text-primary-300 transition-colors"
                                >
                                    View Profile →
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
}
