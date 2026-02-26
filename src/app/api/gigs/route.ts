import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const gigSchema = z.object({
    title: z.string().min(10, "Title must be at least 10 characters").max(100),
    description: z.string().min(30, "Description must be at least 30 characters").max(3000),
    price: z.number().min(50, "Minimum price is ₹50").max(500000),
    deliveryDays: z.number().int().min(1).max(90),
    category: z.string().min(1, "Category is required"),
    tags: z.array(z.string()).max(10),
    images: z.array(z.string().url()).max(5),
});

// GET /api/gigs — public list with filters
export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const q = searchParams.get("q");
    const sort = searchParams.get("sort") ?? "createdAt";
    const page = parseInt(searchParams.get("page") ?? "1");
    const limit = parseInt(searchParams.get("limit") ?? "12");

    const where: any = { isActive: true };
    if (category) where.category = category;
    if (minPrice || maxPrice) {
        where.price = {};
        if (minPrice) where.price.gte = parseFloat(minPrice);
        if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }
    if (q) {
        where.OR = [
            { title: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
            { tags: { has: q.toLowerCase() } },
        ];
    }

    const orderBy: any =
        sort === "price_asc" ? { price: "asc" }
            : sort === "price_desc" ? { price: "desc" }
                : sort === "rating" ? { user: { averageRating: "desc" } }
                    : { createdAt: "desc" };

    const [gigs, total] = await Promise.all([
        prisma.gig.findMany({
            where,
            orderBy,
            skip: (page - 1) * limit,
            take: limit,
            include: {
                user: {
                    select: {
                        id: true, name: true, username: true,
                        profileImage: true, image: true,
                        averageRating: true, isVerified: true, university: true,
                    },
                },
                _count: { select: { orders: true } },
            },
        }),
        prisma.gig.count({ where }),
    ]);

    return NextResponse.json({ gigs, total, pages: Math.ceil(total / limit), page });
}

// POST /api/gigs — create gig (freelancer only)
export async function POST(request: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const parsed = gigSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation failed" }, { status: 400 });
    }

    const gig = await prisma.gig.create({
        data: { ...parsed.data, userId: session.user.id },
        include: { user: { select: { name: true, username: true } } },
    });

    return NextResponse.json(gig, { status: 201 });
}

