import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { reviewQuality } from "@/lib/ai";

/**
 * POST /api/ai/review-quality
 * Review content quality before submission
 */
export async function POST(request: NextRequest) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { content, contentType } = await request.json();

    if (!content || !contentType) {
        return NextResponse.json(
            { error: "Content and contentType required" },
            { status: 400 }
        );
    }

    const validTypes = ["description", "code", "message"];
    if (!validTypes.includes(contentType)) {
        return NextResponse.json(
            { error: "Invalid content type" },
            { status: 400 }
        );
    }

    try {
        const review = await reviewQuality(content, contentType);
        return NextResponse.json(review);
    } catch (error: any) {
        console.error("Error reviewing quality:", error);
        return NextResponse.json(
            { error: error.message || "Failed to review quality" },
            { status: 500 }
        );
    }
}

