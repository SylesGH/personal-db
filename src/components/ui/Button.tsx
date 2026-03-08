import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
	variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
	size?: "sm" | "md" | "lg" | "icon";
	isLoading?: boolean;
};

const variantStyles: Record<NonNullable<ButtonProps["variant"]>, string> = {
	primary:
		"bg-[#e8a440] text-[#0e0c0a] hover:bg-[#f0b455] active:bg-[#d4943a] font-semibold shadow-sm shadow-[rgba(232,164,64,0.25)]",
	secondary:
		"bg-[#1d1a16] text-[#f5ede0] hover:bg-[#231f1a] active:bg-[#161310] border border-[#2a2318] hover:border-[#3d3328]",
	ghost: "bg-transparent text-[#7d6b56] hover:text-[#f5ede0] hover:bg-[#1d1a16] active:bg-[#161310]",
	danger: "bg-[#f87171]/10 text-[#f87171] hover:bg-[#f87171]/20 active:bg-[#f87171]/5 border border-[#f87171]/20",
	outline:
		"bg-transparent border border-[#2a2318] text-[#b09a82] hover:bg-[#1d1a16] hover:border-[#3d3328] hover:text-[#f5ede0] active:bg-[#161310]",
};

const sizeStyles: Record<NonNullable<ButtonProps["size"]>, string> = {
	sm: "h-8 px-3 text-xs gap-1.5 rounded-lg",
	md: "h-9 px-4 text-sm gap-2 rounded-lg",
	lg: "h-11 px-5 text-sm gap-2 rounded-xl",
	icon: "h-9 w-9 rounded-lg",
};

export function Button({
	variant = "primary",
	size = "md",
	isLoading = false,
	className,
	children,
	disabled,
	...props
}: ButtonProps) {
	return (
		<button
			disabled={disabled || isLoading}
			className={cn(
				"inline-flex items-center justify-center font-medium",
				"transition-all duration-120 ease-out",
				"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a440] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e0c0a]",
				"disabled:opacity-40 disabled:pointer-events-none select-none",
				variantStyles[variant],
				sizeStyles[size],
				className,
			)}
			{...props}
		>
			{isLoading ? (
				<span className="flex items-center gap-2">
					<svg
						className="animate-spin h-3.5 w-3.5 shrink-0"
						viewBox="0 0 24 24"
						fill="none"
					>
						<circle
							className="opacity-25"
							cx="12"
							cy="12"
							r="10"
							stroke="currentColor"
							strokeWidth="4"
						/>
						<path
							className="opacity-75"
							fill="currentColor"
							d="M4 12a8 8 0 018-8v8z"
						/>
					</svg>
					{children}
				</span>
			) : (
				children
			)}
		</button>
	);
}
