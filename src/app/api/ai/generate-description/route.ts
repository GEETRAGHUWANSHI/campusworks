import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateGigDescription } from "@/lib/ai";

/**
 * POST /api/ai/generate-description
 * Generate a gig description from keywords
 */
export async function POST(request: NextRequest) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { keywords } = body;

    if (!keywords || !Array.isArray(keywords) || keywords.length === 0) {
        return NextResponse.json(
            { error: "Keywords array required" },
            { status: 400 }
        );
    }

    try {
        const description = await generateGigDescription(keywords);
        return NextResponse.json({ description });
    } catch (error: any) {
        console.error("Error generating description:", error);
        return NextResponse.json(
            { error: error.message || "Failed to generate description" },
            { status: 500 }
        );
    }
}

