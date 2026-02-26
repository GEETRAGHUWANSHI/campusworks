import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateOrderSchema = z.object({
    status: z.enum(["PENDING", "ACTIVE", "DELIVERED", "COMPLETED", "CANCELLED"]).optional(),
});

// GET /api/orders/[id] — fetch order detail with full workspace data
export async function GET(
    _req: Request,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const order = await prisma.order.findFirst({
        where: {
            id: params.id,
            OR: [{ clientId: session.user.id }, { freelancerId: session.user.id }],
        },
        include: {
            gig: {
                select: {
                    id: true,
                    title: true,
                    description: true,
                    images: true,
                    category: true,
                    deliveryDays: true,
                    price: true,
                },
            },
            client: {
                select: {
                    id: true,
                    name: true,
                    username: true,
                    profileImage: true,
                    image: true,
                    email: true,
                },
            },
            freelancer: {
                select: {
                    id: true,
                    name: true,
                    username: true,
                    profileImage: true,
                    image: true,
                    email: true,
                    averageRating: true,
                },
            },
            review: true,
        },
    });

    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    return NextResponse.json(order);
}

// PUT /api/orders/[id] — update order status with validation
export async function PUT(
    request: Request,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const parsed = updateOrderSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation failed" }, { status: 400 });
    }

    const order = await prisma.order.findFirst({
        where: {
            id: params.id,
            OR: [{ clientId: session.user.id }, { freelancerId: session.user.id }],
        },
    });

    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    const isFreelancer = order.freelancerId === session.user.id;
    const isClient = order.clientId === session.user.id;
    const newStatus = parsed.data.status;

    if (!newStatus) {
        return NextResponse.json(order);
    }

    // Validate status transitions
    if (isFreelancer) {
        const validTransitions: Record<string, string[]> = {
            PENDING: ["ACTIVE", "CANCELLED"],
            ACTIVE: ["DELIVERED", "CANCELLED"],
            DELIVERED: ["COMPLETED", "CANCELLED"],
            COMPLETED: [],
            CANCELLED: [],
        };

        if (!validTransitions[order.status]?.includes(newStatus)) {
            return NextResponse.json(
                { error: `Cannot transition from ${order.status} to ${newStatus}` },
                { status: 400 }
            );
        }
    }

    if (isClient) {
        const validTransitions: Record<string, string[]> = {
            PENDING: ["CANCELLED"],
            ACTIVE: [],
            DELIVERED: ["COMPLETED", "CANCELLED"],
            COMPLETED: [],
            CANCELLED: [],
        };

        if (!validTransitions[order.status]?.includes(newStatus)) {
            return NextResponse.json(
                { error: `Client cannot transition from ${order.status} to ${newStatus}` },
                { status: 400 }
            );
        }
    }

    // Update order
    const updated = await prisma.order.update({
        where: { id: params.id },
        data: {
            status: newStatus as any,
            ...(newStatus === "COMPLETED" && { completedAt: new Date() }),
        },
        include: {
            gig: { select: { id: true, title: true, images: true, category: true, deliveryDays: true, price: true } },
            client: { select: { id: true, name: true, username: true, profileImage: true, image: true } },
            freelancer: { select: { id: true, name: true, username: true, profileImage: true, image: true } },
            review: true,
        },
    });

    return NextResponse.json(updated);
}

// PATCH /api/orders/[id] — update order status
// Allowed transitions:
//   freelancer: PENDING → ACTIVE (accept), ACTIVE → DELIVERED (mark delivered)
//   client:     DELIVERED → COMPLETED (mark complete), any → CANCELLED
export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const order = await prisma.order.findFirst({
        where: {
            id: params.id,
            OR: [{ clientId: session.user.id }, { freelancerId: session.user.id }],
        },
    });

    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    const { action } = await request.json(); // "accept" | "deliver" | "complete" | "cancel"
    const isFreelancer = order.freelancerId === session.user.id;
    const isClient = order.clientId === session.user.id;

    let newStatus: string;
    let extraData: Record<string, any> = {};

    switch (action) {
        case "accept":
            if (!isFreelancer || order.status !== "PENDING")
                return NextResponse.json({ error: "Only freelancer can accept a pending order" }, { status: 403 });
            newStatus = "ACTIVE";
            break;
        case "deliver":
            if (!isFreelancer || order.status !== "ACTIVE")
                return NextResponse.json({ error: "Only freelancer can mark active order as delivered" }, { status: 403 });
            newStatus = "DELIVERED";
            break;
        case "complete":
            if (!isClient || order.status !== "DELIVERED")
                return NextResponse.json({ error: "Only client can complete a delivered order" }, { status: 403 });
            newStatus = "COMPLETED";
            extraData.completedAt = new Date();
            break;
        case "cancel":
            if (order.status === "COMPLETED")
                return NextResponse.json({ error: "Cannot cancel a completed order" }, { status: 400 });
            newStatus = "CANCELLED";
            break;
        default:
            return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const updated = await prisma.order.update({
        where: { id: params.id },
        data: { status: newStatus as any, ...extraData },
        include: {
            gig: { select: { title: true } },
            freelancer: { select: { name: true, username: true } },
            client: { select: { name: true, username: true } },
        },
    });

    return NextResponse.json(updated);
}
