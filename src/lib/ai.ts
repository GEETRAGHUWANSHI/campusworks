/**
 * AI Service Layer
 * Handles OpenAI and Google Gemini API calls.
 * OpenAI SDK v4 uses openai.chat.completions.create().
 */

import { OpenAI } from "openai";

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

// Gemini API client (fallback)
class GeminiClient {
    private apiKey: string;
    private modelId = "gemini-pro";

    constructor() {
        this.apiKey = process.env.GOOGLE_GEMINI_API_KEY || "";
    }

    async generateText(prompt: string): Promise<string> {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${this.modelId}:generateContent`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": this.apiKey,
                },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
                }),
            }
        );
        const data = await response.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    }

    async streamText(prompt: string, onChunk: (chunk: string) => void): Promise<void> {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${this.modelId}:streamGenerateContent`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": this.apiKey,
                },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
                }),
            }
        );

        if (!response.body) throw new Error("No response body");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        try {
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                const raw = decoder.decode(value);
                const lines = raw.split("\n");
                for (const line of lines) {
                    if (line.startsWith("data: ")) {
                        try {
                            const data = JSON.parse(line.slice(6));
                            const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
                            if (text) onChunk(text);
                        } catch {
                            // Skip invalid JSON lines
                        }
                    }
                }
            }
        } finally {
            reader.releaseLock();
        }
    }
}

export const gemini = new GeminiClient();

// ─────────────────────────────────────────────────────────────
// GIG DESCRIPTION GENERATOR
// ─────────────────────────────────────────────────────────────

export async function generateGigDescription(keywords: string[]): Promise<string> {
    const prompt = `You are an expert gig writer for a freelance marketplace. Generate a professional, engaging gig description based on these keywords: ${keywords.join(", ")}

The description should:
1. Be 200-300 words
2. Include a compelling headline
3. Describe what you offer
4. List key features (use bullet points)
5. Mention delivery method
6. Include a call to action

Format as markdown with clear sections.`;

    try {
        const completion = await openai.chat.completions.create({
            model: "gpt-4",
            max_tokens: 1024,
            messages: [{ role: "user", content: prompt }],
        });
        return completion.choices[0]?.message?.content ?? "";
    } catch (error) {
        console.error("Error generating gig description:", error);
        return gemini.generateText(prompt);
    }
}

// ─────────────────────────────────────────────────────────────
// FREELANCER MATCHING
// ─────────────────────────────────────────────────────────────

export interface FreelancerMatch {
    id: string;
    name: string;
    username: string;
    matchScore: number;
    reasoning: string;
    skills: string[];
}

export async function matchFreelancers(
    projectDescription: string,
    freelancers: Array<{
        id: string;
        name: string | null;
        username: string | null;
        skills: string[];
        bio: string | null;
        averageRating: number;
    }>
): Promise<FreelancerMatch[]> {
    const freelancerList = freelancers
        .map((f) => `- ${f.name} (@${f.username}): Skills: ${f.skills.join(", ")} | Rating: ${f.averageRating}/5`)
        .join("\n");

    const prompt = `You are a talent matching AI for freelance projects.

Project Description:
${projectDescription}

Available Freelancers:
${freelancerList}

Rank the top 3-5 most suitable freelancers. For each provide:
1. Match score (0-100)
2. Reasoning (2-3 sentences)
3. Key matching skills

Format as JSON array: [{id, name, username, matchScore, reasoning, skills}]`;

    try {
        const completion = await openai.chat.completions.create({
            model: "gpt-4",
            max_tokens: 1024,
            messages: [{ role: "user", content: prompt }],
        });
        const content = completion.choices[0]?.message?.content ?? "[]";
        const jsonMatch = content.match(/\[[\s\S]*\]/);
        return jsonMatch ? JSON.parse(jsonMatch[0]) : [];
    } catch (error) {
        console.error("Error matching freelancers:", error);
        return [];
    }
}

// ─────────────────────────────────────────────────────────────
// WRITING ASSISTANT
// ─────────────────────────────────────────────────────────────

export type WritingAssistantMode = "improve" | "summarize" | "code" | "grammar" | "expand";

