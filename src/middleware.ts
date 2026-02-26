import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
    function middleware(req) {
        const { pathname } = req.nextUrl;
        const token = req.nextauth.token;

        // If authenticated user tries to access auth pages, redirect to dashboard
        if (token && (pathname.startsWith("/auth/login") || pathname.startsWith("/auth/signup"))) {
            return NextResponse.redirect(new URL("/dashboard", req.url));
        }

        return NextResponse.next();
    },
    {
        callbacks: {
            // Return true to allow access, false to trigger redirect to signIn page
            authorized({ token, req }) {
                const { pathname } = req.nextUrl;

                // Protected routes — require authentication
                const protectedPrefixes = [
                    "/dashboard",
                    "/workspace",
                    "/create-gig",
                    "/profile/edit",
                    "/orders",
                    "/settings",
                ];

                const isProtected = protectedPrefixes.some((prefix) =>
                    pathname.startsWith(prefix)
                );

                // Allow access to public routes always
                if (!isProtected) return true;

                // Require token for protected routes
                return !!token;
            },
        },
    }
);

export const config = {
    matcher: [
        /*
         * Match all routes except:
         * - _next/static (static files)
         * - _next/image (image optimization)
         * - favicon.ico
         * - Public API routes
         */
        "/((?!_next/static|_next/image|favicon.ico|api/auth).*)",
    ],
};
