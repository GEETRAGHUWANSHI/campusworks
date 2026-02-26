export const GIG_CATEGORIES = [
    { slug: "web-development", label: "Web Development", emoji: "💻" },
    { slug: "mobile-apps", label: "Mobile Apps", emoji: "📱" },
    { slug: "ui-ux-design", label: "UI/UX Design", emoji: "🎨" },
    { slug: "graphic-design", label: "Graphic Design", emoji: "🖌️" },
    { slug: "content-writing", label: "Content Writing", emoji: "✍️" },
    { slug: "video-editing", label: "Video Editing", emoji: "🎬" },
    { slug: "data-science", label: "Data & Analytics", emoji: "📊" },
    { slug: "ai-ml", label: "AI / ML", emoji: "🤖" },
    { slug: "marketing", label: "Digital Marketing", emoji: "📣" },
    { slug: "tutoring", label: "Tutoring", emoji: "📚" },
    { slug: "music-audio", label: "Music & Audio", emoji: "🎵" },
    { slug: "other", label: "Other", emoji: "✨" },
] as const;

export type GigCategory = typeof GIG_CATEGORIES[number]["slug"];

export const SORT_OPTIONS = [
    { value: "createdAt", label: "Newest First" },
    { value: "price_asc", label: "Price: Low to High" },
    { value: "price_desc", label: "Price: High to Low" },
    { value: "rating", label: "Top Rated" },
] as const;

export const PRICE_RANGES = [
    { label: "All Prices", min: undefined, max: undefined },
    { label: "Under ₹500", min: undefined, max: 500 },
    { label: "₹500 – ₹2k", min: 500, max: 2000 },
    { label: "₹2k – ₹10k", min: 2000, max: 10000 },
    { label: "Above ₹10k", min: 10000, max: undefined },
] as const;
