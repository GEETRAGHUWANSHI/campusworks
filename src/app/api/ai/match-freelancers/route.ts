import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { matchFreelancers, FreelancerMatch } from "@/lib/ai";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/ai/match-freelancers
 * Find best freelancers for a project
 */
export async function POST(request: NextRequest) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { projectDescription } = await request.json();

    if (!projectDescription || typeof projectDescription !== "string") {
        return NextResponse.json(
            { error: "Project description required" },
            { status: 400 }
        );
    }

    try {
        // Fetch all freelancers from database
        const freelancers = await prisma.user.findMany({
            where: {
                role: { in: ["FREELANCER", "BOTH"] },
                gigs: { some: {} }, // Only users with gigs
            },
            select: {
                id: true,
                name: true,
                username: true,
                skills: true,
                bio: true,
                averageRating: true,
            },
        });

        if (freelancers.length === 0) {
            return NextResponse.json(
                { matches: [], message: "No freelancers available" },
                { status: 200 }
            );
        }

        // Use AI to match freelancers
        const matches = await matchFreelancers(projectDescription, freelancers);

        // Fetch full details of matched freelancers
        const details = await Promise.all(
            matches.map(async (match) => {
                const user = await prisma.user.findUnique({
                    where: { id: match.id },
                    select: {
                        id: true,
                        name: true,
                        username: true,
                        profileImage: true,
                        bio: true,
                        skills: true,
                        averageRating: true,
                        _count: { select: { gigs: true, ordersAsFreelancer: true } },
                    },
                });
                return { ...match, user };
            })
        );

        return NextResponse.json({ matches: details });
    } catch (error: any) {
        console.error("Error matching freelancers:", error);
        return NextResponse.json(
            { error: error.message || "Failed to match freelancers" },
            { status: 500 }
        );
    }
}

