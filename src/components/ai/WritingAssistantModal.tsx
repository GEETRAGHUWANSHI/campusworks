"use client";

import { useState, useEffect } from "react";
import { Loader2, Copy, Check, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

type WritingMode = "improve" | "summarize" | "code" | "grammar" | "expand";

interface WritingAssistantModalProps {
    text: string;
    onApply?: (improvedText: string) => void;
    onClose?: () => void;
}

const MODES: Record<WritingMode, { label: string; description: string }> = {
    improve: { label: "Improve", description: "Enhance clarity and professionalism" },
    summarize: { label: "Summarize", description: "Condense to key points" },
    code: { label: "Code Review", description: "Best practices and readability" },
    grammar: { label: "Grammar", description: "Fix errors and polish" },
    expand: { label: "Expand", description: "Add detail and examples" },
};

export function WritingAssistantModal({ text, onApply, onClose }: WritingAssistantModalProps) {
    const [selectedMode, setSelectedMode] = useState<WritingMode>("improve");
    const [result, setResult] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const processText = async () => {
        if (!text.trim()) {
            setError("Please enter text to process");
            return;
        }

        setLoading(true);
        setError(null);
        setResult("");

        try {
            const response = await fetch("/api/ai/writing-assistant", {
                method: "POST",
                headers: { "Content-Type": "text/event-stream" },
                body: JSON.stringify({ text, mode: selectedMode }),
            });

            if (!response.ok) throw new Error("Failed to process text");

            const reader = response.body?.getReader();
            const decoder = new TextDecoder();
            let fullText = "";

            while (reader) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value);
                const lines = chunk.split("\n");

                for (const line of lines) {
                    if (line.startsWith("data: ")) {
                        try {
                            const data = JSON.parse(line.slice(6));
                            if (data.chunk) fullText += data.chunk;
                            if (data.complete) {
                                fullText = data.text;
                            }
                            setResult(fullText);
                        } catch (e) {}
                    }
                }
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(result);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            setError("Failed to copy");
        }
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
                        Writing Assistant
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

            {/* Mode Selection */}
            <div className="space-y-2">
                <label className="text-sm font-semibold text-text-primary">
                    Select Enhancement Mode
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {(Object.entries(MODES) as [WritingMode, { label: string; description: string }][]).map(
                        ([mode, { label, description }]) => (
                            <button
                                key={mode}
                                onClick={() => setSelectedMode(mode)}
                                className={`p-3 rounded-lg border transition-all text-center text-xs sm:text-sm ${
                                    selectedMode === mode
                                        ? "bg-primary-600 border-primary-400 text-white"
                                        : "border-white/10 text-text-secondary hover:border-primary-500/50"
                                }`}
                                title={description}
                            >
                                {label}
                            </button>
                        )
                    )}
                </div>
            </div>

            {/* Original Text Display */}
            <div className="space-y-2">
                <label className="text-sm font-semibold text-text-primary">Original</label>
                <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-sm text-text-secondary max-h-24 overflow-y-auto">
                    {text}
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-sm text-red-300">
                    {error}
                </div>
            )}

            {/* Process Button */}
            <button
                onClick={processText}
                disabled={loading}
                className="btn-primary w-full py-3"
            >
                {loading ? (
                    <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                    </>
                ) : (
                    <>
                        <Sparkles className="w-4 h-4" /> Enhance with AI
                    </>
                )}
            </button>

            {/* Result Display */}
            {result && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-2 p-4 rounded-lg bg-primary-600/10 border border-primary-500/20"
                >
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-semibold text-text-primary">
                            Enhanced Result
                        </label>
                        <button
                            onClick={copyToClipboard}
                            className="p-2 rounded-lg hover:bg-white/10 transition-colors flex items-center gap-1 text-xs"
                        >
                            {copied ? (
                                <>
                                    <Check className="w-4 h-4 text-green-400" /> Copied
                                </>
                            ) : (
                                <>
                                    <Copy className="w-4 h-4" /> Copy
                                </>
                            )}
                        </button>
                    </div>
                    <div className="text-sm text-text-primary bg-white/5 p-3 rounded border border-white/10 max-h-32 overflow-y-auto">
                        {result}
                    </div>
                    {onApply && (
                        <button
                            onClick={() => onApply(result)}
                            className="btn-secondary w-full py-2 text-sm mt-2"
                        >
                            Apply Changes
                        </button>
                    )}
                </motion.div>
            )}
        </motion.div>
    );
}
