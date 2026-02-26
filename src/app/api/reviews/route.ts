import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const reviewSchema = z.object({
    orderId: z.string().cuid(),
    rating: z.number().int().min(1).max(5),
    comment: z.string().min(10, "Review must be at least 10 characters").max(1000),
});

// POST /api/reviews — submit review for a completed order
export async function POST(request: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation failed" }, { status: 400 });

    const order = await prisma.order.findFirst({
        where: { id: parsed.data.orderId, clientId: session.user.id, status: "COMPLETED" },
    });
    if (!order) return NextResponse.json({ error: "Order not found or not completed" }, { status: 404 });

    // Prevent duplicate reviews
    const existing = await prisma.review.findFirst({ where: { orderId: parsed.data.orderId } });
    if (existing) return NextResponse.json({ error: "Review already submitted" }, { status: 409 });

    const review = await prisma.review.create({
        data: {
            orderId: parsed.data.orderId,
            reviewerId: session.user.id,
            revieweeId: order.freelancerId,
            rating: parsed.data.rating,
            comment: parsed.data.comment,
        },
    });

    // Recalculate freelancer's average rating
    const stats = await prisma.review.aggregate({
        where: { revieweeId: order.freelancerId },
        _avg: { rating: true },
    });
    await prisma.user.update({
        where: { id: order.freelancerId },
        data: { averageRating: stats._avg.rating ?? 0 },
    });

    return NextResponse.json(review, { status: 201 });
}

