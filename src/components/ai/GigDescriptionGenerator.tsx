"use client";

import { useState } from "react";
import { Loader2, Sparkles, Copy, Check } from "lucide-react";
import { motion } from "framer-motion";

interface GigDescriptionGeneratorProps {
    onDescriptionGenerated?: (description: string) => void;
}

export function GigDescriptionGenerator({
    onDescriptionGenerated,
}: GigDescriptionGeneratorProps) {
    const [keywords, setKeywords] = useState<string[]>([]);
    const [inputValue, setInputValue] = useState("");
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const addKeyword = () => {
        if (inputValue.trim() && !keywords.includes(inputValue.trim())) {
            const newKeywords = [...keywords, inputValue.trim()];
            setKeywords(newKeywords);
            setInputValue("");
        }
    };

    const removeKeyword = (index: number) => {
        setKeywords(keywords.filter((_, i) => i !== index));
    };

    const generateDescription = async () => {
        if (keywords.length === 0) {
            setError("Add at least one keyword");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await fetch("/api/ai/generate-description", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ keywords }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error);

            setDescription(data.description);
            onDescriptionGenerated?.(data.description);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(description);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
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
                    AI Gig Description Generator
                </h3>
            </div>

            {/* Keywords Input */}
            <div className="space-y-2">
                <label className="text-sm font-semibold text-text-primary">
                    Keywords
                </label>
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && addKeyword()}
                        placeholder="e.g., Web Design, React, UI/UX"
                        className="flex-1 input-field"
                    />
                    <button
                        onClick={addKeyword}
                        className="btn-secondary px-4 py-2"
                    >
                        Add
                    </button>
                </div>
            </div>

            {/* Keywords Display */}
            {keywords.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {keywords.map((keyword, i) => (
                        <motion.div
                            key={i}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="flex items-center gap-2 bg-primary-600/20 border border-primary-500/30 rounded-full px-3 py-1"
                        >
                            <span className="text-sm text-text-primary">
                                {keyword}
                            </span>
                            <button
                                onClick={() => removeKeyword(i)}
                                className="text-text-muted hover:text-red-400 transition-colors"
                            >
                                ✕
                            </button>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-sm text-red-300">
                    {error}
                </div>
            )}

            {/* Generate Button */}
            <button
                onClick={generateDescription}
                disabled={loading || keywords.length === 0}
                className="btn-primary w-full py-3"
            >
                {loading ? (
                    <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Generating...
                    </>
                ) : (
                    <>
                        <Sparkles className="w-4 h-4" /> Generate Description
                    </>
                )}
            </button>

            {/* Generated Description */}
            {description && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3 pt-4 border-t border-white/10"
                >
                    <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-text-primary">
                            Generated Description
                        </h4>
                        <button
                            onClick={copyToClipboard}
                            className="flex items-center gap-2 text-xs text-primary-400 hover:text-primary-300 transition-colors"
                        >
                            {copied ? (
                                <>
                                    <Check className="w-4 h-4" /> Copied!
                                </>
                            ) : (
                                <>
                                    <Copy className="w-4 h-4" /> Copy
                                </>
                            )}
                        </button>
                    </div>
                    <div className="bg-background-secondary rounded-lg p-4 text-sm text-text-secondary leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto">
                        {description}
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
}
