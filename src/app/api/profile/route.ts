import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const imageField = z
    .string()
    .refine(
        (val) => val.startsWith("data:") || val.startsWith("http://") || val.startsWith("https://"),
        "Must be a valid image URL or data URL"
    )
    .nullable()
    .optional();

// URL field helper: allow empty or any string (previous validation was too strict and
// caused saves to fail when users entered URLs without a protocol)
const optionalUrl = z.string().optional();

const updateProfileSchema = z.object({
    name: z.string().min(2).max(100).optional(),
    bio: z.string().max(500).optional(),
    university: z.string().max(200).optional(),
    website: optionalUrl,
    skills: z.array(z.string()).max(20).optional(),
    profileImage: imageField,
    coverImage: imageField,
    socialLinks: z
        .object({
            github: optionalUrl,
            linkedin: optionalUrl,
            twitter: optionalUrl,
            instagram: optionalUrl,
        })
        .optional(),
    role: z.enum(["FREELANCER", "CLIENT", "BOTH"]).optional(),
});

// GET /api/profile — fetch current user's full profile
export async function GET() {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: {
            portfolioItems: { orderBy: { createdAt: "desc" } },
            workHistory: { orderBy: { startDate: "desc" } },
            reviewsReceived: {
                include: {
                    reviewer: { select: { id: true, name: true, username: true, profileImage: true, image: true } },
                },
                orderBy: { createdAt: "desc" },
            },
            _count: { select: { gigs: true, ordersAsFreelancer: true } },
        },
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Omit password hash from response
    const { passwordHash, ...safeUser } = user;
    return NextResponse.json(safeUser);
}

// PATCH /api/profile — update current user's profile
export async function PATCH(request: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    console.log("📝 PATCH /api/profile received body:", body);
    const parsed = updateProfileSchema.safeParse(body);
    console.log("🔍 Parsed result:", parsed);

    if (!parsed.success) {
        console.error("⚠️ Validation error:", parsed.error.issues);
        return NextResponse.json(
            { error: parsed.error.issues[0]?.message ?? "Validation failed" },
            { status: 400 }
        );
    }

    const data = { ...parsed.data };

    // Strip empty-string social links so the DB stores clean values
    if (data.socialLinks) {
        const cleaned = Object.fromEntries(
            Object.entries(data.socialLinks).filter(([, v]) => v !== "")
        );
        data.socialLinks = Object.keys(cleaned).length > 0 ? cleaned : undefined;
    }

    const updated = await prisma.user.update({
        where: { id: session.user.id },
        data,
        select: {
            id: true, name: true, username: true, bio: true,
            university: true, skills: true, profileImage: true, coverImage: true,
            website: true, socialLinks: true, role: true, isVerified: true,
            averageRating: true,
        },
    });

    // Bust cache for dashboard and the user's public profile page
    revalidatePath("/dashboard");
    if (updated.username) revalidatePath(`/profile/${updated.username}`);

    return NextResponse.json(updated);
}

