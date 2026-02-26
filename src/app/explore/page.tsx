"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search, SlidersHorizontal, X, ChevronDown, Loader2, Sparkles } from "lucide-react";
import { GigCard, type GigCardData } from "@/components/gig/GigCard";
import { GIG_CATEGORIES, SORT_OPTIONS, PRICE_RANGES } from "@/lib/constants";

export default function ExplorePage() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const [gigs, setGigs] = useState<GigCardData[]>([]);
    const [total, setTotal] = useState(0);
    const [pages, setPages] = useState(1);
    const [loading, setLoading] = useState(true);

    // Filters from URL
    const [query, setQuery] = useState(searchParams.get("q") ?? "");
    const [category, setCategory] = useState(searchParams.get("category") ?? "");
    const [sort, setSort] = useState(searchParams.get("sort") ?? "createdAt");
    const [priceRange, setPriceRange] = useState(0); // index into PRICE_RANGES
    const [page, setPage] = useState(1);
    const [showMobileFilters, setShowMobileFilters] = useState(false);

    const buildUrl = useCallback(() => {
        const pr = PRICE_RANGES[priceRange];
        const params = new URLSearchParams();
        if (query) params.set("q", query);
        if (category) params.set("category", category);
        if (sort !== "createdAt") params.set("sort", sort);
        if (pr.min) params.set("minPrice", String(pr.min));
        if (pr.max) params.set("maxPrice", String(pr.max));
        if (page > 1) params.set("page", String(page));
        return `/api/gigs?${params.toString()}`;
    }, [query, category, sort, priceRange, page]);

    const fetchGigs = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(buildUrl());
            const data = await res.json();
            setGigs(data.gigs ?? []);
            setTotal(data.total ?? 0);
            setPages(data.pages ?? 1);
        } catch {
            setGigs([]);
        } finally {
            setLoading(false);
        }
    }, [buildUrl]);

    useEffect(() => { fetchGigs(); }, [fetchGigs]);

    // Reset page on filter change
    const handleFilterChange = (fn: () => void) => {
        fn();
        setPage(1);
    };

    const categoryObj = GIG_CATEGORIES.find((c) => c.slug === category);

    return (
        <div className="min-h-screen pt-20">
            {/* ── Hero banner ── */}
            <div className="relative overflow-hidden bg-gradient-to-r from-primary-900/80 to-background border-b border-white/5">
                <div className="absolute inset-0 bg-grid opacity-30" />
                <div className="glow-orb w-64 h-64 bg-primary-600/20 -right-20 top-0" />
                <div className="section-container py-10 relative z-10">
                    <div className="max-w-2xl">
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-text-primary mb-3">
                            {categoryObj ? (
                                <>{categoryObj.emoji} {categoryObj.label}</>
                            ) : (
                                <>Explore <span className="gradient-text">Student Talent</span></>
                            )}
                        </h1>
                        <p className="text-text-secondary mb-6">
                            {total > 0 ? `${total} gig${total > 1 ? "s" : ""} available` : "Find skilled students for your next project"}
                        </p>

                        {/* Search bar */}
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => handleFilterChange(() => setQuery(e.target.value))}
                                placeholder="Search gigs, skills, or categories..."
                                className="input-field pl-12 pr-4 py-4 text-base rounded-2xl"
                            />
                            {query && (
                                <button onClick={() => handleFilterChange(() => setQuery(""))} className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary">
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Category pills ── */}
            <div className="border-b border-white/5 bg-background/80 backdrop-blur-xl sticky top-16 z-30">
                <div className="section-container py-3">
                    <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-0.5">
                        <button
                            onClick={() => handleFilterChange(() => setCategory(""))}
                            className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${!category ? "bg-primary-600 border-primary-500 text-white" : "border-white/10 text-text-muted hover:border-white/25 hover:text-text-secondary"}`}
                        >
                            <Sparkles className="w-3.5 h-3.5" /> All
                        </button>
                        {GIG_CATEGORIES.map((cat) => (
                            <button
                                key={cat.slug}
                                onClick={() => handleFilterChange(() => setCategory(cat.slug === category ? "" : cat.slug))}
                                className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${category === cat.slug ? "bg-primary-600 border-primary-500 text-white" : "border-white/10 text-text-muted hover:border-white/25 hover:text-text-secondary"}`}
                            >
                                {cat.emoji} {cat.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── Main content ── */}
            <div className="section-container py-8">
                <div className="flex flex-col lg:flex-row gap-8">

                    {/* ── Sidebar Filters (desktop) ── */}
                    <aside className="hidden lg:block w-60 shrink-0 space-y-6">
                        <div className="glass-card p-5 sticky top-36">
                            <h3 className="text-sm font-semibold text-text-primary mb-4 flex items-center gap-2">
                                <SlidersHorizontal className="w-4 h-4" /> Filters
                            </h3>

                            {/* Sort */}
                            <div className="mb-5">
                                <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2">Sort By</p>
                                {SORT_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.value}
                                        onClick={() => handleFilterChange(() => setSort(opt.value))}
                                        className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all ${sort === opt.value ? "bg-primary-600/20 text-primary-300 font-medium" : "text-text-muted hover:text-text-secondary hover:bg-white/5"}`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>

                            {/* Price Range */}
                            <div>
                                <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2">Price Range</p>
                                {PRICE_RANGES.map((pr, i) => (
                                    <button
                                        key={i}
                                        onClick={() => handleFilterChange(() => setPriceRange(i))}
                                        className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all ${priceRange === i ? "bg-primary-600/20 text-primary-300 font-medium" : "text-text-muted hover:text-text-secondary hover:bg-white/5"}`}
                                    >
                                        {pr.label}
                                    </button>
                                ))}
                            </div>

                            {/* Clear filters */}
                            {(category || sort !== "createdAt" || priceRange > 0 || query) && (
                                <button
                                    onClick={() => { setCategory(""); setSort("createdAt"); setPriceRange(0); setQuery(""); setPage(1); }}
                                    className="w-full mt-4 btn-secondary text-xs py-2"
                                >
                                    <X className="w-3.5 h-3.5" /> Clear Filters
                                </button>
                            )}
                        </div>
                    </aside>

                    {/* ── Gig Grid ── */}
                    <main className="flex-1 min-w-0">
                        {/* Mobile filter bar */}
                        <div className="lg:hidden flex gap-3 mb-5">
                            <button onClick={() => setShowMobileFilters(true)} className="btn-secondary text-sm flex-1">
                                <SlidersHorizontal className="w-4 h-4" /> Filters
                            </button>
                            <select
                                value={sort}
                                onChange={(e) => handleFilterChange(() => setSort(e.target.value))}
                                className="input-field text-sm flex-1"
                            >
                                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                        </div>

                        {/* Count bar */}
                        <div className="flex items-center justify-between mb-5">
                            <p className="text-sm text-text-muted">
                                {loading ? "Loading..." : `${total} result${total !== 1 ? "s" : ""}`}
                            </p>
                        </div>

                        {/* Grid */}
                        {loading ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                                {Array.from({ length: 6 }).map((_, i) => (
                                    <div key={i} className="glass-card overflow-hidden animate-pulse">
                                        <div className="aspect-video bg-white/5" />
                                        <div className="p-4 space-y-3">
                                            <div className="h-3 bg-white/5 rounded-full w-2/3" />
                                            <div className="h-4 bg-white/5 rounded-full" />
                                            <div className="h-4 bg-white/5 rounded-full w-4/5" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : gigs.length > 0 ? (
                            <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                                    {gigs.map((gig, i) => (
                                        <GigCard key={gig.id} gig={gig} index={i} />
                                    ))}
                                </div>

                                {/* Pagination */}
                                {pages > 1 && (
                                    <div className="flex justify-center gap-2 mt-10">
                                        {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                                            <button
                                                key={p}
                                                onClick={() => setPage(p)}
                                                className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${p === page ? "bg-primary-600 text-white" : "bg-white/5 text-text-muted hover:bg-white/10"}`}
                                            >
                                                {p}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="text-center py-24">
                                <div className="text-6xl mb-4">🔍</div>
                                <h3 className="text-xl font-bold text-text-primary mb-2">No gigs found</h3>
                                <p className="text-text-muted mb-5">Try adjusting your filters or search term</p>
                                <button
                                    onClick={() => { setCategory(""); setSort("createdAt"); setPriceRange(0); setQuery(""); }}
                                    className="btn-secondary text-sm"
                                >
                                    Clear all filters
                                </button>
                            </div>
                        )}
                    </main>
                </div>
            </div>

            {/* Mobile filter drawer */}
            <AnimatePresence>
                {showMobileFilters && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 lg:hidden bg-black/70 backdrop-blur-sm"
                        onClick={() => setShowMobileFilters(false)}
                    >
                        <motion.div
                            initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
                            transition={{ type: "spring", damping: 25 }}
                            className="absolute left-0 top-0 bottom-0 w-72 glass-card rounded-none rounded-r-2xl p-6 overflow-y-auto"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="font-bold text-text-primary">Filters</h3>
                                <button onClick={() => setShowMobileFilters(false)}><X className="w-5 h-5 text-text-muted" /></button>
                            </div>

                            <div className="mb-5">
                                <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2">Sort By</p>
                                {SORT_OPTIONS.map((opt) => (
                                    <button key={opt.value} onClick={() => handleFilterChange(() => setSort(opt.value))}
                                        className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all ${sort === opt.value ? "bg-primary-600/20 text-primary-300 font-medium" : "text-text-muted"}`}>
                                        {opt.label}
                                    </button>
                                ))}
                            </div>

                            <div>
                                <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2">Price Range</p>
                                {PRICE_RANGES.map((pr, i) => (
                                    <button key={i} onClick={() => handleFilterChange(() => setPriceRange(i))}
                                        className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all ${priceRange === i ? "bg-primary-600/20 text-primary-300 font-medium" : "text-text-muted"}`}>
                                        {pr.label}
                                    </button>
                                ))}
                            </div>

                            <button onClick={() => { setShowMobileFilters(false); }} className="btn-primary w-full mt-6">Apply Filters</button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
