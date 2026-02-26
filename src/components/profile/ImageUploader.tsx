"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, Loader2, Image as ImageIcon } from "lucide-react";
import Image from "next/image";

interface ImageUploaderProps {
    value: string[];
    onChange: (urls: string[]) => void;
    folder?: string;
    maxFiles?: number;
    label?: string;
}

export function ImageUploader({
    value = [],
    onChange,
    folder = "campusworks/portfolio",
    maxFiles = 5,
    label = "Upload Images",
}: ImageUploaderProps) {
    const [uploading, setUploading] = useState(false);

    const onDrop = useCallback(
        async (acceptedFiles: File[]) => {
            setUploading(true);
            const newUrls: string[] = [];

            for (const file of acceptedFiles.slice(0, maxFiles - value.length)) {
                const formData = new FormData();
                formData.append("file", file);
                formData.append("folder", folder);

                console.log("📤 Uploading file:", file.name, "to folder:", folder);

                const res = await fetch("/api/upload", { method: "POST", body: formData });
                
                console.log("📥 Upload response status:", res.status, "OK:", res.ok);

                if (res.ok) {
                    const data = await res.json();
                    console.log("✅ Upload successful, response:", data);
                    if (data.url) {
                        console.log("🎯 URL is valid:", data.url);
                        newUrls.push(data.url);
                    } else {
                        console.error("❌ No URL in response:", {url: data.url, keys: Object.keys(data)});
                    }
                } else {
                    const error = await res.json();
                    console.error("❌ Upload failed with status", res.status, ":", error);
                }
            }

            console.log("📝 Updated value array:", [...value, ...newUrls]);
            onChange([...value, ...newUrls]);
            setUploading(false);
        },
        [value, onChange, folder, maxFiles]
    );

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { "image/*": [] },
        maxFiles: maxFiles - value.length,
        disabled: uploading || value.length >= maxFiles,
    });

    const removeImage = (url: string) => {
        onChange(value.filter((u) => u !== url));
    };

    return (
        <div className="space-y-3">
            {value.length < maxFiles && (
                <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${isDragActive
                            ? "border-primary-500 bg-primary-600/10"
                            : "border-primary-600/30 hover:border-primary-500/60 hover:bg-primary-600/5"
                        } ${uploading ? "opacity-50 pointer-events-none" : ""}`}
                >
                    <input {...getInputProps()} />
                    {uploading ? (
                        <div className="flex flex-col items-center gap-2">
                            <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
                            <p className="text-sm text-text-muted">Uploading...</p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-2">
                            <Upload className="w-8 h-8 text-text-muted" />
                            <p className="text-sm font-medium text-text-secondary">
                                {isDragActive ? "Drop files here" : label}
                            </p>
                            <p className="text-xs text-text-muted">
                                PNG, JPG, WebP up to 10MB — {value.length}/{maxFiles} uploaded
                            </p>
                        </div>
                    )}
                </div>
            )}

            {value.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {value.map((url, i) => (
                        <div key={url} className="relative group aspect-square rounded-xl overflow-hidden bg-background-secondary border border-white/10">
                            {url.startsWith("data:") ? (
                                // Use regular img tag for data URLs since Next.js Image doesn't support them
                                <img src={url} alt={`Upload ${i + 1}`} className="w-full h-full object-cover" />
                            ) : (
                                // Use Next.js Image for HTTP/HTTPS URLs
                                <Image src={url} alt={`Upload ${i + 1}`} fill className="object-cover" />
                            )}
                            <button
                                type="button"
                                onClick={() => removeImage(url)}
                                className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <X className="w-3.5 h-3.5 text-white" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
