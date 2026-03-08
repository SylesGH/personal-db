"use client";

import { useRouter } from "next/navigation";
import { RelationshipGraph } from "@/components/features/RelationshipGraph";
import { useProfiles } from "@/hooks/useProfile";
import { PageHeader } from "@/components/ui/PageHeader";
import type { ProfileWithDetails } from "@/types";

export default function GraphPage() {
	const router = useRouter();
	const { data: profiles = [], isLoading } = useProfiles();

	return (
		<div
			className="flex flex-col h-screen"
			style={{ background: "#0e0c0a" }}
		>
			<PageHeader
				title="Relationship Graph"
				subtitle={`${profiles.length} ${profiles.length === 1 ? "person" : "people"}`}
				onBack={() => router.push("/")}
			/>
			<div className="flex-1 relative overflow-hidden">
				{isLoading ? (
					<div className="flex items-center justify-center h-full">
						<div className="flex flex-col items-center gap-3">
							<div
								className="h-8 w-8 rounded-full border-2 border-t-transparent animate-spin"
								style={{
									borderColor: "#3d3328",
									borderTopColor: "#e8a440",
								}}
							/>
							<span
								className="text-sm"
								style={{
									color: "#7d6b56",
									fontFamily: "var(--font-mono)",
								}}
							>
								Loading graph…
							</span>
						</div>
					</div>
				) : (
					<RelationshipGraph
						profiles={profiles as ProfileWithDetails[]}
					/>
				)}
			</div>
		</div>
	);
}
