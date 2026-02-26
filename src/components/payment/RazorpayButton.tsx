"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShoppingBag, Lock } from "lucide-react";

interface RazorpayButtonProps {
    gigId: string;
    gigTitle: string;
    price: number;
    freelancerName: string;
    requirements: string;
    userName: string;
    userEmail: string;
}

declare global {
    interface Window {
        Razorpay: any;
    }
}

function loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve) => {
        if (document.getElementById("razorpay-script")) { resolve(true); return; }
        const s = document.createElement("script");
        s.id = "razorpay-script";
        s.src = "https://checkout.razorpay.com/v1/checkout.js";
        s.onload = () => resolve(true);
        s.onerror = () => resolve(false);
        document.body.appendChild(s);
    });
}

export function RazorpayButton({
    gigId, gigTitle, price, freelancerName, requirements, userName, userEmail
}: RazorpayButtonProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handlePay = async () => {
        setLoading(true);
        setError(null);

        // 1. Load SDK
        const loaded = await loadRazorpayScript();
        if (!loaded) { setError("Failed to load payment gateway. Check your internet."); setLoading(false); return; }

        // 2. Create Razorpay order on server
        const createRes = await fetch("/api/payment/create", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ gigId }),
        });
        const createData = await createRes.json();
        if (!createRes.ok) { setError(createData.error ?? "Could not initiate payment"); setLoading(false); return; }

        // 3. Open Razorpay checkout
        const rzp = new window.Razorpay({
            key: createData.keyId,
            amount: createData.amount,
            currency: createData.currency,
            name: "CampusWorks",
            description: gigTitle,
            order_id: createData.orderId,
            prefill: { name: userName, email: userEmail },
            theme: { color: "#7c3aed" },
            modal: { ondismiss: () => setLoading(false) },

            handler: async (response: {
                razorpay_payment_id: string;
                razorpay_order_id: string;
                razorpay_signature: string;
            }) => {
                // 4. Verify on server and create DB order
                const verifyRes = await fetch("/api/payment/verify", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature,
                        gigId,
                        requirements,
                    }),
                });
                const verifyData = await verifyRes.json();
                if (!verifyRes.ok) { setError(verifyData.error ?? "Payment verification failed"); setLoading(false); return; }
                router.push(`/orders/${verifyData.orderId}?success=1`);
            },
        });

        rzp.open();
    };

    return (
        <div>
            {error && (
                <div className="mb-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-300">
                    {error}
                </div>
            )}
            <button
                onClick={handlePay}
                disabled={loading}
                className="btn-primary w-full py-4 text-base"
                id="razorpay-pay-btn"
            >
                {loading ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
                ) : (
                    <><ShoppingBag className="w-5 h-5" /> Pay ₹{price.toLocaleString("en-IN")} &amp; Hire</>
                )}
            </button>
            <div className="flex items-center justify-center gap-1.5 mt-2 text-xs text-text-muted">
                <Lock className="w-3 h-3" /> Secured by Razorpay
            </div>
        </div>
    );
}
