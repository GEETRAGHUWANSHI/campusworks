import { Zap } from "lucide-react";
import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            {/* Subtle background grid */}
            <div className="fixed inset-0 bg-grid opacity-50 pointer-events-none" />
            {children}
        </div>
    );
}
