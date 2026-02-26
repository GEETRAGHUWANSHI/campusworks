// Shared TypeScript types for the profile system

export interface SocialLinks {
    github?: string;
    linkedin?: string;
    twitter?: string;
    instagram?: string;
    website?: string;
}

export type OrderStatus = "PENDING" | "ACTIVE" | "DELIVERED" | "COMPLETED" | "CANCELLED";

export interface UserProfile {
    id: string;
    name: string | null;
    username: string | null;
    bio: string | null;
    university: string | null;
    skills: string[];
    profileImage: string | null;
    coverImage: string | null;
    image: string | null;
    role: string;
    averageRating: number;
    isVerified: boolean;
    website: string | null;
    socialLinks: SocialLinks | null;
    createdAt: string;
    portfolioItems: PortfolioItem[];
    workHistory: WorkHistory[];
    reviewsReceived: ReviewWithReviewer[];
    _count?: { gigs: number; ordersAsFreelancer: number };
}

export interface PortfolioItem {
    id: string;
    title: string;
    description: string;
    images: string[];
    tools: string[];
    liveUrl: string | null;
    sourceUrl: string | null;
    featured: boolean;
    completedAt: string | null;
    createdAt: string;
}

export interface WorkHistory {
    id: string;
    company: string;
    role: string;
    description: string | null;
    startDate: string;
    endDate: string | null;
    isCurrent: boolean;
}

export interface ReviewWithReviewer {
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
    reviewer: {
        id: string;
        name: string | null;
        username: string | null;
        profileImage: string | null;
        image: string | null;
    };
}

// ────────────────────────────────────────────────────────────────────
// Order Types
// ────────────────────────────────────────────────────────────────────

export interface OrderWithDetails {
    id: string;
    status: OrderStatus;
    amount: number;
    requirements: string | null;
    deliveryDate: string;
    completedAt: string | null;
    createdAt: string;
    updatedAt: string;
    gig: {
        id: string;
        title: string;
        description: string;
        images: string[];
        category: string;
        deliveryDays: number;
        price: number;
    };
    client: {
        id: string;
        name: string | null;
        username: string | null;
        profileImage: string | null;
        image: string | null;
        email: string | null;
    };
    freelancer: {
        id: string;
        name: string | null;
        username: string | null;
        profileImage: string | null;
        image: string | null;
        email: string | null;
        averageRating: number;
    };
    review: OrderReview | null;
}

export interface OrderReview {
    id: string;
    orderId: string;
    rating: number;
    comment: string;
    createdAt: string;
    reviewer: {
        id: string;
        name: string | null;
        username: string | null;
    };
    reviewee: {
        id: string;
        name: string | null;
        username: string | null;
    };
}

export interface PaymentOrder {
    orderId: string;
    amount: number;
    currency: string;
    keyId: string;
    gig: {
        title: string;
        price: number;
        freelancerName: string;
    };
}

export interface PaymentVerification {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    gigId: string;
    requirements?: string;
}

export interface OrderStatistics {
    totalOrders: number;
    activeOrders: number;
    completedOrders: number;
    totalEarnings: number;
    averageOrderValue: number;
    completionRate: number;
}

