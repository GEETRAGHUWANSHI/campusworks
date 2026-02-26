import Link from "next/link";
import { Zap, Github, Twitter, Linkedin, Mail, Heart } from "lucide-react";

const footerLinks = {
    Platform: [
        { label: "Explore Gigs", href: "/explore" },
        { label: "Post a Service", href: "/create-gig" },
        { label: "Collaborate", href: "/workspace" },
        { label: "Dashboard", href: "/dashboard" },
    ],
    Services: [
        { label: "Coding & Dev", href: "/explore?category=coding" },
        { label: "Design & UI/UX", href: "/explore?category=design" },
        { label: "Writing & Editing", href: "/explore?category=writing" },
        { label: "Video & Media", href: "/explore?category=media" },
    ],
    Company: [
        { label: "About Us", href: "/about" },
        { label: "Blog", href: "/blog" },
        { label: "Careers", href: "/careers" },
        { label: "Press Kit", href: "/press" },
    ],
    Legal: [
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Service", href: "/terms" },
        { label: "Cookie Policy", href: "/cookies" },
        { label: "Student Verification", href: "/verify" },
    ],
};

const socialLinks = [
    { icon: Github, href: "https://github.com", label: "GitHub" },
    { icon: Twitter, href: "https://twitter.com", label: "Twitter" },
    { icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
    { icon: Mail, href: "mailto:hello@campusworks.io", label: "Email" },
];

export default function Footer() {
    return (
        <footer className="relative z-10 border-t border-primary-600/20 bg-background-secondary/30 backdrop-blur-xl">
            {/* Top section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
                    {/* Brand */}
                    <div className="lg:col-span-1">
                        <Link href="/" className="flex items-center gap-2.5 mb-4">
                            <div className="w-9 h-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shadow-sm">
                                <Zap className="w-5 h-5 text-white fill-white" />
                            </div>
                            <span className="text-xl font-bold text-text-primary">
                                Campus<span className="gradient-text">Works</span>
                            </span>
                        </Link>
                        <p className="text-sm text-text-secondary leading-relaxed mb-5">
                            The premier platform where students hire students. Powered by AI. Built for campus life.
                        </p>
                        {/* Social links */}
                        <div className="flex items-center gap-3">
                            {socialLinks.map(({ icon: Icon, href, label }) => (
                                <a
                                    key={label}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={label}
                                    className="w-9 h-9 rounded-lg bg-primary-600/10 border border-primary-600/20 flex items-center justify-center text-text-secondary hover:text-primary-300 hover:border-primary-500/40 hover:bg-primary-600/20 transition-all duration-200"
                                >
                                    <Icon className="w-4 h-4" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Links grid */}
                    <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-4 gap-8">
                        {Object.entries(footerLinks).map(([category, links]) => (
                            <div key={category}>
                                <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">
                                    {category}
                                </h3>
                                <ul className="space-y-2">
                                    {links.map((link) => (
                                        <li key={link.label}>
                                            <Link
                                                href={link.href}
                                                className="text-sm text-text-secondary hover:text-primary-300 transition-colors duration-200"
                                            >
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Newsletter bar */}
            <div className="border-t border-primary-600/10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <p className="text-sm font-medium text-text-primary">Stay in the loop</p>
                            <p className="text-xs text-text-muted mt-0.5">Get updates on new features and opportunities</p>
                        </div>
                        <div className="flex gap-2 w-full sm:w-auto">
                            <input
                                type="email"
                                placeholder="your@university.edu"
                                className="input-field text-sm flex-1 sm:w-56 py-2"
                            />
                            <button className="btn-primary text-sm py-2 px-4 whitespace-nowrap">
                                Subscribe
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom bar */}
            <div className="border-t border-primary-600/10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
                        <p className="text-xs text-text-muted">
                            © 2026 CampusWorks. All rights reserved.
                        </p>
                        <p className="text-xs text-text-muted flex items-center gap-1">
                            Made with <Heart className="w-3 h-3 text-primary-500 fill-primary-500" /> for students everywhere
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
}
