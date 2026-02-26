"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    Zap, Pencil, Tag, Image as ImageIcon, DollarSign,
    Clock, CheckCircle2, Loader2, ArrowRight, ArrowLeft, Plus, X
} from "lucide-react";
import { GIG_CATEGORIES } from "@/lib/constants";
import { ImageUploader } from "@/components/profile/ImageUploader";
import { GigDescriptionGenerator } from "@/components/ai";

const STEPS = [
    { id: 1, title: "Overview", icon: Pencil, desc: "Title, category & description" },
    { id: 2, title: "Pricing", icon: DollarSign, desc: "Price & delivery time" },
    { id: 3, title: "Media & Tags", icon: ImageIcon, desc: "Images and keywords" },
] as const;

type StepId = (typeof STEPS)[number]["id"];

export default function CreateGigPage() {
    const { data: session, status } = useSession();
    const router = useRouter();

    const [step, setStep] = useState<StepId>(1);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [tagInput, setTagInput] = useState("");

    const [form, setForm] = useState({
        title: "",
        description: "",
        category: "",
        price: 500,
        deliveryDays: 3,
        images: [] as string[],
        tags: [] as string[],
    });

    // Redirect if not authenticated
    useEffect(() => {
        if (status === "unauthenticated") router.replace("/auth/login?callbackUrl=/create-gig");
    }, [status, router]);

    const set = (key: keyof typeof form, value: any) => {
        setForm((p) => ({ ...p, [key]: value }));
        setError(null);
    };

    const addTag = (raw = tagInput) => {
        const trimmed = raw.trim().toLowerCase().replace(/\s+/g, "-");
        if (trimmed && !form.tags.includes(trimmed) && form.tags.length < 10) {
            set("tags", [...form.tags, trimmed]);
        }
        setTagInput("");
    };

    const removeTag = (t: string) => set("tags", form.tags.filter((x) => x !== t));

    // Validation per step
    const validate = (): string | null => {
        if (step === 1) {
            if (form.title.length < 10) return "Title must be at least 10 characters";
            if (!form.category) return "Please select a category";
            if (form.description.length < 30) return "Description must be at least 30 characters";
        }
        if (step === 2) {
            if (form.price < 50) return "Minimum price is ₹50";
            if (form.deliveryDays < 1 || form.deliveryDays > 90) return "Delivery must be 1–90 days";
        }
        return null;
    };

    const next = () => {
        const err = validate();
        if (err) { setError(err); return; }
        setError(null);
        setStep((s) => (s < 3 ? (s + 1) as StepId : s));
    };

    const handleSubmit = async () => {
        setIsLoading(true);
        setError(null);

        const res = await fetch("/api/gigs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form),
        });

        const data = await res.json();
        if (!res.ok) { setError(data.error ?? "Failed to create gig"); setIsLoading(false); return; }

        router.push(`/gig/${data.id}?created=1`);
    };

    if (status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
            </div>
        );
    }

    const selectedCategory = GIG_CATEGORIES.find((c) => c.slug === form.category);

    return (
        <div className="min-h-screen pt-20 pb-16">
            <div className="section-container max-w-2xl">
                {/* Header */}
                <div className="mb-8 text-center">
                    <div className="w-14 h-14 rounded-lg bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-4 shadow-md">
                        <Zap className="w-7 h-7 text-white fill-white" />
                    </div>
                    <h1 className="text-3xl font-extrabold text-text-primary">Create a Gig</h1>
                    <p className="text-text-muted mt-1">List your service and start earning</p>
                </div>

                {/* Step indicators */}
                <div className="flex items-center justify-center gap-2 mb-10">
                    {STEPS.map((s, i) => {
                        const Icon = s.icon;
                        const active = s.id === step;
                        const done = s.id < step;
                        return (
                            <div key={s.id} className="flex items-center gap-2">
                                <motion.div
                                    animate={{ scale: active ? 1.05 : 1 }}
                                    className={`flex flex-col items-center gap-1 cursor-pointer ${done ? "opacity-100" : active ? "opacity-100" : "opacity-40"}`}
                                    onClick={() => done && setStep(s.id)}
                                >
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center border transition-all ${done ? "bg-primary-600 border-primary-500" : active ? "bg-primary-600/20 border-primary-500" : "bg-white/5 border-white/10"}`}>
                                        {done ? <CheckCircle2 className="w-5 h-5 text-white" /> : <Icon className={`w-5 h-5 ${active ? "text-primary-400" : "text-text-muted"}`} />}
                                    </div>
                                    <span className={`text-xs font-medium hidden sm:block ${active ? "text-primary-300" : "text-text-muted"}`}>{s.title}</span>
                                </motion.div>
                                {i < STEPS.length - 1 && (
                                    <div className={`w-8 sm:w-16 h-px transition-all ${s.id < step ? "bg-primary-500" : "bg-white/10"}`} />
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Form card */}
                <div className="glass-card p-6 sm:p-8">
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                            className="flex gap-3 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 mb-6"
                        >
                            <X className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                            <p className="text-sm text-red-300">{error}</p>
                        </motion.div>
                    )}

                    <AnimatePresence mode="wait">
                        {/* ── STEP 1: Overview ── */}
                        {step === 1 && (
                            <motion.div key="step1" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-text-secondary mb-1.5">
                                        Gig Title <span className="text-xs text-text-muted">({form.title.length}/100)</span>
                                    </label>
                                    <input
                                        value={form.title}
                                        onChange={(e) => set("title", e.target.value)}
                                        maxLength={100}
                                        placeholder="e.g. I will build a responsive React website for your startup"
                                        className="input-field"
                                    />
                                    <p className="text-xs text-text-muted mt-1">Start with "I will" and be specific</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-text-secondary mb-2">Category *</label>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                        {GIG_CATEGORIES.map((cat) => (
                                            <button
                                                key={cat.slug}
                                                type="button"
                                                onClick={() => set("category", cat.slug)}
                                                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-left transition-all border ${form.category === cat.slug ? "bg-primary-600/20 border-primary-500/60 text-primary-300" : "border-white/10 bg-white/5 text-text-muted hover:border-white/20 hover:text-text-secondary"}`}
                                            >
                                                <span className="text-lg shrink-0">{cat.emoji}</span>
                                                <span className="truncate text-xs leading-tight">{cat.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-text-secondary mb-1.5">
                                        Description * <span className="text-xs text-text-muted">({form.description.length}/3000)</span>
                                    </label>
                                    <textarea
                                        value={form.description}
                                        onChange={(e) => set("description", e.target.value)}
                                        maxLength={3000}
                                        rows={6}
                                        placeholder="Describe exactly what you will deliver, your process, what the buyer needs to provide, and any special requirements..."
                                        className="input-field resize-none"
                                    />
                                    <p className="text-xs text-text-muted mt-2">Need help? 💡</p>
                                </div>

                                {/* AI Description Generator */}
                                <div className="border-t border-white/10 pt-6 mt-6">
                                    <p className="text-sm text-text-muted mb-4">✨ Or use AI to generate your description from keywords:</p>
                                    <GigDescriptionGenerator
                                        onDescriptionGenerated={(desc) => set("description", desc)}
                                    />
                                </div>
                            </motion.div>
                        )}

                        {/* ── STEP 2: Pricing ── */}
                        {step === 2 && (
                            <motion.div key="step2" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="space-y-6">
                                {/* Price */}
                                <div>
                                    <label className="block text-sm font-medium text-text-secondary mb-1.5">Your Price (₹)</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted font-bold">₹</span>
                                        <input
                                            type="number"
                                            min={50}
                                            max={500000}
                                            step={50}
                                            value={form.price}
                                            onChange={(e) => set("price", Number(e.target.value))}
                                            className="input-field pl-8 text-xl font-bold"
                                        />
                                    </div>
                                    {/* Quick price buttons */}
                                    <div className="flex gap-2 mt-2 flex-wrap">
                                        {[500, 1000, 2500, 5000, 10000].map((p) => (
                                            <button key={p} type="button" onClick={() => set("price", p)}
                                                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${form.price === p ? "bg-primary-600/20 border-primary-500/60 text-primary-300" : "border-white/10 text-text-muted hover:border-white/25"}`}>
                                                ₹{p.toLocaleString("en-IN")}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Delivery */}
                                <div>
                                    <label className="block text-sm font-medium text-text-secondary mb-1.5">
                                        Delivery Time <span className="text-text-primary font-bold ml-1">{form.deliveryDays} day{form.deliveryDays > 1 ? "s" : ""}</span>
                                    </label>
                                    <input
                                        type="range"
                                        min={1}
                                        max={30}
                                        step={1}
                                        value={form.deliveryDays}
                                        onChange={(e) => set("deliveryDays", Number(e.target.value))}
                                        className="w-full h-2 accent-primary-600 cursor-pointer"
                                    />
                                    <div className="flex justify-between text-xs text-text-muted mt-1">
                                        <span>1 day</span>
                                        <span>30 days</span>
                                    </div>
                                </div>

                                {/* Summary card */}
                                <div className="glass-card p-5 bg-primary-600/5 border-primary-500/20">
                                    <h3 className="text-sm font-semibold text-text-primary mb-3">Gig Summary</h3>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between"><span className="text-text-muted">Category</span><span className="text-text-secondary capitalize">{selectedCategory?.label ?? "—"} {selectedCategory?.emoji}</span></div>
                                        <div className="flex justify-between"><span className="text-text-muted">Price</span><span className="font-bold text-primary-300">₹{form.price.toLocaleString("en-IN")}</span></div>
                                        <div className="flex justify-between"><span className="text-text-muted">Delivery</span><span className="text-text-secondary">{form.deliveryDays} day{form.deliveryDays > 1 ? "s" : ""}</span></div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* ── STEP 3: Media & Tags ── */}
                        {step === 3 && (
                            <motion.div key="step3" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-text-secondary mb-2">
                                        Gig Images <span className="text-text-muted text-xs">(up to 5)</span>
                                    </label>
                                    <ImageUploader
                                        value={form.images}
                                        onChange={(urls) => set("images", urls)}
                                        folder="campusworks/gigs"
                                        maxFiles={5}
                                        label="Drag & drop gig preview images"
                                    />
                                    <p className="text-xs text-text-muted mt-1">Show off your work to attract clients.</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-text-secondary mb-1.5">
                                        Search Tags <span className="text-text-muted text-xs">({form.tags.length}/10)</span>
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            value={tagInput}
                                            onChange={(e) => setTagInput(e.target.value)}
                                            onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(); } }}
                                            placeholder="e.g. react, nextjs, landing-page..."
                                            className="input-field flex-1 text-sm"
                                        />
                                        <button type="button" onClick={() => addTag()} className="btn-secondary px-4 py-3 shrink-0">
                                            <Plus className="w-4 h-4" />
                                        </button>
                                    </div>
                                    {form.tags.length > 0 && (
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {form.tags.map((t) => (
                                                <span key={t} className="badge gap-1.5 pr-1">#{t}
                                                    <button type="button" onClick={() => removeTag(t)} className="hover:text-red-400">
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                    {/* Suggested tags */}
                                    {selectedCategory && form.tags.length < 5 && (
                                        <div className="mt-3">
                                            <p className="text-xs text-text-muted mb-1.5">Suggested:</p>
                                            <div className="flex flex-wrap gap-1.5">
                                                {getSuggestedTags(form.category).filter((t) => !form.tags.includes(t)).slice(0, 6).map((t) => (
                                                    <button key={t} type="button" onClick={() => addTag(t)}
                                                        className="text-xs px-2.5 py-1 rounded-full border border-dashed border-primary-600/40 text-primary-400 hover:bg-primary-600/10 transition-colors">
                                                        + {t}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Final summary */}
                                <div className="glass-card p-5 bg-green-500/5 border-green-500/20">
                                    <h3 className="text-sm font-semibold text-text-primary mb-3 flex items-center gap-2">
                                        <CheckCircle2 className="w-4 h-4 text-green-400" /> Ready to Publish
                                    </h3>
                                    <div className="space-y-1.5 text-sm">
                                        <div className="flex justify-between"><span className="text-text-muted">Title</span><span className="text-text-secondary truncate max-w-xs text-right">{form.title || "—"}</span></div>
                                        <div className="flex justify-between"><span className="text-text-muted">Price</span><span className="font-bold text-green-400">₹{form.price.toLocaleString("en-IN")}</span></div>
                                        <div className="flex justify-between"><span className="text-text-muted">Images</span><span className="text-text-secondary">{form.images.length} uploaded</span></div>
                                        <div className="flex justify-between"><span className="text-text-muted">Tags</span><span className="text-text-secondary">{form.tags.length} added</span></div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Navigation buttons */}
                    <div className="flex gap-3 mt-8">
                        {step > 1 && (
                            <button type="button" onClick={() => setStep((s) => (s - 1) as StepId)} className="btn-secondary flex-1 py-3.5">
                                <ArrowLeft className="w-4 h-4" /> Back
                            </button>
                        )}

                        {step < 3 ? (
                            <button type="button" onClick={next} className="btn-primary flex-1 py-3.5">
                                Continue <ArrowRight className="w-4 h-4" />
                            </button>
                        ) : (
                            <button type="button" onClick={handleSubmit} disabled={isLoading} className="btn-primary flex-1 py-3.5">
                                {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Publishing...</> : <><Zap className="w-4 h-4 fill-current" /> Publish Gig</>}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

// Suggested tags by category
function getSuggestedTags(category: string): string[] {
    const map: Record<string, string[]> = {
        "web-development": ["react", "nextjs", "typescript", "fullstack", "api", "tailwind"],
        "mobile-apps": ["flutter", "react-native", "ios", "android", "ui"],
        "ui-ux-design": ["figma", "wireframe", "prototype", "user-research", "design-system"],
        "graphic-design": ["logo", "branding", "illustrator", "photoshop", "vector"],
        "content-writing": ["blog", "seo", "copywriting", "technical-writing", "proofreading"],
        "video-editing": ["premiere", "after-effects", "youtube", "reels", "color-grading"],
        "data-science": ["python", "pandas", "visualization", "machine-learning", "sql"],
        "ai-ml": ["tensorflow", "pytorch", "nlp", "computer-vision", "openai"],
        "marketing": ["seo", "social-media", "ads", "email-marketing", "analytics"],
        "tutoring": ["math", "coding", "english", "physics", "exam-prep"],
        "music-audio": ["mixing", "mastering", "podcast", "voiceover", "jingle"],
        "other": ["freelance", "consulting", "creative", "custom"],
    };
    return map[category] ?? [];
}
