"use client";

import { useState } from "react";
import { Loader2, AlertCircle, AlertTriangle, Info, CheckCircle, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

type ContentType = "description" | "code" | "message";

interface Issue {
    category: string;
    severity: "critical" | "warning" | "info";
    message: string;
}

interface QualityReview {
    isApproved: boolean;
    score: number;
    issues: Issue[];
    suggestions: string[];
}

interface QualityReviewerModalProps {
    content: string;
    contentType?: ContentType;
    onReview?: (review: QualityReview) => void;
    onClose?: () => void;
}

const CONTENT_TYPES: Record<ContentType, string> = {
    description: "Gig Description",
    code: "Code",
    message: "Message",
};

const SEVERITY_CONFIG = {
    critical: { color: "text-red-400", bg: "bg-red-500/20", border: "border-red-500/30", icon: AlertCircle },
    warning: { color: "text-yellow-400", bg: "bg-yellow-500/20", border: "border-yellow-500/30", icon: AlertTriangle },
    info: { color: "text-blue-400", bg: "bg-blue-500/20", border: "border-blue-500/30", icon: Info },
};

export function QualityReviewerModal({
    content,
    contentType = "description",
    onReview,
    onClose,
}: QualityReviewerModalProps) {
    const [selectedType, setSelectedType] = useState<ContentType>(contentType);
    const [review, setReview] = useState<QualityReview | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const reviewContent = async () => {
        if (!content.trim()) {
            setError("Please enter content to review");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await fetch("/api/ai/review-quality", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content, contentType: selectedType }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error);

            setReview(data);
            onReview?.(data);
        } catch (err: any) {
            setError(err.message || "Failed to review content");
            setReview({
                isApproved: false,
                score: 0,
                issues: [{ category: "error", severity: "critical", message: err.message }],
                suggestions: ["Please try again"],
            });
        } finally {
            setLoading(false);
        }
    };

    const getProgressColor = (score: number) => {
        if (score >= 80) return "bg-green-500";
        if (score >= 60) return "bg-yellow-500";
        if (score >= 40) return "bg-orange-500";
        return "bg-red-500";
    };

    const getScoreLabel = (score: number) => {
        if (score >= 90) return "Excellent";
        if (score >= 75) return "Good";
        if (score >= 60) return "Fair";
        if (score >= 40) return "Needs Work";
        return "Poor";
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-6 space-y-4 max-w-2xl"
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary-400" />
                    <h3 className="text-lg font-bold text-text-primary">
                        Quality Reviewer
                    </h3>
                </div>
                {onClose && (
                    <button
                        onClick={onClose}
                        className="text-text-muted hover:text-text-primary transition-colors"
                    >
                        ✕
                    </button>
                )}
            </div>

            {/* Content Type Selection */}
            <div className="space-y-2">
                <label className="text-sm font-semibold text-text-primary">
                    Content Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                    {(Object.entries(CONTENT_TYPES) as [ContentType, string][]).map(
                        ([type, label]) => (
                            <button
                                key={type}
                                onClick={() => setSelectedType(type)}
                                className={`p-3 rounded-lg border transition-all text-sm ${
                                    selectedType === type
                                        ? "bg-primary-600 border-primary-400 text-white"
                                        : "border-white/10 text-text-secondary hover:border-primary-500/50"
                                }`}
                            >
                                {label}
                            </button>
                        )
                    )}
                </div>
            </div>

            {/* Content Preview */}
            <div className="space-y-2">
                <label className="text-sm font-semibold text-text-primary">Content Preview</label>
                <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-sm text-text-secondary max-h-24 overflow-y-auto">
                    {content}
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-sm text-red-300">
                    {error}
                </div>
            )}

            {/* Review Button */}
            <button
                onClick={reviewContent}
                disabled={loading}
                className="btn-primary w-full py-3"
            >
                {loading ? (
                    <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Reviewing...
                    </>
                ) : (
                    <>
                        <Sparkles className="w-4 h-4" /> Review Quality
                    </>
                )}
            </button>

            {/* Review Results */}
            {review && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4 p-4 rounded-lg bg-white/5 border border-white/10"
                >
                    {/* Score Display */}
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-sm text-text-muted mb-2">Quality Score</p>
                            <div className="text-3xl font-bold gradient-text">
                                {review.score}%
                            </div>
                            <p className="text-xs text-text-muted mt-1">
                                {getScoreLabel(review.score)}
                            </p>
                        </div>

                        {/* Progress Bar */}
                        <div className="flex-1 ml-6 space-y-1">
                            <div className="h-6 rounded-lg bg-white/10 border border-white/20 overflow-hidden">
                                <div
                                    className={`h-full ${getProgressColor(review.score)} transition-all duration-500`}
                                    style={{ width: `${review.score}%` }}
                                />
                            </div>
                            <p className={`text-xs font-semibold ${
                                review.isApproved ? "text-green-400" : "text-red-400"
                            }`}>
                                {review.isApproved ? "✓ Ready to submit" : "⚠ Needs improvements"}
                            </p>
                        </div>
                    </div>

                    {/* Issues */}
                    {review.issues.length > 0 && (
                        <div className="space-y-2">
                            <h4 className="text-sm font-semibold text-text-primary">Issues Found</h4>
                            <div className="space-y-2">
                                {review.issues.map((issue, idx) => {
                                    const config = SEVERITY_CONFIG[issue.severity];
                                    const Icon = config.icon;
                                    return (
                                        <div
                                            key={idx}
                                            className={`p-3 rounded-lg border ${config.bg} ${config.border} flex gap-3`}
                                        >
                                            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${config.color}`} />
                                            <div className="text-xs">
                                                <p className={`font-semibold ${config.color} capitalize`}>
                                                    {issue.severity}
                                                </p>
                                                <p className="text-text-secondary">{issue.message}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Suggestions */}
                    {review.suggestions.length > 0 && (
                        <div className="space-y-2">
                            <h4 className="text-sm font-semibold text-text-primary">Suggestions</h4>
                            <div className="space-y-2">
                                {review.suggestions.map((suggestion, idx) => (
                                    <div
                                        key={idx}
                                        className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/30 flex gap-2 text-xs text-text-secondary"
                                    >
                                        <span className="text-blue-400 shrink-0">💡</span>
                                        <span>{suggestion}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* No Issues */}
                    {review.issues.length === 0 && review.isApproved && (
                        <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30 flex items-center gap-3 text-sm">
                            <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />
                            <span className="text-green-300">
                                Excellent! Your content is ready to go.
                            </span>
                        </div>
                    )}
                </motion.div>
            )}
        </motion.div>
    );
}
