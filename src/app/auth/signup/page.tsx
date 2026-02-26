"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
    Eye,
    EyeOff,
    Mail,
    Lock,
    User,
    GraduationCap,
    Zap,
    ArrowRight,
    AlertCircle,
    CheckCircle2,
    Loader2,
} from "lucide-react";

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

type Role = "CLIENT" | "FREELANCER" | "BOTH";

const roleOptions: { value: Role; label: string; desc: string; emoji: string }[] = [
    { value: "CLIENT", label: "I need talent", desc: "Hire skilled students", emoji: "💼" },
    { value: "FREELANCER", label: "I offer services", desc: "Earn from your skills", emoji: "⚡" },
    { value: "BOTH", label: "Both", desc: "Hire and earn", emoji: "🚀" },
];

function PasswordStrength({ password }: { password: string }) {
    const checks = [
        { label: "8+ characters", ok: password.length >= 8 },
        { label: "Uppercase letter", ok: /[A-Z]/.test(password) },
        { label: "Number", ok: /\d/.test(password) },
        { label: "Special character", ok: /[^A-Za-z0-9]/.test(password) },
    ];
    const score = checks.filter((c) => c.ok).length;
    const colors = ["bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-green-500"];
    const labels = ["Weak", "Fair", "Good", "Strong"];

    if (!password) return null;

    return (
        <div className="mt-2 space-y-1.5">
            <div className="flex gap-1">
                {[0, 1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition-all duration-300 ${i < score ? colors[score - 1] : "bg-white/10"}`}
                    />
                ))}
            </div>
            <div className="flex items-center justify-between">
                <div className="flex gap-3 flex-wrap">
                    {checks.map((c) => (
                        <span
                            key={c.label}
                            className={`flex items-center gap-1 text-xs transition-colors ${c.ok ? "text-green-400" : "text-text-muted"}`}
                        >
                            <CheckCircle2 className={`w-3 h-3 ${c.ok ? "opacity-100" : "opacity-30"}`} />
                            {c.label}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default function SignupPage() {
    const router = useRouter();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        university: "",
        role: "CLIENT" as Role,
    });
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [step, setStep] = useState<1 | 2>(1); // 2-step form

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
        setError(null);
    };

    const handleStepOne = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.email || !formData.password) {
            setError("Please fill in all required fields.");
            return;
        }
        if (formData.password.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }
        setError(null);
        setStep(2);
    };

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const res = await fetch("/api/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            const data = await res.json();

            if (!res.ok) {
                setError(data.error ?? "Something went wrong.");
                setIsLoading(false);
                return;
            }

            // Auto sign in after successful registration
            const result = await signIn("credentials", {
                email: formData.email,
                password: formData.password,
                redirect: false,
                callbackUrl: "/dashboard",
            });

            if (result?.ok) {
                router.push("/dashboard");
                router.refresh();
            } else {
                router.push("/auth/login?registered=1");
            }
        } catch {
            setError("Network error. Please try again.");
            setIsLoading(false);
        }
    };

    const handleGoogleSignup = async () => {
        setIsGoogleLoading(true);
        await signIn("google", { callbackUrl: "/dashboard" });
    };

    return (
        <div className="min-h-screen flex">
            {/* ── Left decorative panel ── */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-primary-900 to-background items-center justify-center p-12">
                <div className="glow-orb w-96 h-96 bg-primary-600/25 -top-20 -right-10 animate-pulse-slow" />
                <div className="glow-orb w-64 h-64 bg-accent/15 bottom-10 -left-10 animate-pulse-slow" style={{ animationDelay: "1.5s" }} />

                <motion.div
                    initial={{ opacity: 0, x: -40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    className="relative z-10 text-center max-w-sm"
                >
                    <div className="flex items-center justify-center gap-3 mb-10">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-glow">
                            <Zap className="w-7 h-7 text-white fill-white" />
                        </div>
                        <span className="text-3xl font-extrabold">
                            Campus<span className="gradient-text">Works</span>
                        </span>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 mb-8">
                        {[
                            { val: "12K+", label: "Students" },
                            { val: "₹2.4Cr", label: "Earned" },
                            { val: "850+", label: "Active Gigs" },
                            { val: "4.9★", label: "Rating" },
                        ].map((s) => (
                            <div key={s.label} className="glass-card p-4 text-center">
                                <p className="text-xl font-extrabold gradient-text">{s.val}</p>
                                <p className="text-xs text-text-muted">{s.label}</p>
                            </div>
                        ))}
                    </div>

                    <p className="text-sm text-text-secondary leading-relaxed">
                        Join thousands of students earning money and getting projects done — all within your campus ecosystem.
                    </p>
                </motion.div>
            </div>

            {/* ── Right form panel ── */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative overflow-hidden">
                {/* Mobile logo */}
                <div className="absolute top-6 left-6 flex lg:hidden items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-gradient-primary flex items-center justify-center">
                        <Zap className="w-4 h-4 text-white fill-white" />
                    </div>
                    <span className="text-lg font-bold">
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
                        <div className="flex items-center gap-2 mb-1">
                            <h1 className="text-3xl font-extrabold text-text-primary">
                                {step === 1 ? "Create account" : "One more thing"}
                            </h1>
                            <span className="text-2xl">{step === 1 ? "✨" : "🎯"}</span>
                        </div>
                        <p className="text-text-secondary">
                            Already have an account?{" "}
                            <Link href="/auth/login" className="text-primary-400 hover:text-primary-300 font-semibold transition-colors">
                                Sign in
                            </Link>
                        </p>
                    </div>

                    {/* Step indicators */}
                    <div className="flex items-center gap-2 mb-7">
                        {[1, 2].map((s) => (
                            <div key={s} className="flex items-center gap-2">
                                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${step >= s ? "bg-primary-600 text-white" : "bg-white/10 text-text-muted"}`}>
                                    {step > s ? "✓" : s}
                                </div>
                                {s < 2 && <div className={`flex-1 h-px w-16 transition-all duration-500 ${step >= 2 ? "bg-primary-600" : "bg-white/10"}`} />}
                            </div>
                        ))}
                        <span className="text-xs text-text-muted ml-2">
                            Step {step} of 2
                        </span>
                    </div>

                    {/* Error */}
                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                className="flex items-start gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 mb-5"
                            >
                                <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 shrink-0" />
                                <p className="text-sm text-red-300">{error}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* ── STEP 1: Credentials ── */}
                    <AnimatePresence mode="wait">
                        {step === 1 && (
                            <motion.div
                                key="step1"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.25 }}
                            >
                                {/* Google Button */}
                                <button
                                    onClick={handleGoogleSignup}
                                    disabled={isGoogleLoading}
                                    className="w-full flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl
                    bg-white/5 border border-white/10 text-text-primary font-medium
                    hover:bg-white/10 hover:border-white/20 transition-all duration-200
                    disabled:opacity-50 disabled:cursor-not-allowed mb-5"
                                >
                                    {isGoogleLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <GoogleIcon />}
                                    Continue with Google
                                </button>

                                <div className="flex items-center gap-4 mb-5">
                                    <div className="flex-1 h-px bg-white/10" />
                                    <span className="text-xs text-text-muted">or create with email</span>
                                    <div className="flex-1 h-px bg-white/10" />
                                </div>

                                <form onSubmit={handleStepOne} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-text-secondary mb-1.5">Full Name</label>
                                        <div className="relative">
                                            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                                            <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Your full name" required autoComplete="name" className="input-field pl-10" />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-text-secondary mb-1.5">Email</label>
                                        <div className="relative">
                                            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                                            <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@university.edu" required autoComplete="email" className="input-field pl-10" />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-text-secondary mb-1.5">Password</label>
                                        <div className="relative">
                                            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                                            <input type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleChange} placeholder="Min. 8 characters" required autoComplete="new-password" className="input-field pl-10 pr-11" />
                                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors" aria-label="Toggle password visibility">
                                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </button>
                                        </div>
                                        <PasswordStrength password={formData.password} />
                                    </div>

                                    <button type="submit" className="btn-primary w-full py-3.5 text-base mt-2">
                                        Continue
                                        <ArrowRight className="w-5 h-5" />
                                    </button>
                                </form>
                            </motion.div>
                        )}

                        {/* ── STEP 2: Role & University ── */}
                        {step === 2 && (
                            <motion.div
                                key="step2"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                transition={{ duration: 0.25 }}
                            >
                                <form onSubmit={handleSignup} className="space-y-5">
                                    {/* Role selection */}
                                    <div>
                                        <label className="block text-sm font-medium text-text-secondary mb-2">
                                            How will you use CampusWorks?
                                        </label>
                                        <div className="grid grid-cols-3 gap-3">
                                            {roleOptions.map((opt) => (
                                                <button
                                                    key={opt.value}
                                                    type="button"
                                                    onClick={() => setFormData((p) => ({ ...p, role: opt.value }))}
                                                    className={`relative p-3 rounded-xl border text-center transition-all duration-200 ${formData.role === opt.value
                                                            ? "border-primary-500/60 bg-primary-600/20 shadow-glow-sm"
                                                            : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8"
                                                        }`}
                                                >
                                                    <span className="text-2xl block mb-1">{opt.emoji}</span>
                                                    <p className="text-xs font-semibold text-text-primary leading-tight">{opt.label}</p>
                                                    <p className="text-xs text-text-muted mt-0.5 leading-tight">{opt.desc}</p>
                                                    {formData.role === opt.value && (
                                                        <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-primary-500 flex items-center justify-center">
                                                            <CheckCircle2 className="w-3 h-3 text-white" />
                                                        </div>
                                                    )}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* University */}
                                    <div>
                                        <label className="block text-sm font-medium text-text-secondary mb-1.5">
                                            University / College <span className="text-text-muted">(optional)</span>
                                        </label>
                                        <div className="relative">
                                            <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                                            <input
                                                type="text"
                                                name="university"
                                                value={formData.university}
                                                onChange={handleChange}
                                                placeholder="e.g. IIT Delhi, NIT Surathkal..."
                                                className="input-field pl-10"
                                            />
                                        </div>
                                    </div>

                                    {/* Terms notice */}
                                    <p className="text-xs text-text-muted">
                                        By creating an account you agree to our{" "}
                                        <Link href="/terms" className="text-primary-400 hover:underline">Terms</Link>{" "}
                                        and{" "}
                                        <Link href="/privacy" className="text-primary-400 hover:underline">Privacy Policy</Link>.
                                    </p>

                                    <div className="flex gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setStep(1)}
                                            className="btn-secondary flex-1 py-3.5"
                                        >
                                            Back
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={isLoading}
                                            className="btn-primary flex-1 py-3.5"
                                        >
                                            {isLoading ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    Creating...
                                                </>
                                            ) : (
                                                <>
                                                    Create Account
                                                    <Zap className="w-4 h-4" />
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>
        </div>
    );
}
