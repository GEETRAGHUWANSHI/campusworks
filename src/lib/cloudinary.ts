import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
    api_key: process.env.CLOUDINARY_API_KEY!,
    api_secret: process.env.CLOUDINARY_API_SECRET!,
});

export interface UploadResult {
    url: string;
    publicId: string;
    width: number;
    height: number;
}

/**
 * Upload a base64 or URL image to Cloudinary.
 * Returns the secure HTTPS URL.
 */
export async function uploadImage(
    fileData: string,
    folder = "campusworks/general"
): Promise<UploadResult> {
    console.log("🔄 Uploading to Cloudinary SDK, folder:", folder);
    
    try {
        const result = await cloudinary.uploader.upload(fileData, {
            folder,
            resource_type: "auto",
            transformation: [
                { quality: "auto:good" },
                { fetch_format: "auto" },
            ],
        });

        console.log("✅ Cloudinary response received:", { 
            secure_url: result.secure_url, 
            public_id: result.public_id, 
            width: result.width, 
            height: result.height 
        });

        if (!result.secure_url) {
            throw new Error("Cloudinary upload succeeded but no secure_url in response");
        }

        return {
            url: result.secure_url,
            publicId: result.public_id,
            width: result.width,
            height: result.height,
        };
    } catch (error) {
        console.error("❌ Cloudinary upload error:", error);
        throw error;
    }
}

/**
 * Delete an image from Cloudinary by public_id.
 */
export async function deleteImage(publicId: string): Promise<void> {
    await cloudinary.uploader.destroy(publicId);
}

/**
 * Generate an optimised thumbnail URL from a Cloudinary public_id.
 */
export function getThumbnailUrl(publicId: string, width = 400, height = 300): string {
    return cloudinary.url(publicId, {
        width,
        height,
        crop: "fill",
        quality: "auto",
        fetch_format: "auto",
        secure: true,
    });
}
