function Skeleton({ className = "" }: { className?: string }) {
    return <div className={`animate-pulse rounded-xl bg-white/5 ${className}`} />;
}

export default function ExploreLoading() {
    return (
        <div className="min-h-screen pt-24 pb-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Search bar skeleton */}
                <div className="mb-8 space-y-4">
                    <Skeleton className="h-12 w-full max-w-2xl rounded-2xl" />
                    <div className="flex gap-2 flex-wrap">
                        {[...Array(6)].map((_, i) => (
                            <Skeleton key={i} className="h-8 w-24 rounded-full" />
                        ))}
                    </div>
                </div>

                {/* Gig grid skeleton */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden">
                            <Skeleton className="aspect-video w-full rounded-none" />
                            <div className="p-4 space-y-2">
                                <div className="flex items-center gap-2">
                                    <Skeleton className="w-7 h-7 rounded-full shrink-0" />
                                    <Skeleton className="h-3 w-24" />
                                </div>
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-3/4" />
                                <div className="flex items-center justify-between pt-1">
                                    <Skeleton className="h-3 w-16" />
                                    <Skeleton className="h-5 w-20" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
