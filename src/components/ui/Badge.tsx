import { cn } from "@/lib/utils";
import type { DecayLevel } from "@/types";

type BadgeVariant =
	| "default"
	| "success"
	| "warning"
	| "danger"
	| "info"
	| "outline";
type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
	variant?: BadgeVariant;
	size?: "sm" | "md";
};

const variantStyles: Record<BadgeVariant, string> = {
	default: "bg-[#231f1a] text-[#7d6b56] ring-1 ring-inset ring-[#2a2318]",
	success:
		"bg-[rgba(74,222,128,0.08)] text-[#4ade80] ring-1 ring-inset ring-[rgba(74,222,128,0.15)]",
	warning:
		"bg-[rgba(251,146,60,0.08)] text-[#fb923c] ring-1 ring-inset ring-[rgba(251,146,60,0.15)]",
	danger: "bg-[rgba(248,113,113,0.08)] text-[#f87171] ring-1 ring-inset ring-[rgba(248,113,113,0.15)]",
	info: "bg-[rgba(232,164,64,0.08)] text-[#e8a440] ring-1 ring-inset ring-[rgba(232,164,64,0.18)]",
	outline: "bg-transparent border border-[#2a2318] text-[#7d6b56]",
};

export function Badge({
	variant = "default",
	size = "sm",
	className,
	children,
	...props
}: BadgeProps) {
	return (
		<span
			className={cn(
				"inline-flex items-center font-medium rounded-full whitespace-nowrap",
				"font-mono tracking-tight",
				variantStyles[variant],
				size === "sm"
					? "text-[10px] px-2 py-0.5"
					: "text-xs px-2.5 py-0.5",
				className,
			)}
			{...props}
		>
			{children}
		</span>
	);
}

const decayConfig: Record<
	DecayLevel,
	{ variant: BadgeVariant; label: string }
> = {
	fresh: { variant: "success", label: "Fresh" },
	recent: { variant: "info", label: "Active" },
	fading: { variant: "warning", label: "Fading" },
	cold: { variant: "danger", label: "Cold" },
	lost: { variant: "default", label: "Lost" },
};

export function DecayBadge({
	level,
	className,
	...props
}: Omit<BadgeProps, "variant"> & { level: DecayLevel }) {
	const { variant, label } = decayConfig[level];
	return (
		<Badge variant={variant} className={className} {...props}>
			{label}
		</Badge>
	);
}
