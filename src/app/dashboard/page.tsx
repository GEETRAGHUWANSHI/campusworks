"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
    LayoutDashboard, Briefcase, ShoppingBag, MessageSquare,
    Plus, Pencil, Eye, Zap, TrendingUp, Star, Clock,
    Building2, ArrowRight, CheckCircle2, IndianRupee, Package
} from "lucide-react";
import { EditProfileModal } from "@/components/profile/EditProfileModal";
import { AddProjectForm, AddWorkHistoryForm } from "@/components/profile/ProfileForms";
import type { UserProfile, PortfolioItem } from "@/types/profile";

type OrderStatus = "PENDING" | "ACTIVE" | "DELIVERED" | "COMPLETED" | "CANCELLED";
interface Order {
    id: string; amount: number; status: OrderStatus;
    gig: { title: string; images: string[] };
    client: { name: string | null };
    freelancer: { name: string | null };
    deliveryDate: string;
}

const STATUS_COLOR: Record<OrderStatus, string> = {
    PENDING: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
    ACTIVE: "text-primary-400 bg-primary-400/10 border-primary-400/30",
    DELIVERED: "text-blue-400 bg-blue-400/10 border-blue-400/30",
    COMPLETED: "text-green-400 bg-green-400/10 border-green-400/30",
    CANCELLED: "text-red-400 bg-red-400/10 border-red-400/30",
};

