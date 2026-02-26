import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const orderSchema = z.object({
    gigId: z.string().cuid(),
    requirements: z.string().optional(),
});

// POST /api/orders — place an order
export async function POST(request: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation failed" }, { status: 400 });

    const gig = await prisma.gig.findUnique({ where: { id: parsed.data.gigId } });
    if (!gig) return NextResponse.json({ error: "Gig not found" }, { status: 404 });
    if (gig.userId === session.user.id) return NextResponse.json({ error: "You cannot order your own gig" }, { status: 400 });

    const order = await prisma.order.create({
        data: {
            gigId: parsed.data.gigId,
            clientId: session.user.id,
            freelancerId: gig.userId,
            amount: gig.price,
            deliveryDate: new Date(Date.now() + gig.deliveryDays * 86400000),
        },
    });

    return NextResponse.json(order, { status: 201 });
}

// GET /api/orders — list current user's orders (as client or freelancer)
export async function GET(request: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const role = searchParams.get("role") ?? "client"; // "client" | "freelancer"

    const orders = await prisma.order.findMany({
        where: role === "freelancer"
            ? { freelancerId: session.user.id }
            : { clientId: session.user.id },
        include: {
            gig: { select: { id: true, title: true, images: true, price: true } },
            client: { select: { id: true, name: true, username: true, profileImage: true, image: true } },
            freelancer: { select: { id: true, name: true, username: true, profileImage: true, image: true } },
            review: true,
        },
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(orders);
}

