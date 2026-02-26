// Reusable skeleton loading component
function Skeleton({ className = "" }: { className?: string }) {
    return (
        <div className={`animate-pulse rounded-xl bg-white/5 ${className}`} />
    );
}

export default function DashboardLoading() {
    return (
        <div className="min-h-screen pt-24 pb-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                {/* Profile header skeleton */}
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                    <div className="flex items-center gap-5">
                        <Skeleton className="w-20 h-20 rounded-2xl shrink-0" />
                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-6 w-48" />
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-5 w-24 rounded-full" />
                        </div>
                        <div className="hidden sm:flex gap-2">
                            <Skeleton className="h-10 w-28 rounded-xl" />
                            <Skeleton className="h-10 w-28 rounded-xl" />
                        </div>
                    </div>
                </div>

                {/* Stats row skeleton */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
                            <Skeleton className="w-10 h-10 rounded-xl" />
                            <Skeleton className="h-7 w-16" />
                            <Skeleton className="h-4 w-24" />
                        </div>
                    ))}
                </div>

                {/* Content area skeleton */}
                <div className="grid lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-3">
                        <Skeleton className="h-6 w-32" />
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex items-center gap-4">
                                <Skeleton className="w-14 h-10 rounded-lg shrink-0" />
                                <div className="flex-1 space-y-1.5">
                                    <Skeleton className="h-4 w-3/4" />
                                    <Skeleton className="h-3 w-1/2" />
                                </div>
                                <Skeleton className="h-6 w-20 rounded-full" />
                            </div>
                        ))}
                    </div>
                    <div className="space-y-4">
                        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
                            <Skeleton className="h-5 w-24" />
                            <Skeleton className="h-10 w-40" />
                            <Skeleton className="h-3 w-full" />
                            <Skeleton className="h-3 w-3/4" />
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-2">
                            {[...Array(3)].map((_, i) => (
                                <Skeleton key={i} className="h-8 w-full" />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
