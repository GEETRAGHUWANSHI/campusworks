import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
    title: z.string().min(1).max(200).optional(),
    description: z.string().min(1).max(2000).optional(),
    images: z.array(z.string().url()).max(10).optional(),
    tools: z.array(z.string()).max(20).optional(),
    liveUrl: z.string().url().optional().or(z.literal("")),
    sourceUrl: z.string().url().optional().or(z.literal("")),
    featured: z.boolean().optional(),
    completedAt: z.string().datetime().optional().nullable(),
});

async function getOwnerItem(id: string, userId: string) {
    return prisma.portfolioItem.findFirst({ where: { id, userId } });
}

// PATCH /api/portfolio/[id]
export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const item = await getOwnerItem(params.id, session.user.id);
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation failed" }, { status: 400 });

    const updated = await prisma.portfolioItem.update({
        where: { id: params.id },
        data: parsed.data,
    });

    return NextResponse.json(updated);
}

// DELETE /api/portfolio/[id]
export async function DELETE(
    _request: Request,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const item = await getOwnerItem(params.id, session.user.id);
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await prisma.portfolioItem.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
}
