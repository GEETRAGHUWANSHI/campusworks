import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import { z } from "zod";

const verifySchema = z.object({
    razorpay_order_id: z.string(),
    razorpay_payment_id: z.string(),
    razorpay_signature: z.string(),
    gigId: z.string(),
    requirements: z.string().optional(),
});

// POST /api/payment/verify
// Called client-side after Razorpay checkout succeeds.
// Verifies signature, then creates the DB order.
export async function POST(request: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, gigId, requirements } = parsed.data;

    // Verify HMAC-SHA256 signature
    const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

    if (expectedSignature !== razorpay_signature) {
        return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
    }

    // Fetch gig details to derive order fields
    const gig = await prisma.gig.findUnique({ where: { id: gigId } });
    if (!gig) return NextResponse.json({ error: "Gig not found" }, { status: 404 });

    // Create the actual order in DB
    const order = await prisma.order.create({
        data: {
            gigId,
            clientId: session.user.id,
            freelancerId: gig.userId,
            amount: gig.price,
            status: "PENDING",
            requirements: requirements ?? "",
            deliveryDate: new Date(Date.now() + gig.deliveryDays * 86_400_000),
        },
        include: {
            gig: { select: { title: true } },
            freelancer: { select: { name: true, username: true } },
        },
    });

    return NextResponse.json({ orderId: order.id, success: true }, { status: 201 });
}

