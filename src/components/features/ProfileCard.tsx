import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, DecayBadge } from "@/components/ui/Badge";
import { SmartRenderer } from "@/components/widgets/SmartRenderer";
import type { ProfileWithDetails, DecayLevel } from "@/types";
import { diffInDays, now } from "@/lib/date";

type ProfileCardProps = {
	profile: ProfileWithDetails;
	onClick?: () => void;
	className?: string;
};

function getDecayLevel(events: ProfileWithDetails["events"]): DecayLevel {
	const last = events.at(-1)?.occurredAt ?? null;
	if (!last) return "lost";
	const days = diffInDays(now(), last);
	if (days <= 7) return "fresh";
	if (days <= 30) return "recent";
	if (days <= 90) return "fading";
	if (days <= 180) return "cold";
	return "lost";
}

const decayStripe: Record<DecayLevel, string> = {
	fresh: "#4ade80",
	recent: "#e8a440",
	fading: "#fb923c",
	cold: "#f87171",
	lost: "#2a2318",
};

export function ProfileCard({ profile, onClick, className }: ProfileCardProps) {
	const previewAttrs = profile.attributes.slice(0, 2);
	const decayLevel = getDecayLevel(profile.events);
	const stripe = decayStripe[decayLevel];

	return (
		<div
			onClick={onClick}
			className={cn(
				"rounded-xl flex flex-col gap-0 cursor-pointer group overflow-hidden transition-all duration-200 active:scale-[0.99]",
				className,
			)}
			style={{ background: "#161310", border: "1px solid #2a2318" }}
			onMouseEnter={(e) => {
				(e.currentTarget as HTMLElement).style.borderColor = "#3d3328";
				(e.currentTarget as HTMLElement).style.background = "#1d1a16";
			}}
			onMouseLeave={(e) => {
				(e.currentTarget as HTMLElement).style.borderColor = "#2a2318";
				(e.currentTarget as HTMLElement).style.background = "#161310";
			}}
		>
			{/* Decay stripe */}
			<div
				className="h-0.5 w-full transition-all duration-700"
				style={{ background: stripe }}
			/>

			<div className="flex flex-col gap-3 p-4">
				<div className="flex items-start gap-3">
					<Avatar
						src={profile.avatar}
						name={profile.name}
						size="md"
					/>
					<div className="flex flex-col gap-1 flex-1 min-w-0">
						<span
							className="text-sm font-semibold truncate"
							style={{ color: "#f5ede0" }}
						>
							{profile.name}
						</span>
						<div className="flex flex-wrap gap-1">
							{profile.templates.slice(0, 2).map((t) => (
								<Badge key={t.id} variant="outline" size="sm">
									{t.name}
								</Badge>
							))}
						</div>
					</div>
					<DecayBadge level={decayLevel} />
				</div>

				{previewAttrs.length > 0 && (
					<div className="flex flex-col gap-1.5">
						{previewAttrs.map((attr) => (
							<SmartRenderer
								key={attr.id}
								attribute={attr}
								compact
							/>
						))}
					</div>
				)}

				<div className="mt-auto pt-1">
					<span
						className="text-xs"
						style={{
							color: "#4f4035",
							fontFamily: "var(--font-mono)",
						}}
					>
						{profile.attributes.length} field
						{profile.attributes.length !== 1 ? "s" : ""}
						{profile.events.length > 0 &&
							` · ${profile.events.length} log${profile.events.length !== 1 ? "s" : ""}`}
					</span>
				</div>
			</div>
		</div>
	);
}