export default function DashboardPage() {
    const { data: session, status } = useSession();
    const router = useRouter();

    const [profile, setProfile] = useState<Partial<UserProfile> | null>(null);
    const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
    const [clientOrders, setClientOrders] = useState<Order[]>([]);
    const [freelancerOrders, setFreelancerOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    const [showEditProfile, setShowEditProfile] = useState(false);
    const [showAddProject, setShowAddProject] = useState(false);
    const [showAddWork, setShowAddWork] = useState(false);

    useEffect(() => {
        if (status === "unauthenticated") router.replace("/auth/login?callbackUrl=/dashboard");
    }, [status, router]);

    useEffect(() => {
        if (status !== "authenticated") return;
        Promise.all([
            fetch("/api/profile").then((r) => r.json()),
            fetch("/api/portfolio").then((r) => r.json()),
            fetch("/api/orders?role=client").then((r) => r.json()),
            fetch("/api/orders?role=freelancer").then((r) => r.json()),
        ]).then(([prof, port, cOrders, fOrders]) => {
            setProfile(prof);
            setPortfolioItems(port ?? []);
            setClientOrders(Array.isArray(cOrders) ? cOrders : []);
            setFreelancerOrders(Array.isArray(fOrders) ? fOrders : []);
            setLoading(false);
        });
    }, [status]);

    if (status === "loading" || loading) {
        return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 rounded-full border-2 border-primary-500 border-t-transparent animate-spin" /></div>;
    }

    const user = session?.user;
    const avatar = profile?.profileImage || profile?.image;

    const activeFreelancerOrders = freelancerOrders.filter((o) => ["PENDING", "ACTIVE", "DELIVERED"].includes(o.status));
    const completedFreelancerOrders = freelancerOrders.filter((o) => o.status === "COMPLETED");
    const earnings = completedFreelancerOrders.reduce((s, o) => s + o.amount, 0);

    const stats = [
        { label: "Portfolio Items", value: portfolioItems.length, icon: Eye, color: "text-cyan-400", bg: "bg-cyan-400/10 border-cyan-400/20" },
        { label: "Active Orders", value: activeFreelancerOrders.length, icon: Package, color: "text-primary-400", bg: "bg-primary-600/10 border-primary-500/20" },
        { label: "Completed Jobs", value: completedFreelancerOrders.length, icon: CheckCircle2, color: "text-green-400", bg: "bg-green-400/10 border-green-400/20" },
        { label: "Total Earned", value: `₹${earnings.toLocaleString("en-IN")}`, icon: IndianRupee, color: "text-yellow-400", bg: "bg-yellow-400/10 border-yellow-400/20" },
    ];

    return (
        <div className="min-h-screen pt-24 pb-16">
            <div className="section-container">

                {/* ── Profile header ── */}
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 mb-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                        <div className="relative w-20 h-20 rounded-lg overflow-hidden border-2 border-primary-600/30 shrink-0">
                            {avatar ? (
                                avatar.startsWith("data:") ? (
                                    <img src={avatar as string} alt="Avatar" className="w-full h-full object-cover" />
                                ) : (
                                    <Image src={avatar as string} alt="Avatar" fill className="object-cover" />
                                )
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-primary text-primary-foreground text-white text-2xl font-bold">{user?.name?.charAt(0) ?? "U"}</div>
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h1 className="text-2xl font-extrabold text-text-primary">{user?.name}</h1>
                            <p className="text-text-muted text-sm">@{user?.username ?? "—"}</p>
                            <div className="flex gap-2 mt-2 flex-wrap">
                                <span className="badge text-xs"><Zap className="w-3 h-3" /> {user?.role ?? "CLIENT"}</span>
                                {profile?.university && <span className="badge text-xs">{profile.university}</span>}
                            </div>
                        </div>
                        <div className="flex flex-col gap-2 shrink-0 w-full sm:w-auto">
                            <button onClick={() => setShowEditProfile(true)} className="btn-primary text-sm">
                                <Pencil className="w-4 h-4" /> Edit Profile
                            </button>
                            {user?.username && (
                                <Link href={`/profile/${user.username}`} className="btn-secondary text-sm text-center">
                                    <Eye className="w-4 h-4" /> View Profile
                                </Link>
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* ── Stats ── */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    {stats.map((s, i) => {
                        const Icon = s.icon;
                        return (
                            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="glass-card p-5">
                                <div className={`w-10 h-10 rounded-lg border ${s.bg} flex items-center justify-center mb-3`}>
                                    <Icon className={`w-5 h-5 ${s.color}`} />
                                </div>
                                <p className="text-xl font-extrabold text-text-primary">{s.value}</p>
                                <p className="text-xs text-text-muted mt-0.5">{s.label}</p>
                            </motion.div>
                        );
                    })}
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* ── Active Orders as Freelancer ── */}
                    <div className="lg:col-span-2 space-y-5">
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <h2 className="text-base font-bold text-text-primary">Active Orders <span className="text-primary-400">({activeFreelancerOrders.length})</span></h2>
                                <Link href="/orders" className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></Link>
                            </div>

                            {activeFreelancerOrders.length === 0 ? (
                                <div className="glass-card p-8 text-center">
                                    <Package className="w-8 h-8 mx-auto text-text-muted opacity-40 mb-2" />
                                    <p className="text-sm text-text-muted">No active orders yet</p>
                                    <Link href="/create-gig" className="btn-primary text-xs mt-3 inline-flex"><Plus className="w-3.5 h-3.5" /> Create a Gig</Link>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {activeFreelancerOrders.slice(0, 4).map((order, i) => (
                                        <motion.div key={order.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}>
                                            <Link href={`/orders/${order.id}`} className="glass-card-hover flex items-center gap-3 p-4 group">
                                                <div className="relative w-14 h-10 rounded-lg overflow-hidden bg-background-secondary shrink-0">
                                                    {order.gig.images?.[0] ? <Image src={order.gig.images[0]} alt="" fill className="object-cover" /> : <div className="flex items-center justify-center h-full text-lg">📦</div>}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-semibold text-text-primary truncate group-hover:text-primary-300 transition-colors">{order.gig.title}</p>
                                                    <p className="text-xs text-text-muted">from {order.client.name}</p>
                                                </div>
                                                <div className="flex flex-col items-end gap-1 shrink-0">
                                                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${STATUS_COLOR[order.status]}`}>{order.status}</span>
                                                    <p className="text-xs text-text-muted">Due {new Date(order.deliveryDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
                                                </div>
                                            </Link>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* ── Portfolio ── */}
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <h2 className="text-base font-bold text-text-primary">Portfolio</h2>
                                <button onClick={() => setShowAddProject(true)} className="btn-primary text-xs px-3 py-2"><Plus className="w-3.5 h-3.5" /> Add</button>
                            </div>
                            {portfolioItems.length === 0 ? (
                                <div className="glass-card p-8 text-center">
                                    <Briefcase className="w-8 h-8 mx-auto text-text-muted opacity-40 mb-2" />
                                    <p className="text-sm text-text-muted mb-3">No projects yet</p>
                                    <button onClick={() => setShowAddProject(true)} className="btn-secondary text-xs"><Plus className="w-3.5 h-3.5" /> Add Project</button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                    {portfolioItems.slice(0, 5).map((item, i) => (
                                        <motion.div key={item.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} whileHover={{ y: -3 }} className="glass-card-hover overflow-hidden group cursor-pointer">
                                            <div className="relative aspect-video bg-background-secondary">
                                                {item.images?.[0] ? <Image src={item.images[0]} alt={item.title} fill className="object-cover group-hover:scale-105 transition-transform duration-400" /> : <div className="flex items-center justify-center h-full"><Briefcase className="w-6 h-6 text-text-muted opacity-30" /></div>}
                                            </div>
                                            <div className="p-2.5"><p className="text-xs font-semibold text-text-primary truncate">{item.title}</p></div>
                                        </motion.div>
                                    ))}
                                    <motion.button onClick={() => setShowAddProject(true)} whileHover={{ y: -3 }} className="glass-card border-dashed border-primary-600/30 hover:border-primary-500/60 flex flex-col items-center justify-center gap-1.5 aspect-square text-text-muted hover:text-primary-400 transition-all">
                                        <Plus className="w-6 h-6" /><span className="text-xs">Add</span>
                                    </motion.button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* ── Right sidebar ── */}
                    <div className="space-y-5">
                        {/* Earnings card */}
                        <div className="glass-card p-5 bg-primary-600/5 border-primary-500/20">
                            <div className="flex items-center gap-2 mb-3">
                                <TrendingUp className="w-4 h-4 text-primary-400" />
                                <h3 className="text-sm font-bold text-text-primary">Earnings</h3>
                            </div>
                            <p className="text-3xl font-extrabold gradient-text mb-1">₹{earnings.toLocaleString("en-IN")}</p>
                            <p className="text-xs text-text-muted">from {completedFreelancerOrders.length} completed orders</p>
                            <div className="h-px bg-white/10 my-3" />
                            <div className="space-y-1.5">
                                {[
                                    { label: "Pending", value: activeFreelancerOrders.filter(o => o.status === "PENDING").length },
                                    { label: "Active", value: activeFreelancerOrders.filter(o => o.status === "ACTIVE").length },
                                    { label: "Delivered", value: activeFreelancerOrders.filter(o => o.status === "DELIVERED").length },
                                ].map((r) => (
                                    <div key={r.label} className="flex justify-between text-xs">
                                        <span className="text-text-muted">{r.label}</span>
                                        <span className="text-text-secondary font-medium">{r.value} orders</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Orders placed as client */}
                        <div className="glass-card p-5">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-sm font-bold text-text-primary">As Client</h3>
                                <Link href="/orders" className="text-xs text-primary-400">View all</Link>
                            </div>
                            {clientOrders.filter(o => o.status !== "CANCELLED").slice(0, 3).length === 0 ? (
                                <p className="text-xs text-text-muted text-center py-3">No orders placed yet</p>
                            ) : (
                                <div className="space-y-2">
                                    {clientOrders.filter(o => o.status !== "CANCELLED").slice(0, 3).map((o) => (
                                        <Link key={o.id} href={`/orders/${o.id}`} className="flex items-center justify-between gap-2 hover:opacity-80 transition-opacity">
                                            <p className="text-xs text-text-secondary truncate">{o.gig.title}</p>
                                            <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full border font-medium ${STATUS_COLOR[o.status]}`}>{o.status}</span>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Messages Widget */}
                        <div className="glass-card p-5 border-cyan-500/30">
                            <div className="flex items-center gap-2 mb-3">
                                <MessageSquare className="w-4 h-4 text-cyan-400" />
                                <h3 className="text-sm font-bold text-text-primary">Messages</h3>
                            </div>
                            <p className="text-xs text-text-muted mb-4">Direct messaging coming soon</p>
                            <Link href="/workspace" className="btn-secondary w-full text-xs py-2 justify-center">
                                <MessageSquare className="w-3.5 h-3.5" /> Open Workspace
                            </Link>
                        </div>

                        {/* Quick actions */}
                        <div className="grid grid-cols-2 gap-2">
                            {[
                                { label: "Create Gig", href: "/create-gig", icon: Plus, desc: "List a service" },
                                { label: "Explore", href: "/explore", icon: Briefcase, desc: "Browse gigs" },
                                { label: "Messages", href: "/workspace", icon: MessageSquare, desc: "Collaborate" },
                                { label: "Work History", href: "#", icon: Building2, desc: "Add exp", onClick: () => setShowAddWork(true) },
                            ].map(({ label, href, icon: Icon, desc, onClick }) => (
                                onClick ? (
                                    <button key={label} onClick={onClick} className="glass-card-hover p-3 flex flex-col gap-1 text-left group">
                                        <div className="w-8 h-8 rounded-lg bg-primary-600/10 border border-primary-500/20 flex items-center justify-center group-hover:bg-primary-600/20 transition-colors"><Icon className="w-4 h-4 text-primary-400" /></div>
                                        <p className="text-xs font-semibold text-text-primary">{label}</p>
                                        <p className="text-xs text-text-muted">{desc}</p>
                                    </button>
                                ) : (
                                    <Link key={label} href={href} className="glass-card-hover p-3 flex flex-col gap-1 group">
                                        <div className="w-8 h-8 rounded-lg bg-primary-600/10 border border-primary-500/20 flex items-center justify-center group-hover:bg-primary-600/20 transition-colors"><Icon className="w-4 h-4 text-primary-400" /></div>
                                        <p className="text-xs font-semibold text-text-primary">{label}</p>
                                        <p className="text-xs text-text-muted">{desc}</p>
                                    </Link>
                                )
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {showEditProfile && profile && (
                <EditProfileModal profile={profile as any} onClose={() => setShowEditProfile(false)} onSaved={(u) => setProfile((p) => ({ ...p, ...u }))} />
            )}
            {showAddProject && <AddProjectForm onClose={() => setShowAddProject(false)} onSaved={() => fetch("/api/portfolio").then(r => r.json()).then(setPortfolioItems)} />}
            {showAddWork && <AddWorkHistoryForm onClose={() => setShowAddWork(false)} onSaved={() => { }} />}
        </div>
    );
}
