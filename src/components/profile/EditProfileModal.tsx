"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, User, Globe, Github, Linkedin, Twitter, Instagram, GraduationCap, Zap } from "lucide-react";
import { ImageUploader } from "./ImageUploader";

interface EditProfileModalProps {
    profile: {
        name?: string | null;
        bio?: string | null;
        university?: string | null;
        website?: string | null;
        skills?: string[];
        profileImage?: string | null;
        coverImage?: string | null;
        role?: string;
        socialLinks?: { github?: string; linkedin?: string; twitter?: string; instagram?: string } | null;
    };
    onClose: () => void;
    onSaved: (updated: any) => void;
}

export function EditProfileModal({ profile, onClose, onSaved }: EditProfileModalProps) {
    const { update } = useSession();
    const router = useRouter();
    const social = (profile.socialLinks ?? {}) as any;

    const [formData, setFormData] = useState({
        name: profile.name ?? "",
        bio: profile.bio ?? "",
        university: profile.university ?? "",
        website: profile.website ?? "",
        skills: profile.skills ?? [],
        profileImage: profile.profileImage ? [profile.profileImage] : [] as string[],
        coverImage: profile.coverImage ? [profile.coverImage] : [] as string[],
        role: profile.role ?? "CLIENT",
        socialLinks: {
            github: social.github ?? "",
            linkedin: social.linkedin ?? "",
            twitter: social.twitter ?? "",
            instagram: social.instagram ?? "",
        },
    });

    const [skillInput, setSkillInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const addSkill = () => {
        const trimmed = skillInput.trim();
        if (trimmed && !formData.skills.includes(trimmed) && formData.skills.length < 20) {
            setFormData((p) => ({ ...p, skills: [...p.skills, trimmed] }));
        }
        setSkillInput("");
    };

    const removeSkill = (s: string) => setFormData((p) => ({ ...p, skills: p.skills.filter((sk) => sk !== s) }));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        // Build payload — only include image fields if they have a value
        const payload: Record<string, unknown> = {
            name: formData.name,
            bio: formData.bio,
            university: formData.university,
            website: formData.website,
            skills: formData.skills,
            role: formData.role,
            socialLinks: formData.socialLinks,
        };

        const profileImg = formData.profileImage[0];
        const coverImg = formData.coverImage[0];
        if (profileImg !== undefined) payload.profileImage = profileImg ?? null;
        if (coverImg !== undefined) payload.coverImage = coverImg ?? null;

        const res = await fetch("/api/profile", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        if (!res.ok) {
            const data = await res.json();
            const errorMsg = data.error ?? data.message ?? "Failed to save";
            setError(errorMsg);
            setIsLoading(false);
            return;
        }

        const updated = await res.json();
        // Refresh session so Navbar reflects changes
        await update({ user: { name: updated.name, profileImage: updated.profileImage } });
        // Revalidate server components (public profile page) so changes are immediately visible
        router.refresh();
        onSaved(updated);
        onClose();
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ duration: 0.3 }}
                    className="glass-card w-full max-w-xl max-h-[90vh] overflow-y-auto"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex items-center justify-between p-6 border-b border-white/10 sticky top-0 bg-card-bg backdrop-blur-xl z-10">
                        <h2 className="text-xl font-bold text-text-primary">Edit Profile</h2>
                        <button onClick={onClose} className="text-text-muted hover:text-text-primary transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 space-y-5">
                        {error && <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-300">{error}</div>}

                        {/* Profile photo */}
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-2">Profile Photo</label>
                            <ImageUploader value={formData.profileImage} onChange={(urls) => setFormData((p) => ({ ...p, profileImage: urls.slice(-1) }))} folder="campusworks/avatars" maxFiles={1} label="Upload profile photo" />
                        </div>

                        {/* Cover image */}
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-2">Cover Image</label>
                            <ImageUploader value={formData.coverImage} onChange={(urls) => setFormData((p) => ({ ...p, coverImage: urls.slice(-1) }))} folder="campusworks/covers" maxFiles={1} label="Upload cover image" />
                        </div>

                        {/* Name */}
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1.5">
                                <User className="w-4 h-4 inline mr-1" />Full Name
                            </label>
                            <input value={formData.name} onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))} className="input-field" />
                        </div>

                        {/* Bio */}
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1.5">Bio <span className="text-text-muted text-xs">({formData.bio.length}/500)</span></label>
                            <textarea value={formData.bio} onChange={(e) => setFormData((p) => ({ ...p, bio: e.target.value }))} maxLength={500} rows={3} placeholder="Tell the world about yourself..." className="input-field resize-none" />
                        </div>

                        {/* University */}
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1.5">
                                <GraduationCap className="w-4 h-4 inline mr-1" />University / College
                            </label>
                            <input value={formData.university} onChange={(e) => setFormData((p) => ({ ...p, university: e.target.value }))} placeholder="e.g. IIT Delhi" className="input-field" />
                        </div>

                        {/* Role */}
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-2">
                                <Zap className="w-4 h-4 inline mr-1" />I am a...
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                                {[{ v: "CLIENT", l: "Client", e: "💼" }, { v: "FREELANCER", l: "Freelancer", e: "⚡" }, { v: "BOTH", l: "Both", e: "🚀" }].map(({ v, l, e }) => (
                                    <button key={v} type="button" onClick={() => setFormData((p) => ({ ...p, role: v }))}
                                        className={`p-3 rounded-xl border text-center text-sm transition-all ${formData.role === v ? "border-primary-500/60 bg-primary-600/20" : "border-white/10 bg-white/5 hover:border-white/20"}`}>
                                        <span className="text-xl block mb-1">{e}</span>{l}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Skills */}
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1.5">Skills</label>
                            <div className="flex gap-2">
                                <input value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSkill(); } }} placeholder="Add skills and press Enter" className="input-field flex-1 text-sm" />
                            </div>
                            {formData.skills.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {formData.skills.map((s) => (
                                        <span key={s} className="badge gap-1.5 pr-1">{s}
                                            <button type="button" onClick={() => removeSkill(s)} className="hover:text-red-400">
                                                <X className="w-3 h-3" />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Website */}
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1.5">
                                <Globe className="w-4 h-4 inline mr-1" />Website
                            </label>
                            <input type="url" value={formData.website} onChange={(e) => setFormData((p) => ({ ...p, website: e.target.value }))} placeholder="https://yoursite.com" className="input-field" />
                        </div>

                        {/* Social links */}
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-2">Social Links</label>
                            <div className="space-y-2">
                                {[
                                    { key: "github", icon: Github, ph: "https://github.com/username" },
                                    { key: "linkedin", icon: Linkedin, ph: "https://linkedin.com/in/username" },
                                    { key: "twitter", icon: Twitter, ph: "https://twitter.com/username" },
                                    { key: "instagram", icon: Instagram, ph: "https://instagram.com/username" },
                                ].map(({ key, icon: Icon, ph }) => (
                                    <div key={key} className="relative">
                                        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                                        <input
                                            type="url"
                                            value={(formData.socialLinks as any)[key]}
                                            onChange={(e) => setFormData((p) => ({ ...p, socialLinks: { ...p.socialLinks, [key]: e.target.value } }))}
                                            placeholder={ph}
                                            className="input-field pl-10 text-sm"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Submit */}
                        <div className="flex gap-3 pt-1">
                            <button type="button" onClick={onClose} className="btn-secondary flex-1 py-3">Cancel</button>
                            <button type="submit" disabled={isLoading} className="btn-primary flex-1 py-3">
                                {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : "Save Profile"}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
