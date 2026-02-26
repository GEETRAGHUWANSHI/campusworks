/** @type {import('next').NextConfig} */
const nextConfig = {
    eslint: {
        // ESLint is run separately; don't block production builds on lint warnings
        ignoreDuringBuilds: true,
    },
    images: {
        remotePatterns: [
            { protocol: "https", hostname: "res.cloudinary.com" },
            { protocol: "https", hostname: "lh3.googleusercontent.com" },
            { protocol: "https", hostname: "avatars.githubusercontent.com" },
        ],
    },
    // Silence noisy packages in server builds
    serverExternalPackages: ["bcryptjs"],

    // Security headers for production
    async headers() {
        return [
            {
                source: "/(.*)",
                headers: [
                    { key: "X-Content-Type-Options", value: "nosniff" },
                    { key: "X-Frame-Options", value: "DENY" },
                    { key: "X-XSS-Protection", value: "1; mode=block" },
                    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
                    {
                        key: "Permissions-Policy",
                        value: "camera=(), microphone=(), geolocation=()",
                    },
                ],
            },
        ];
    },

    // Redirect trailing slashes
    trailingSlash: false,

    // Power by header removal
    poweredByHeader: false,
};

export default nextConfig;
