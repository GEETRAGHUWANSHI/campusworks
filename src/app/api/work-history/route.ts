import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const workHistorySchema = z.object({
    company: z.string().min(1).max(200),
    role: z.string().min(1).max(200),
    description: z.string().max(1000).optional(),
    startDate: z.string().datetime(),
    endDate: z.string().datetime().optional().nullable(),
    isCurrent: z.boolean().optional(),
});

export async function GET() {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const items = await prisma.workHistory.findMany({
        where: { userId: session.user.id },
        orderBy: { startDate: "desc" },
    });
    return NextResponse.json(items);
}

export async function POST(request: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const parsed = workHistorySchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation failed" }, { status: 400 });

    const item = await prisma.workHistory.create({
        data: { ...parsed.data, userId: session.user.id },
    });
    return NextResponse.json(item, { status: 201 });
}

export async function DELETE(request: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

    const item = await prisma.workHistory.findFirst({ where: { id, userId: session.user.id } });
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await prisma.workHistory.delete({ where: { id } });
    return NextResponse.json({ success: true });
}

