import { cn } from "@/lib/utils";

type CardProps = React.HTMLAttributes<HTMLDivElement> & {
	padding?: "none" | "sm" | "md" | "lg";
	hover?: boolean;
};

export function Card({
	padding = "md",
	hover = false,
	className,
	children,
	...props
}: CardProps) {
	return (
		<div
			className={cn(
				"rounded-xl border",
				"bg-[#161310] border-[#2a2318]",
				hover &&
					"transition-all duration-150 hover:border-[#3d3328] hover:bg-[#1d1a16] cursor-pointer",
				padding === "none" && "p-0",
				padding === "sm" && "p-3",
				padding === "md" && "p-5",
				padding === "lg" && "p-6",
				className,
			)}
			{...props}
		>
			{children}
		</div>
	);
}

export function CardHeader({
	className,
	children,
	...props
}: React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			className={cn("flex items-center justify-between mb-3", className)}
			{...props}
		>
			{children}
		</div>
	);
}

export function CardBody({
	className,
	children,
	...props
}: React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div className={cn("text-[#b09a82]", className)} {...props}>
			{children}
		</div>
	);
}

export function CardFooter({
	className,
	children,
	...props
}: React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			className={cn(
				"flex items-center justify-end mt-4 pt-4 border-t border-[#2a2318] gap-2",
				className,
			)}
			{...props}
		>
			{children}
		</div>
	);
}
