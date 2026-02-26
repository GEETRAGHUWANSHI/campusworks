import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const portfolioSchema = z.object({
    title: z.string().min(1).max(200),
    description: z.string().min(1).max(2000),
    // Allow both HTTP/HTTPS URLs and data URLs (for image uploads)
    images: z.array(
        z.string().refine(
            (val) => val.startsWith("data:") || val.startsWith("http://") || val.startsWith("https://"),
            "Must be a valid image URL or data URL"
        )
    ).max(10),
    tools: z.array(z.string()).max(20),
    liveUrl: z.string().url().optional().or(z.literal("")),
    sourceUrl: z.string().url().optional().or(z.literal("")),
    featured: z.boolean().optional(),
    completedAt: z.string().datetime().optional().nullable(),
});

// GET — fetch all portfolio items for current user
export async function GET() {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const items = await prisma.portfolioItem.findMany({
        where: { userId: session.user.id },
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json(items);
}

// POST — create a new portfolio item
export async function POST(request: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const parsed = portfolioSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation failed" }, { status: 400 });
    }

    const item = await prisma.portfolioItem.create({
        data: { ...parsed.data, userId: session.user.id },
    });

    return NextResponse.json(item, { status: 201 });
}

