import { cn } from "@/lib/utils";
import { DecayBadge } from "@/components/ui/Badge";
import { diffInDays, now, formatDate } from "@/lib/date";
import type { DecayLevel, Event } from "@/types";

function getDecayLevel(lastEventAt: string | null): DecayLevel {
	if (!lastEventAt) return "lost";
	const days = diffInDays(now(), lastEventAt);
	if (days <= 7) return "fresh";
	if (days <= 30) return "recent";
	if (days <= 90) return "fading";
	if (days <= 180) return "cold";
	return "lost";
}

function getDecayMessage(level: DecayLevel, days: number): string {
	if (level === "lost") return "Never interacted";
	if (days === 0) return "Interacted today";
	if (days === 1) return "Interacted yesterday";
	return `Last interaction ${days} day${days > 1 ? "s" : ""} ago`;
}

const barColorMap: Record<DecayLevel, string> = {
	fresh: "#4ade80",
	recent: "#e8a440",
	fading: "#fb923c",
	cold: "#f87171",
	lost: "#2a2318",
};

const barWidthMap: Record<DecayLevel, string> = {
	fresh: "100%",
	recent: "75%",
	fading: "50%",
	cold: "25%",
	lost: "0%",
};

type DecayIndicatorProps = { events: Event[]; className?: string };

export function DecayIndicator({ events, className }: DecayIndicatorProps) {
	const lastEvent = events.at(-1) ?? null;
	const lastEventAt = lastEvent?.occurredAt ?? null;
	const level = getDecayLevel(lastEventAt);
	const days = lastEventAt ? diffInDays(now(), lastEventAt) : -1;

	return (
		<div className={cn("flex flex-col gap-2", className)}>
			<div className="flex items-center justify-between">
				<span className="text-xs" style={{ color: "#7d6b56" }}>
					{getDecayMessage(level, days)}
				</span>
				<DecayBadge level={level} size="sm" />
			</div>
			<div
				className="h-1 w-full rounded-full overflow-hidden"
				style={{ background: "#2a2318" }}
			>
				<div
					className="h-full rounded-full transition-all duration-700"
					style={{
						width: barWidthMap[level],
						background: barColorMap[level],
					}}
				/>
			</div>
			{lastEventAt && (
				<span
					className="text-xs"
					style={{ color: "#4f4035", fontFamily: "var(--font-mono)" }}
				>
					{formatDate(lastEventAt)}
				</span>
			)}
		</div>
	);
}