const writingPrompts: Record<WritingAssistantMode, (text: string) => string> = {
    improve: (text) => `Improve the following text for clarity, professionalism, and engagement:\n\n${text}\n\nProvide only the improved version without explanation.`,
    summarize: (text) => `Summarize the following text concisely in 2-3 sentences:\n\n${text}\n\nProvide only the summary.`,
    code: (text) => `Review and improve the following code snippet for best practices, performance, and readability:\n\n${text}\n\nProvide the improved code with inline comments explaining changes.`,
    grammar: (text) => `Fix grammar, spelling, and punctuation errors in the following text:\n\n${text}\n\nProvide only the corrected version.`,
    expand: (text) => `Expand the following text with more details and examples:\n\n${text}\n\nMake it 2-3x longer while maintaining quality.`,
};

export async function improveWriting(
    text: string,
    mode: WritingAssistantMode,
    onChunk: (chunk: string) => void
): Promise<void> {
    const prompt = writingPrompts[mode](text);

    try {
        const stream = await openai.chat.completions.create({
            model: "gpt-4",
            max_tokens: 2048,
            messages: [{ role: "user", content: prompt }],
            stream: true,
        });

        for await (const chunk of stream) {
            const delta = chunk.choices[0]?.delta?.content;
            if (delta) onChunk(delta);
        }
    } catch (error) {
        console.error("Error improving writing:", error);
        const result = await gemini.generateText(prompt);
        onChunk(result);
    }
}

// ─────────────────────────────────────────────────────────────
// QUALITY REVIEWER
// ─────────────────────────────────────────────────────────────

export interface QualityReviewResult {
    isApproved: boolean;
    score: number;
    issues: Array<{
        category: "missing" | "quality" | "grammar" | "best_practice";
        severity: "critical" | "warning" | "info";
        message: string;
    }>;
    suggestions: string[];
}

export async function reviewQuality(
    content: string,
    contentType: "description" | "code" | "message"
): Promise<QualityReviewResult> {
    const defaultResult: QualityReviewResult = {
        isApproved: false,
        score: 0,
        issues: [{ category: "quality", severity: "warning", message: "Unable to review content" }],
        suggestions: [],
    };

    const prompts: Record<string, string> = {
        description: `Review this gig description for quality. Check: missing sections, grammar, clarity. Respond as JSON: {isApproved, score, issues:[{category,severity,message}], suggestions}\n\n${content}`,
        code: `Review this code for quality, performance, security. Respond as JSON: {isApproved, score, issues:[{category,severity,message}], suggestions}\n\n${content}`,
        message: `Review this message for professionalism and clarity. Respond as JSON: {isApproved, score, issues:[{category,severity,message}], suggestions}\n\n${content}`,
    };

    try {
        const completion = await openai.chat.completions.create({
            model: "gpt-4",
            max_tokens: 1024,
            messages: [{ role: "user", content: prompts[contentType] }],
        });
        const raw = completion.choices[0]?.message?.content ?? "{}";
        const jsonMatch = raw.match(/\{[\s\S]*\}/);
        if (!jsonMatch) return defaultResult;
        const result = JSON.parse(jsonMatch[0]);
        return {
            isApproved: result.isApproved ?? false,
            score: result.score ?? 0,
            issues: result.issues ?? [],
            suggestions: result.suggestions ?? [],
        };
    } catch (error) {
        console.error("Error reviewing quality:", error);
        return defaultResult;
    }
}

// ─────────────────────────────────────────────────────────────
// STREAMING RESPONSE HANDLER
// ─────────────────────────────────────────────────────────────

export async function streamAIResponse(
    prompt: string,
    onChunk: (chunk: string) => void,
    onComplete: (fullText: string) => void
): Promise<void> {
    let fullText = "";

    try {
        const stream = await openai.chat.completions.create({
            model: "gpt-4",
            max_tokens: 2048,
            messages: [{ role: "user", content: prompt }],
            stream: true,
        });

        for await (const chunk of stream) {
            const delta = chunk.choices[0]?.delta?.content;
            if (delta) {
                fullText += delta;
                onChunk(delta);
            }
        }
        onComplete(fullText);
    } catch (error) {
        console.error("Error in streaming response:", error);
        await gemini.streamText(prompt, (chunk) => {
            fullText += chunk;
            onChunk(chunk);
        });
        onComplete(fullText);
    }
}
