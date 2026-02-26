import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

const signupSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    university: z.string().optional(),
    role: z.enum(["FREELANCER", "CLIENT", "BOTH"]).optional(),
});

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const parsed = signupSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.issues[0]?.message ?? "Validation failed" },
                { status: 400 }
            );
        }

        const { name, email, password, university, role } = parsed.data;
        const lowerEmail = email.toLowerCase();

        // Check if email already exists
        const existing = await prisma.user.findUnique({
            where: { email: lowerEmail },
        });

        if (existing) {
            return NextResponse.json(
                { error: "An account with this email already exists" },
                { status: 409 }
            );
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 12);

        // Generate unique username from email prefix
        const base = lowerEmail
            .split("@")[0]
            .replace(/[^a-z0-9]/gi, "")
            .toLowerCase();
        let username = base;
        let count = 0;
        while (await prisma.user.findUnique({ where: { username } })) {
            count++;
            username = `${base}${count}`;
        }

        // Create user
        const user = await prisma.user.create({
            data: {
                name,
                email: lowerEmail,
                passwordHash,
                username,
                university: university ?? null,
                role: role ?? "CLIENT",
            },
            select: {
                id: true,
                name: true,
                email: true,
                username: true,
                role: true,
            },
        });

        return NextResponse.json(
            { message: "Account created successfully", user },
            { status: 201 }
        );
    } catch (error) {
        console.error("[SIGNUP_ERROR]", error);
        return NextResponse.json(
            { error: "Something went wrong. Please try again." },
            { status: 500 }
        );
    }
}

