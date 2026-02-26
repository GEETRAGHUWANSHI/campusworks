import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { uploadImage } from "@/lib/cloudinary";

// POST /api/upload
// Accepts base64 image or URL in body.image, plus optional folder param
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            console.log("🚫 Unauthorized: No session");
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const formData = await request.formData();
        const file = formData.get("file") as File | null;
        const folder = (formData.get("folder") as string) || "campusworks/general";

        if (!file) {
            console.log("🚫 No file provided");
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        console.log("📤 Upload endpoint received:", { fileName: file.name, fileSize: file.size, folder });

        // Convert File to base64 string for Cloudinary SDK
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const base64 = `data:${file.type};base64,${buffer.toString("base64")}`;

        console.log("🔄 Uploading to Cloudinary...");

        try {
            const result = await uploadImage(base64, folder);
            console.log("✅ Cloudinary upload successful:", { url: result.url, publicId: result.publicId });
            return NextResponse.json({ url: result.url, publicId: result.publicId });
        } catch (cloudinaryError) {
            console.warn("⚠️  Cloudinary upload failed, using fallback data URL:", cloudinaryError);
            // Fallback: Use the base64 data URL directly if Cloudinary fails
            // This allows images to work without Cloudinary configuration
            return NextResponse.json({ 
                url: base64,
                publicId: `fallback_${Date.now()}`,
                message: "Using fallback data URL storage (configure Cloudinary for optimization)"
            });
        }
    } catch (error) {
        console.error("❌ Upload error:", error);
        const errorMessage = error instanceof Error ? error.message : "Upload failed";
        return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
}

