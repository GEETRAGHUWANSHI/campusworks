import NextAuth, { type NextAuthOptions, type DefaultSession } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

// ─── Extend types ────────────────────────────────────────────────────────────
declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            username: string | null;
            profileImage: string | null;
            role: string;
            university: string | null;
            isVerified: boolean;
        } & DefaultSession["user"];
    }
    interface User {
        username?: string | null;
        profileImage?: string | null;
        role?: string;
        university?: string | null;
        isVerified?: boolean;
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id: string;
        username: string | null;
        profileImage: string | null;
        role: string;
        university: string | null;
        isVerified: boolean;
    }
}

// ─── Auth Options (exported for use in getServerSession) ─────────────────────
export const authOptions: NextAuthOptions = {
    adapter: PrismaAdapter(prisma),
    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60, // 30 days
    },
    pages: {
        signIn: "/auth/login",
        newUser: "/auth/signup",
        error: "/auth/login",
    },
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            profile(profile) {
                return {
                    id: profile.sub,
                    name: profile.name,
                    email: profile.email,
                    image: profile.picture,
                    role: "CLIENT",
                    isVerified: false,
                };
            },
        }),

        CredentialsProvider({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error("Email and password are required");
                }

                const user = await prisma.user.findUnique({
                    where: { email: credentials.email.toLowerCase() },
                });

                if (!user) throw new Error("No account found with this email");
                if (!user.passwordHash) throw new Error("Please sign in with Google for this account");

                const isValid = await bcrypt.compare(credentials.password, user.passwordHash);
                if (!isValid) throw new Error("Invalid password");

                return {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    image: user.image,
                    profileImage: user.profileImage,
                    username: user.username,
                    role: user.role,
                    university: user.university,
                    isVerified: user.isVerified,
                };
            },
        }),
    ],

    callbacks: {
        async jwt({ token, user, trigger, session }) {
            if (user) {
                token.id = user.id;
                token.username = user.username ?? null;
                token.profileImage = user.profileImage ?? null;
                token.role = user.role ?? "CLIENT";
                token.university = user.university ?? null;
                token.isVerified = user.isVerified ?? false;
            }

            if (trigger === "update" && session?.user) {
                const fresh = await prisma.user.findUnique({
                    where: { id: token.id },
                    select: { username: true, profileImage: true, role: true, university: true, isVerified: true, name: true },
                });
                if (fresh) {
                    token.username = fresh.username;
                    token.profileImage = fresh.profileImage;
                    token.role = fresh.role;
                    token.university = fresh.university;
                    token.isVerified = fresh.isVerified;
                    token.name = fresh.name;
                }
            }

            return token;
        },

        async session({ session, token }) {
            if (token && session.user) {
                session.user.id = token.id;
                session.user.username = token.username;
                session.user.profileImage = token.profileImage;
                session.user.role = token.role;
                session.user.university = token.university;
                session.user.isVerified = token.isVerified;
            }
            return session;
        },
    },

    events: {
        async createUser({ user }) {
            if (!user.email) return;
            const base = user.email.split("@")[0].replace(/[^a-z0-9]/gi, "").toLowerCase();
            let username = base;
            let count = 0;
            while (await prisma.user.findUnique({ where: { username } })) {
                count++;
                username = `${base}${count}`;
            }
            await prisma.user.update({ where: { id: user.id }, data: { username } });
        },
    },

    debug: process.env.NODE_ENV === "development",
    secret: process.env.NEXTAUTH_SECRET,
};
