"use client";

import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
    Eye,
    EyeOff,
    Mail,
    Lock,
    Zap,
    ArrowRight,
    AlertCircle,
    Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ── Google Icon ──────────────────────────────────────────────────────────────
function GoogleIcon() {
    return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
        </svg>
    );
}

export default function LoginPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
    const urlError = searchParams.get("error");

    const [formData, setFormData] = useState({ email: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Map NextAuth error codes to friendly messages
    useEffect(() => {
        if (urlError === "OAuthAccountNotLinked") {
            setError("This email is already linked to a different sign-in method.");
        } else if (urlError === "CredentialsSignin") {
            setError("Invalid email or password.");
        }
    }, [urlError]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
        setError(null);
    };

    const handleCredentialsLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        const result = await signIn("credentials", {
            email: formData.email,
            password: formData.password,
            redirect: false,
            callbackUrl,
        });

        setIsLoading(false);

        if (result?.error) {
            setError(
                result.error === "CredentialsSignin"
                    ? "Invalid email or password."
                    : result.error
            );
        } else if (result?.ok) {
            router.push(callbackUrl);
            router.refresh();
        }
    };

    const handleGoogleLogin = async () => {
        setIsGoogleLoading(true);
        await signIn("google", { callbackUrl });
    };

    return (
        <div className="min-h-screen flex">
            {/* ── Left panel (decorative) ── */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-primary-900 to-background items-center justify-center p-12">
                {/* Glow orbs */}
                <div className="glow-orb w-96 h-96 bg-primary-600/30 -top-20 -left-20 animate-pulse-slow" />
                <div className="glow-orb w-64 h-64 bg-accent/20 bottom-10 right-10 animate-pulse-slow" style={{ animationDelay: "2s" }} />

                <motion.div
                    initial={{ opacity: 0, x: -40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    className="relative z-10 text-center max-w-sm"
                >
                    {/* Logo */}
                    <div className="flex items-center justify-center gap-3 mb-10">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-glow">
                            <Zap className="w-7 h-7 text-white fill-white" />
                        </div>
                        <span className="text-3xl font-extrabold text-text-primary">
                            Campus<span className="gradient-text">Works</span>
                        </span>
                    </div>

                    {/* Quotes / features */}
                    <div className="space-y-6">
                        {[
                            { emoji: "⚡", text: "Real-time collaboration with your freelancer" },
                            { emoji: "🤖", text: "AI assistant built into every workspace" },
                            { emoji: "💰", text: "Earn from your campus skills" },
                            { emoji: "🎓", text: "Made exclusively for students" },
                        ].map((item, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.5, delay: 0.3 + i * 0.12 }}
                                className="flex items-center gap-3 glass-card px-5 py-3.5 text-left"
                            >
                                <span className="text-2xl">{item.emoji}</span>
                                <p className="text-sm text-text-secondary">{item.text}</p>
                            </motion.div>
                        ))}
                    </div>

                    <p className="text-xs text-text-muted mt-8">
                        Join 12,000+ students already on the platform
                    </p>
                </motion.div>
            </div>

            {/* ── Right panel (form) ── */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative">
                {/* Mobile logo */}
                <div className="absolute top-6 left-6 flex lg:hidden items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-gradient-primary flex items-center justify-center">
                        <Zap className="w-4 h-4 text-white fill-white" />
                    </div>
                    <span className="text-lg font-bold text-text-primary">
                        Campus<span className="gradient-text">Works</span>
                    </span>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="w-full max-w-md"
                >
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-extrabold text-text-primary mb-2">
                            Welcome back 👋
                        </h1>
                        <p className="text-text-secondary">
                            Don&apos;t have an account?{" "}
                            <Link
                                href="/auth/signup"
                                className="text-primary-400 hover:text-primary-300 font-semibold transition-colors"
                            >
                                Sign up free
                            </Link>
                        </p>
                    </div>

                    {/* Error alert */}
                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                                className="flex items-start gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 mb-6"
                            >
                                <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 shrink-0" />
                                <p className="text-sm text-red-300">{error}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Google OAuth */}
                    <button
                        onClick={handleGoogleLogin}
                        disabled={isGoogleLoading || isLoading}
                        className="w-full flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl
              bg-white/5 border border-white/10 text-text-primary font-medium
              hover:bg-white/10 hover:border-white/20 transition-all duration-200
              disabled:opacity-50 disabled:cursor-not-allowed mb-6"
                    >
                        {isGoogleLoading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <GoogleIcon />
                        )}
                        Continue with Google
                    </button>

                    {/* Divider */}
                    <div className="flex items-center gap-4 mb-6">
                        <div className="flex-1 h-px bg-white/10" />
                        <span className="text-xs text-text-muted font-medium">or with email</span>
                        <div className="flex-1 h-px bg-white/10" />
                    </div>

                    {/* Credentials form */}
                    <form onSubmit={handleCredentialsLogin} className="space-y-4">
                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1.5">
                                Email address
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-text-muted w-4 h-4" />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="you@university.edu"
                                    required
                                    autoComplete="email"
                                    className="input-field pl-10"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="text-sm font-medium text-text-secondary">
                                    Password
                                </label>
                                <Link
                                    href="/auth/forgot-password"
                                    className="text-xs text-primary-400 hover:text-primary-300 transition-colors"
                                >
                                    Forgot password?
                                </Link>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Your password"
                                    required
                                    autoComplete="current-password"
                                    className="input-field pl-10 pr-11"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={isLoading || isGoogleLoading}
                            className="btn-primary w-full py-3.5 text-base mt-2"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="text-center text-xs text-text-muted mt-6">
                        By signing in you agree to our{" "}
                        <Link href="/terms" className="text-primary-400 hover:underline">Terms</Link>{" "}
                        and{" "}
                        <Link href="/privacy" className="text-primary-400 hover:underline">Privacy Policy</Link>.
                    </p>
                </motion.div>
            </div>
        </div>
    );
}
