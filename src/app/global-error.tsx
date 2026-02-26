"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import Link from "next/link";

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // Log error to monitoring service in production
        console.error("[GlobalError]", error);
    }, [error]);

    return (
        <html lang="en">
            <body className="min-h-screen bg-[#0F172A] text-white flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center max-w-md"
                >
                    <div className="w-20 h-20 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-6">
                        <AlertTriangle className="w-10 h-10 text-red-400" />
                    </div>
                    <h1 className="text-3xl font-extrabold mb-3">Something went wrong</h1>
                    <p className="text-slate-400 mb-8 text-sm leading-relaxed">
                        An unexpected error occurred. Our team has been notified. Please try again or return home.
                    </p>
                    <div className="flex gap-3 justify-center">
                        <button
                            onClick={reset}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition-colors"
                        >
                            <RefreshCw className="w-4 h-4" /> Try Again
                        </button>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm transition-colors"
                        >
                            <Home className="w-4 h-4" /> Go Home
                        </Link>
                    </div>
                    {error.digest && (
                        <p className="mt-6 text-xs text-slate-600">Error ID: {error.digest}</p>
                    )}
                </motion.div>
            </body>
        </html>
    );
}
