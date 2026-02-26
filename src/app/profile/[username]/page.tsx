import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import PublicProfileClient from "./ProfileClient";

interface Props {
    params: { username: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const user = await prisma.user.findUnique({
        where: { username: params.username },
        select: { name: true, bio: true, profileImage: true },
    });
    if (!user) return { title: "Profile not found – CampusWorks" };
    return {
        title: `${user.name ?? params.username} – CampusWorks`,
        description: user.bio ?? `View ${user.name}'s portfolio and hire them on CampusWorks.`,
        openGraph: {
            images: user.profileImage ? [user.profileImage] : [],
        },
    };
}

export default async function ProfilePage({ params }: Props) {
    const user = await prisma.user.findUnique({
        where: { username: params.username },
        select: {
            id: true, name: true, username: true, bio: true, university: true,
            skills: true, profileImage: true, coverImage: true, image: true,
            role: true, averageRating: true, isVerified: true, website: true,
            socialLinks: true, createdAt: true,
            portfolioItems: { orderBy: [{ featured: "desc" }, { createdAt: "desc" }] },
            workHistory: { orderBy: { startDate: "desc" } },
            reviewsReceived: {
                include: {
                    reviewer: { select: { id: true, name: true, username: true, profileImage: true, image: true } },
                },
                orderBy: { createdAt: "desc" },
                take: 10,
            },
            _count: { select: { gigs: true, ordersAsFreelancer: true } },
        },
    });

    if (!user) notFound();

    return <PublicProfileClient user={user as any} />;
}
