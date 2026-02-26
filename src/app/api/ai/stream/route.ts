import { NextRequest, NextResponse } from "next/server";
import { streamAIResponse } from "@/lib/ai";

/**
 * POST /api/ai/stream
 * Stream AI responses for real-time UX
 */
export async function POST(request: NextRequest) {
    const { prompt } = await request.json();

    if (!prompt || typeof prompt !== "string") {
        return NextResponse.json(
            { error: "Prompt required" },
            { status: 400 }
        );
    }

    // Create a readable stream for the response
    const encoder = new TextEncoder();
    let fullText = "";

    const customReadable = new ReadableStream({
        async start(controller) {
            try {
                await streamAIResponse(
                    prompt,
                    (chunk) => {
                        controller.enqueue(
                            encoder.encode(`data: ${JSON.stringify({ chunk })}\n\n`)
                        );
                    },
                    (complete) => {
                        fullText = complete;
                        controller.enqueue(
                            encoder.encode(
                                `data: ${JSON.stringify({ complete: true, text: fullText })}\n\n`
                            )
                        );
                        controller.close();
                    }
                );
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

