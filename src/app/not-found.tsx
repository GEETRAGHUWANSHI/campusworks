import Link from "next/link";
import { FileX2, Search, Home } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "404 – Page Not Found | CampusWorks",
    description: "The page you're looking for doesn't exist.",
};

export default function NotFound() {
    return (
        <div className="min-h-[80vh] flex items-center justify-center px-4">
            <div className="text-center max-w-lg">
                {/* Big 404 */}
                <div className="relative mb-6">
                    <span className="text-[8rem] font-black text-white/5 select-none leading-none">
                        404
                    </span>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-20 h-20 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                            <FileX2 className="w-10 h-10 text-violet-400" />
                        </div>
                    </div>
                </div>

                <h1 className="text-3xl font-extrabold text-white mb-3">
                    Page not found
                </h1>
                <p className="text-slate-400 text-sm leading-relaxed mb-8">
                    The page you&apos;re looking for doesn&apos;t exist or has been moved.
                    Let&apos;s get you back on track.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition-colors"
                    >
                        <Home className="w-4 h-4" /> Back to Home
                    </Link>
                    <Link
                        href="/explore"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm transition-colors"
                    >
                        <Search className="w-4 h-4" /> Browse Gigs
                    </Link>
                </div>
            </div>
        </div>
    );
}
