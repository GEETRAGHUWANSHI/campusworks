"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Zap, ChevronDown, LayoutDashboard, LogOut, Plus } from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { cn } from "@/lib/utils";

const navLinks = [
    { label: "Explore", href: "/explore" },
    { label: "How it Works", href: "#how-it-works" },
    {
        label: "Services",
        href: "#",
        dropdown: [
            { label: "💻 Web Dev", href: "/explore?category=web-development" },
            { label: "🎨 UI/UX Design", href: "/explore?category=ui-ux-design" },
            { label: "✍️ Writing", href: "/explore?category=content-writing" },
            { label: "🤖 AI / ML", href: "/explore?category=ai-ml" },
        ],
    },
    { label: "Collaborate", href: "/workspace" },
    { label: "My Orders", href: "/orders" },
];

export default function Navbar() {
    const { data: session } = useSession();
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);
    const [showUserMenu, setShowUserMenu] = useState(false);

    const avatar = session?.user?.profileImage || session?.user?.image;

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <motion.header
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className={cn(
                "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
                scrolled
                    ? "bg-background/80 backdrop-blur-xl border-b border-primary-600/20 shadow-card"
                    : "bg-transparent"
            )}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 lg:h-20">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2.5 group">
                        <div className="relative">
                            <div className="w-9 h-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow duration-300">
                                <Zap className="w-5 h-5 text-white fill-white" />
                            </div>
                            <div className="absolute -inset-1 bg-primary-600/30 rounded-lg blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </div>
                        <span className="text-xl font-bold text-text-primary">
                            Campus<span className="gradient-text">Works</span>
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden lg:flex items-center gap-1">
                        {navLinks.map((link) => (
                            <div key={link.label} className="relative">
                                {link.dropdown ? (
                                    <div
                                        onMouseEnter={() => setOpenDropdown(link.label)}
                                        onMouseLeave={() => setOpenDropdown(null)}
                                    >
                                        <button className="flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all duration-200">
                                            {link.label}
                                            <ChevronDown
                                                className={cn(
                                                    "w-4 h-4 transition-transform duration-200",
                                                    openDropdown === link.label && "rotate-180"
                                                )}
                                            />
                                        </button>
                                        <AnimatePresence>
                                            {openDropdown === link.label && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                                                    transition={{ duration: 0.15 }}
                                                    className="absolute top-full left-0 mt-2 w-48 glass-card p-2 shadow-card"
                                                >
                                                    {link.dropdown.map((item) => (
                                                        <Link
                                                            key={item.label}
                                                            href={item.href}
                                                            className="block px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-primary-600/10 transition-all duration-150"
                                                        >
                                                            {item.label}
                                                        </Link>
                                                    ))}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                ) : (
                                    <Link
                                        href={link.href}
                                        className="px-4 py-2 rounded-lg text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all duration-200"
                                    >
                                        {link.label}
                                    </Link>
                                )}
                            </div>
                        ))}
                    </nav>

                    {/* Desktop CTA */}
                    <div className="hidden lg:flex items-center gap-3">
                        {session ? (
                            <>
                                <Link href="/create-gig" className="btn-secondary text-sm">
                                    <Plus className="w-4 h-4" /> Create Gig
                                </Link>
                                {/* User avatar dropdown */}
                                <div className="relative" onMouseEnter={() => setShowUserMenu(true)} onMouseLeave={() => setShowUserMenu(false)}>
                                    <button className="w-9 h-9 rounded-lg overflow-hidden border-2 border-primary-600/40 hover:border-primary-500 transition-colors">
                                        {avatar ? (
                                            <Image src={avatar} alt={session.user?.name ?? ""} width={36} height={36} className="object-cover w-full h-full" />
                                        ) : (
                                            <div className="w-full h-full bg-primary text-primary-foreground flex items-center justify-center text-white text-sm font-bold">
                                                {session.user?.name?.charAt(0) ?? "U"}
                                            </div>
                                        )}
                                    </button>
                                    <AnimatePresence>
                                        {showUserMenu && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                                                transition={{ duration: 0.15 }}
                                                className="absolute top-full right-0 mt-2 w-48 glass-card p-2 shadow-card"
                                            >
                                                <Link href="/dashboard" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-primary-600/10 transition-all">
                                                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                                                </Link>
                                                <Link href={`/profile/${session.user?.username}`} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-primary-600/10 transition-all">
                                                    <Zap className="w-4 h-4" /> My Profile
                                                </Link>
                                                <div className="h-px bg-white/10 my-1" />
                                                <button onClick={() => signOut({ callbackUrl: "/" })} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-all">
                                                    <LogOut className="w-4 h-4" /> Sign Out
                                                </button>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link href="/auth/login" className="px-4 py-2 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors duration-200">
                                    Sign In
                                </Link>
                                <Link href="/auth/signup" className="btn-primary text-sm">
                                    <Zap className="w-4 h-4" /> Get Started Free
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile toggle */}
                    <button
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className="lg:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all duration-200"
                        aria-label="Toggle menu"
                    >
                        <AnimatePresence mode="wait">
                            {mobileOpen ? (
                                <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                                    <X className="w-6 h-6" />
                                </motion.div>
                            ) : (
                                <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                                    <Menu className="w-6 h-6" />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="lg:hidden overflow-hidden bg-background/95 backdrop-blur-xl border-b border-primary-600/20"
                    >
                        <div className="px-4 py-4 space-y-1">
                            {navLinks.map((link) => (
                                <div key={link.label}>
                                    <Link
                                        href={link.href}
                                        onClick={() => setMobileOpen(false)}
                                        className="block px-4 py-3 rounded-lg text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-primary-600/10 transition-all duration-200"
                                    >
                                        {link.label}
                                    </Link>
                                    {link.dropdown && (
                                        <div className="ml-4 mt-1 space-y-1">
                                            {link.dropdown.map((item) => (
                                                <Link
                                                    key={item.label}
                                                    href={item.href}
                                                    onClick={() => setMobileOpen(false)}
                                                    className="block px-4 py-2 rounded-lg text-xs text-text-muted hover:text-text-secondary hover:bg-primary-600/5 transition-all duration-200"
                                                >
                                                    {item.label}
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                            <div className="pt-3 flex flex-col gap-2">
                                {session ? (
                                    <>
                                        <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="btn-secondary text-sm text-center">
                                            <LayoutDashboard className="w-4 h-4" /> Dashboard
                                        </Link>
                                        <Link href="/create-gig" onClick={() => setMobileOpen(false)} className="btn-primary text-sm text-center">
                                            <Plus className="w-4 h-4" /> Create Gig
                                        </Link>
                                        <button onClick={() => signOut({ callbackUrl: "/" })} className="btn-secondary text-sm text-center text-red-400 border-red-500/30 hover:bg-red-500/10">
                                            <LogOut className="w-4 h-4" /> Sign Out
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <Link href="/auth/login" onClick={() => setMobileOpen(false)} className="btn-secondary text-sm text-center">Sign In</Link>
                                        <Link href="/auth/signup" onClick={() => setMobileOpen(false)} className="btn-primary text-sm text-center">Get Started Free</Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.header>
    );
}
