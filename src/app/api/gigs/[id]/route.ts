import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// GET /api/gigs/[id] — public gig detail
export async function GET(
    _req: Request,
    { params }: { params: { id: string } }
) {
    const gig = await prisma.gig.findUnique({
        where: { id: params.id },
        include: {
            user: {
                select: {
                    id: true, name: true, username: true,
                    profileImage: true, image: true, bio: true,
                    averageRating: true, isVerified: true, university: true,
                    skills: true, createdAt: true,
                    _count: { select: { ordersAsFreelancer: true, gigs: true } },
                },
            },
            orders: {
                include: {
                    review: {
                        include: {
                            reviewer: { select: { name: true, username: true, profileImage: true, image: true } },
                        },
                    },
                },
                where: { status: "COMPLETED" },
                orderBy: { completedAt: "desc" },
                take: 10,
            },
            _count: { select: { orders: true } },
        },
    });

    if (!gig) return NextResponse.json({ error: "Gig not found" }, { status: 404 });

    // Increment view count (fire and forget)
    prisma.gig.update({ where: { id: params.id }, data: { views: { increment: 1 } } }).catch(() => { });

    return NextResponse.json(gig);
}

// PATCH /api/gigs/[id] — update (owner only)
export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const gig = await prisma.gig.findFirst({ where: { id: params.id, userId: session.user.id } });
    if (!gig) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const body = await request.json();
    const updated = await prisma.gig.update({
        where: { id: params.id },
        data: body,
    });

    return NextResponse.json(updated);
}

// DELETE /api/gigs/[id]
export async function DELETE(
    _req: Request,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const gig = await prisma.gig.findFirst({ where: { id: params.id, userId: session.user.id } });
    if (!gig) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await prisma.gig.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
}
