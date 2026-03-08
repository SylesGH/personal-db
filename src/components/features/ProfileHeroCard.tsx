"use client";

import { useMemo } from "react";
import {
	Users,
	MessageSquare,
	Clock,
	TrendingUp,
	Calendar,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, DecayBadge } from "@/components/ui/Badge";
import { diffInDays, now, formatDate } from "@/lib/date";
import type { ProfileWithDetails, DecayLevel } from "@/types";

function getDecayLevel(days: number | null): DecayLevel {
	if (days === null) return "lost";
	if (days <= 7) return "fresh";
	if (days <= 30) return "recent";
	if (days <= 90) return "fading";
	if (days <= 180) return "cold";
	return "lost";
}

const decayBar: Record<
	DecayLevel,
	{ width: string; color: string; glow: string }
> = {
	fresh: { width: "100%", color: "#4ade80", glow: "rgba(74,222,128,0.3)" },
	recent: { width: "75%", color: "#e8a440", glow: "rgba(232,164,64,0.3)" },
	fading: { width: "50%", color: "#fb923c", glow: "rgba(251,146,60,0.3)" },
	cold: { width: "25%", color: "#f87171", glow: "rgba(248,113,113,0.3)" },
	lost: { width: "4px", color: "#2a2318", glow: "transparent" },
};

function getNextAction(level: DecayLevel, name: string): string {
	const first = name.split(" ")[0];
	switch (level) {
		case "fresh":
			return `You're well connected with ${first}.`;
		case "recent":
			return `Worth checking in with ${first} soon.`;
		case "fading":
			return `${first} is fading — reach out this week.`;
		case "cold":
			return `It's been a while. Time to reconnect with ${first}.`;
		case "lost":
			return `No interactions logged yet for ${first}.`;
	}
}

function getFrequency(events: ProfileWithDetails["events"]): string {
	if (events.length < 2) return "—";
	const sorted = [...events].sort(
		(a, b) =>
			new Date(a.occurredAt).getTime() - new Date(b.occurredAt).getTime(),
	);
	const first = new Date(sorted[0].occurredAt);
	const last = new Date(sorted[sorted.length - 1].occurredAt);
	const totalDays = Math.max(1, diffInDays(last, first));
	const perMonth = (events.length / totalDays) * 30;
	if (perMonth >= 8) return "Very often";
	if (perMonth >= 3) return "Often";
	if (perMonth >= 1) return "Monthly";
	if (perMonth >= 0.3) return "Rarely";
	return "Very rarely";
}

function Stat({
	icon: Icon,
	label,
	value,
}: {
	icon: React.ElementType;
	label: string;
	value: string;
}) {
	return (
		<div
			className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl"
			style={{ background: "#1d1a16", border: "1px solid #2a2318" }}
		>
			<Icon
				className="h-3.5 w-3.5 shrink-0"
				style={{ color: "#7d6b56" }}
			/>
			<div className="flex flex-col min-w-0">
				<span
					className="text-[9px] uppercase tracking-widest leading-none font-semibold"
					style={{ color: "#4f4035", fontFamily: "var(--font-mono)" }}
				>
					{label}
				</span>
				<span
					className="text-sm font-semibold leading-tight mt-0.5"
					style={{ color: "#f5ede0" }}
				>
					{value}
				</span>
			</div>
		</div>
	);
}

export function ProfileHeroCard({ profile }: { profile: ProfileWithDetails }) {
	const lastEvent = useMemo(
		() =>
			profile.events.length > 0
				? [...profile.events].sort(
						(a, b) =>
							new Date(b.occurredAt).getTime() -
							new Date(a.occurredAt).getTime(),
					)[0]
				: null,
		[profile.events],
	);

	const daysSince = lastEvent
		? diffInDays(now(), lastEvent.occurredAt)
		: null;
	const level = getDecayLevel(daysSince);
	const bar = decayBar[level];
	const totalRels =
		profile.relationshipsFrom.length + profile.relationshipsTo.length;
	const frequency = getFrequency(profile.events);
	const lastSeenLabel =
		daysSince === null
			? "Never"
			: daysSince === 0
				? "Today"
				: daysSince === 1
					? "Yesterday"
					: `${daysSince}d ago`;

	return (
		<div
			className="rounded-2xl overflow-hidden"
			style={{ background: "#161310", border: "1px solid #2a2318" }}
		>
			{/* Decay bar — full width top strip */}
			<div
				className="relative h-1 w-full"
				style={{ background: "#1d1a16" }}
			>
				<div
					className="h-full transition-all duration-700"
					style={{
						width: bar.width,
						background: bar.color,
						boxShadow: `0 0 12px 0 ${bar.glow}`,
					}}
				/>
			</div>

			<div className="p-5 flex flex-col gap-5">
				{/* Identity row */}
				<div className="flex items-start gap-4">
					<div className="relative shrink-0">
						<Avatar
							src={profile.avatar}
							name={profile.name}
							size="xl"
						/>
						<span
							className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full"
							style={{
								background: bar.color,
								border: "2px solid #161310",
								boxShadow: `0 0 6px ${bar.glow}`,
							}}
						/>
					</div>

					<div className="flex flex-col gap-1.5 flex-1 min-w-0 pt-0.5">
						<div className="flex items-start gap-2 flex-wrap">
							<h1
								className="text-xl font-bold leading-tight"
								style={{
									fontFamily: "var(--font-serif)",
									color: "#f5ede0",
								}}
							>
								{profile.name}
							</h1>
							<DecayBadge level={level} size="sm" />
						</div>

						{profile.templates.length > 0 && (
							<div className="flex flex-wrap gap-1">
								{profile.templates.map((t) => (
									<Badge
										key={t.id}
										variant="outline"
										size="sm"
									>
										{t.name}
									</Badge>
								))}
							</div>
						)}

						<p
							className="text-xs leading-relaxed"
							style={{ color: "#7d6b56" }}
						>
							{getNextAction(level, profile.name)}
						</p>
					</div>
				</div>

				{/* Divider */}
				<div className="h-px" style={{ background: "#2a2318" }} />

				{/* Stats */}
				<div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
					<Stat
						icon={MessageSquare}
						label="Interactions"
						value={String(profile.events.length)}
					/>
					<Stat
						icon={Users}
						label="Connections"
						value={String(totalRels)}
					/>
					<Stat
						icon={Clock}
						label="Last seen"
						value={lastSeenLabel}
					/>
					<Stat
						icon={TrendingUp}
						label="Frequency"
						value={frequency}
					/>
				</div>

				{/* Last interaction */}
				{lastEvent && (
					<div
						className="flex items-start gap-3 px-3 py-2.5 rounded-xl"
						style={{
							background: "#1d1a16",
							border: "1px solid #2a2318",
						}}
					>
						<Calendar
							className="h-3.5 w-3.5 shrink-0 mt-0.5"
							style={{ color: "#4f4035" }}
						/>
						<div className="flex flex-col gap-0.5 min-w-0 flex-1">
							<div className="flex items-center justify-between gap-2">
								<span
									className="text-xs font-medium truncate"
									style={{ color: "#b09a82" }}
								>
									{lastEvent.title}
								</span>
								<span
									className="text-[10px] shrink-0 tabular-nums"
									style={{
										color: "#4f4035",
										fontFamily: "var(--font-mono)",
									}}
								>
									{formatDate(lastEvent.occurredAt)}
								</span>
							</div>
							{lastEvent.note && (
								<p
									className="text-xs line-clamp-1"
									style={{ color: "#7d6b56" }}
								>
									{lastEvent.note}
								</p>
							)}
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
