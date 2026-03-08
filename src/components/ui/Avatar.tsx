import { cn } from "@/lib/utils";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
type AvatarProps = {
	src?: string | null;
	name: string;
	size?: AvatarSize;
	className?: string;
};

function getInitials(name: string): string {
	return name
		.split(" ")
		.filter(Boolean)
		.slice(0, 2)
		.map((w) => w[0].toUpperCase())
		.join("");
}

// Warm, earthy avatar palette — no cold blues
const COLORS = [
	{ bg: "#3d2a0a", text: "#e8a440" }, // amber
	{ bg: "#2a1a0e", text: "#c47c35" }, // burnt sienna
	{ bg: "#1a2a1a", text: "#6ab04c" }, // muted sage
	{ bg: "#2a1a2a", text: "#b07cc4" }, // dusty plum
	{ bg: "#0e2020", text: "#4ab8b8" }, // teal slate
	{ bg: "#2a200e", text: "#d4a24a" }, // warm gold
	{ bg: "#1a0e0e", text: "#c46a6a" }, // terracotta
	{ bg: "#1a1a2a", text: "#7a8ab8" }, // slate blue
];

function getColor(name: string) {
	const hash = name.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
	return COLORS[hash % COLORS.length];
}

const sizeMap: Record<AvatarSize, string> = {
	xs: "h-6  w-6  text-[9px]",
	sm: "h-8  w-8  text-[10px]",
	md: "h-10 w-10 text-xs",
	lg: "h-14 w-14 text-sm",
	xl: "h-16 w-16 text-base",
};

export function Avatar({ src, name, size = "md", className }: AvatarProps) {
	if (src) {
		return (
			<img
				src={src}
				alt={name}
				className={cn(
					"rounded-full object-cover shrink-0 ring-1 ring-[#2a2318]",
					sizeMap[size],
					className,
				)}
			/>
		);
	}
	const { bg, text } = getColor(name);
	return (
		<span
			className={cn(
				"inline-flex items-center justify-center rounded-full font-bold shrink-0 tracking-wide",
				sizeMap[size],
				className,
			)}
			style={{ background: bg, color: text }}
			aria-label={name}
		>
			{getInitials(name)}
		</span>
	);
}
