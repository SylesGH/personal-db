import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { ReactNode } from "react";

type PageHeaderProps = {
	title: string;
	onBack?: () => void;
	actions?: ReactNode;
	subtitle?: string;
};

export function PageHeader({
	title,
	onBack,
	actions,
	subtitle,
}: PageHeaderProps) {
	return (
		<div
			className="sticky top-0 z-30 border-b"
			style={{
				background: "rgba(14,12,10,0.92)",
				borderColor: "#2a2318",
				backdropFilter: "blur(12px)",
				WebkitBackdropFilter: "blur(12px)",
			}}
		>
			<div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
				{onBack && (
					<Button
						variant="ghost"
						size="sm"
						onClick={onBack}
						className="shrink-0 -ml-1"
					>
						<ArrowLeft className="h-4 w-4" />
						<span className="hidden sm:inline">Back</span>
					</Button>
				)}
				<div className="flex-1 min-w-0">
					{title && (
						<p
							className="text-sm font-semibold truncate"
							style={{
								color: "#f5ede0",
								fontFamily: "var(--font-sans)",
							}}
						>
							{title}
						</p>
					)}
					{subtitle && (
						<p
							className="text-xs truncate"
							style={{
								color: "#7d6b56",
								fontFamily: "var(--font-mono)",
							}}
						>
							{subtitle}
						</p>
					)}
				</div>
				{actions && (
					<div className="flex items-center gap-2 shrink-0">
						{actions}
					</div>
				)}
			</div>
		</div>
	);
}
