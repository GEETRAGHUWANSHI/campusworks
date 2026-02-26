"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    X, Plus, Loader2, Calendar, Building2, Briefcase, AlignLeft, Minus
} from "lucide-react";
import { ImageUploader } from "./ImageUploader";

interface AddProjectFormProps {
    onClose: () => void;
    onSaved: () => void;
}

export function AddProjectForm({ onClose, onSaved }: AddProjectFormProps) {
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        images: [] as string[],
        tools: [] as string[],
        liveUrl: "",
        sourceUrl: "",
        featured: false,
        completedAt: "",
    });
    const [toolInput, setToolInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const addTool = () => {
        const trimmed = toolInput.trim();
        if (trimmed && !formData.tools.includes(trimmed)) {
            setFormData((p) => ({ ...p, tools: [...p.tools, trimmed] }));
        }
        setToolInput("");
    };

    const removeTool = (tool: string) => {
        setFormData((p) => ({ ...p, tools: p.tools.filter((t) => t !== tool) }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        const payload = {
            ...formData,
            completedAt: formData.completedAt ? new Date(formData.completedAt).toISOString() : null,
        };

        const res = await fetch("/api/portfolio", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        if (!res.ok) {
            const data = await res.json();
            setError(data.error ?? "Failed to save project");
            setIsLoading(false);
            return;
        }

        onSaved();
        onClose();
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    transition={{ duration: 0.3 }}
                    className="glass-card w-full max-w-xl max-h-[90vh] overflow-y-auto"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex items-center justify-between p-6 border-b border-white/10">
                        <h2 className="text-xl font-bold text-text-primary">Add New Project</h2>
                        <button onClick={onClose} className="text-text-muted hover:text-text-primary transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 space-y-5">
                        {error && (
                            <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">
                                {error}
                            </div>
                        )}

                        {/* Title */}
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1.5">Project Title *</label>
                            <input
                                value={formData.title}
                                onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                                placeholder="e.g. E-commerce Dashboard"
                                required
                                className="input-field"
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1.5">
                                <AlignLeft className="w-4 h-4 inline mr-1" />Description *
                            </label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                                placeholder="What did you build? What problems did it solve?"
                                required
                                rows={4}
                                className="input-field resize-none"
                            />
                        </div>

                        {/* Images */}
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1.5">Project Images</label>
                            <ImageUploader
                                value={formData.images}
                                onChange={(urls) => setFormData((p) => ({ ...p, images: urls }))}
                                folder="campusworks/portfolio"
                                maxFiles={5}
                                label="Drag & drop project screenshots"
                            />
                        </div>

                        {/* Tools */}
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1.5">Tools & Technologies</label>
                            <div className="flex gap-2">
                                <input
                                    value={toolInput}
                                    onChange={(e) => setToolInput(e.target.value)}
                                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTool(); } }}
                                    placeholder="e.g. React, Figma, Python..."
                                    className="input-field flex-1"
                                />
                                <button type="button" onClick={addTool} className="btn-secondary px-4 py-3">
                                    <Plus className="w-4 h-4" />
                                </button>
                            </div>
                            {formData.tools.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {formData.tools.map((tool) => (
                                        <span key={tool} className="badge gap-1.5 pr-1">
                                            {tool}
                                            <button type="button" onClick={() => removeTool(tool)} className="hover:text-red-400 transition-colors">
                                                <X className="w-3 h-3" />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* URLs */}
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-1.5">Live URL</label>
                                <input
                                    type="url"
                                    value={formData.liveUrl}
                                    onChange={(e) => setFormData((p) => ({ ...p, liveUrl: e.target.value }))}
                                    placeholder="https://..."
                                    className="input-field text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-1.5">Source Code</label>
                                <input
                                    type="url"
                                    value={formData.sourceUrl}
                                    onChange={(e) => setFormData((p) => ({ ...p, sourceUrl: e.target.value }))}
                                    placeholder="https://github.com/..."
                                    className="input-field text-sm"
                                />
                            </div>
                        </div>

                        {/* Completion date + Featured */}
                        <div className="flex gap-4 items-center">
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-text-secondary mb-1.5">
                                    <Calendar className="w-4 h-4 inline mr-1" />Completion Date
                                </label>
                                <input
                                    type="month"
                                    value={formData.completedAt}
                                    onChange={(e) => setFormData((p) => ({ ...p, completedAt: e.target.value }))}
                                    className="input-field"
                                />
                            </div>
                            <label className="flex items-center gap-2 cursor-pointer mt-4">
                                <input
                                    type="checkbox"
                                    checked={formData.featured}
                                    onChange={(e) => setFormData((p) => ({ ...p, featured: e.target.checked }))}
                                    className="w-4 h-4 accent-primary-600"
                                />
                                <span className="text-sm text-text-secondary">Featured project</span>
                            </label>
                        </div>

                        {/* Submit */}
                        <div className="flex gap-3 pt-2">
                            <button type="button" onClick={onClose} className="btn-secondary flex-1 py-3">
                                Cancel
                            </button>
                            <button type="submit" disabled={isLoading} className="btn-primary flex-1 py-3">
                                {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Plus className="w-4 h-4" /> Add Project</>}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}

// ── Add Work History Modal ────────────────────────────────────────────────────
interface AddWorkHistoryProps {
    onClose: () => void;
    onSaved: () => void;
}

export function AddWorkHistoryForm({ onClose, onSaved }: AddWorkHistoryProps) {
    const [formData, setFormData] = useState({
        company: "", role: "", description: "",
        startDate: "", endDate: "", isCurrent: false,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        const res = await fetch("/api/work-history", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                ...formData,
                startDate: new Date(formData.startDate).toISOString(),
                endDate: formData.isCurrent || !formData.endDate ? null : new Date(formData.endDate).toISOString(),
            }),
        });

        if (!res.ok) {
            const data = await res.json();
            setError(data.error ?? "Failed to save");
            setIsLoading(false);
            return;
        }
        onSaved(); onClose();
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="glass-card w-full max-w-md"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex items-center justify-between p-6 border-b border-white/10">
                        <h2 className="text-xl font-bold text-text-primary">Add Work Experience</h2>
                        <button onClick={onClose} className="text-text-muted hover:text-text-primary">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        {error && <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">{error}</div>}

                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1.5">
                                <Building2 className="w-4 h-4 inline mr-1" />Company / Organization *
                            </label>
                            <input value={formData.company} onChange={(e) => setFormData((p) => ({ ...p, company: e.target.value }))} placeholder="e.g. Google, Startup XYZ" required className="input-field" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1.5">
                                <Briefcase className="w-4 h-4 inline mr-1" />Role / Title *
                            </label>
                            <input value={formData.role} onChange={(e) => setFormData((p) => ({ ...p, role: e.target.value }))} placeholder="e.g. Frontend Developer" required className="input-field" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1.5">Description</label>
                            <textarea value={formData.description} onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))} placeholder="What did you do here?" rows={3} className="input-field resize-none" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-1.5">Start Date *</label>
                                <input type="month" value={formData.startDate} onChange={(e) => setFormData((p) => ({ ...p, startDate: e.target.value }))} required className="input-field" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-1.5">End Date</label>
                                <input type="month" value={formData.endDate} onChange={(e) => setFormData((p) => ({ ...p, endDate: e.target.value }))} disabled={formData.isCurrent} className="input-field disabled:opacity-40" />
                            </div>
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={formData.isCurrent} onChange={(e) => setFormData((p) => ({ ...p, isCurrent: e.target.checked }))} className="w-4 h-4 accent-primary-600" />
                            <span className="text-sm text-text-secondary">Currently working here</span>
                        </label>
                        <div className="flex gap-3 pt-1">
                            <button type="button" onClick={onClose} className="btn-secondary flex-1 py-3">Cancel</button>
                            <button type="submit" disabled={isLoading} className="btn-primary flex-1 py-3">
                                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Experience"}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
