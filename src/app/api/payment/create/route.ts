import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Razorpay from "razorpay";

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

// POST /api/payment/create
// Creates a Razorpay order (before actual DB order is created)
export async function POST(request: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { gigId } = await request.json();
    if (!gigId) return NextResponse.json({ error: "gigId required" }, { status: 400 });

    const gig = await prisma.gig.findUnique({
        where: { id: gigId, isActive: true },
        include: { user: { select: { id: true, name: true } } },
    });

    if (!gig) return NextResponse.json({ error: "Gig not found" }, { status: 404 });
    if (gig.userId === session.user.id)
        return NextResponse.json({ error: "Cannot purchase your own gig" }, { status: 400 });

    // Amount in paise (Razorpay uses smallest currency unit)
    const amountInPaise = Math.round(gig.price * 100);

    const razorpayOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency: "INR",
        receipt: `gig_${gigId}_${Date.now()}`,
        notes: {
            gigId,
            clientId: session.user.id,
            freelancerId: gig.userId,
        },
    });

    return NextResponse.json({
        orderId: razorpayOrder.id,
        amount: amountInPaise,
        currency: "INR",
        keyId: process.env.RAZORPAY_KEY_ID,
        gig: {
            title: gig.title,
            price: gig.price,
            freelancerName: gig.user.name,
        },
    });
}

