import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/users/[username] — public profile by username
export async function GET(
    _request: Request,
    { params }: { params: { username: string } }
) {
    const user = await prisma.user.findUnique({
        where: { username: params.username },
        select: {
            id: true,
            name: true,
            username: true,
            bio: true,
            university: true,
            skills: true,
            profileImage: true,
            coverImage: true,
            image: true,
            role: true,
            averageRating: true,
            isVerified: true,
            website: true,
            socialLinks: true,
            createdAt: true,
            portfolioItems: {
                orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
            },
            workHistory: {
                orderBy: { startDate: "desc" },
            },
            reviewsReceived: {
                include: {
                    reviewer: {
                        select: { id: true, name: true, username: true, profileImage: true, image: true },
                    },
                },
                orderBy: { createdAt: "desc" },
                take: 10,
            },
            _count: {
                select: { gigs: true, ordersAsFreelancer: true },
            },
        },
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    return NextResponse.json(user);
}
