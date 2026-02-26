import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { improveWriting, WritingAssistantMode } from "@/lib/ai";

/**
 * POST /api/ai/writing-assistant
 * Stream writing improvements
 */
export async function POST(request: NextRequest) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { text, mode } = await request.json() as {
        text: string;
        mode: WritingAssistantMode;
    };

    if (!text || !mode) {
        return NextResponse.json(
            { error: "Text and mode required" },
            { status: 400 }
        );
    }

    const validModes: WritingAssistantMode[] = ["improve", "summarize", "code", "grammar", "expand"];
    if (!validModes.includes(mode)) {
        return NextResponse.json(
            { error: "Invalid mode" },
            { status: 400 }
        );
    }

    const encoder = new TextEncoder();

    const customReadable = new ReadableStream({
        async start(controller) {
            try {
                await improveWriting(text, mode, (chunk) => {
                    controller.enqueue(
                        encoder.encode(`data: ${JSON.stringify({ chunk })}\n\n`)
                    );
                });

                controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify({ complete: true })}\n\n`)
                );
                controller.close();
            } catch (error: any) {
                controller.enqueue(
                    encoder.encode(
                        `data: ${JSON.stringify({ error: error.message })}\n\n`
                    )
                );
                controller.close();
            }
        },
    });

    return new NextResponse(customReadable, {
        headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
        },
    });
}

