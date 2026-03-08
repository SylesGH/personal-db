"use client";

import { useState, useRef, useEffect } from "react";
import {
	UserPlus,
	Search,
	SlidersHorizontal,
	Network,
	X,
	Check,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { ProfileCard } from "@/components/features/ProfileCard";
import { CreateProfileForm } from "@/components/features/CreateProfileForm";
import { useSearchContext } from "@/context/SearchContext";
import type {
	DecayLevel,
	ProfileWithDetails,
	SortField,
	SortOrder,
} from "@/types";
import { useRouter } from "next/navigation";

const DECAY_LEVELS: { label: string; value: DecayLevel }[] = [
	{ label: "Fresh", value: "fresh" },
	{ label: "Active", value: "recent" },
	{ label: "Fading", value: "fading" },
	{ label: "Cold", value: "cold" },
	{ label: "Lost", value: "lost" },
];

const SORT_OPTIONS: { label: string; field: SortField; order: SortOrder }[] = [
	{ label: "Name A–Z", field: "name", order: "asc" },
	{ label: "Name Z–A", field: "name", order: "desc" },
	{ label: "Newest", field: "createdAt", order: "desc" },
	{ label: "Oldest", field: "createdAt", order: "asc" },
	{ label: "Recently Updated", field: "updatedAt", order: "desc" },
];

function ProfileCardSkeleton() {
	return (
		<div
			className="rounded-xl flex flex-col overflow-hidden"
			style={{ background: "#161310", border: "1px solid #2a2318" }}
		>
			<div className="h-0.5 skeleton" />
			<div className="p-4 flex flex-col gap-3">
				<div className="flex items-center gap-3">
					<div className="h-10 w-10 rounded-full skeleton" />
					<div className="flex flex-col gap-1.5 flex-1">
						<div className="h-3.5 w-28 rounded skeleton" />
						<div className="h-3 w-16 rounded skeleton" />
					</div>
					<div className="h-5 w-12 rounded-full skeleton" />
				</div>
				<div className="flex flex-col gap-1.5">
					<div className="h-3 w-full rounded skeleton" />
					<div className="h-3 w-2/3 rounded skeleton" />
				</div>
			</div>
		</div>
	);
}

const EMPTY_STATES = {
	no_profiles: {
		emoji: "👥",
		title: "No people yet",
		description:
			"Start building your personal CRM by adding your first person.",
	},
	no_search_results: {
		emoji: "🔍",
		title: "No results",
		description:
			"No profiles match your search. Try a different name or attribute.",
	},
	no_filter_results: {
		emoji: "🗂️",
		title: "No matches",
		description:
			"No profiles match the active filters. Try adjusting or resetting them.",
	},
} as const;

function FilterPopover({
	filters,
	setDecayFilter,
	setSort,
	resetFilters,
}: {
	filters: ReturnType<typeof useSearchContext>["filters"];
	setDecayFilter: ReturnType<typeof useSearchContext>["setDecayFilter"];
	setSort: ReturnType<typeof useSearchContext>["setSort"];
	resetFilters: ReturnType<typeof useSearchContext>["resetFilters"];
}) {
	const [open, setOpen] = useState(false);
	const [closing, setClosing] = useState(false);
	const ref = useRef<HTMLDivElement>(null);
	const hasActiveFilters =
		filters.decayLevel !== null ||
		filters.sortField !== "name" ||
		filters.sortOrder !== "asc";

	function close() {
		setClosing(true);
		setTimeout(() => {
			setOpen(false);
			setClosing(false);
		}, 150);
	}

	useEffect(() => {
		if (!open) return;
		function onMouseDown(e: MouseEvent) {
			if (ref.current && !ref.current.contains(e.target as Node)) close();
		}
		document.addEventListener("mousedown", onMouseDown);
		return () => document.removeEventListener("mousedown", onMouseDown);
	}, [open]);

	return (
		<div ref={ref} className="relative shrink-0">
			<Button
				variant={hasActiveFilters ? "secondary" : "outline"}
				size="icon"
				onClick={() => (open ? close() : setOpen(true))}
				title="Filters"
				className="relative"
			>
				<SlidersHorizontal className="h-4 w-4" />
				{hasActiveFilters && (
					<span
						className="absolute -top-1 -right-1 h-2 w-2 rounded-full ring-2"
						style={{ background: "#e8a440", outline: "#0e0c0a" }}
					/>
				)}
			</Button>

			{open && (
				<div
					style={{
						transformOrigin: "top right",
						background: "#161310",
						border: "1px solid #2a2318",
						boxShadow: "0 20px 50px rgba(0,0,0,0.7)",
					}}
					className={`absolute right-0 top-full mt-2 w-60 rounded-xl z-40 overflow-hidden ${closing ? "animate-scale-out" : "animate-scale-in"}`}
				>
					<div
						className="px-4 py-2.5 flex items-center justify-between"
						style={{ borderBottom: "1px solid #2a2318" }}
					>
						<span
							className="text-[10px] font-semibold uppercase tracking-widest"
							style={{
								color: "#4f4035",
								fontFamily: "var(--font-mono)",
							}}
						>
							Filters
						</span>
						{hasActiveFilters && (
							<button
								onClick={() => {
									resetFilters();
									close();
								}}
								className="text-xs transition-colors"
								style={{ color: "#e8a440" }}
							>
								Reset
							</button>
						)}
					</div>

					<div className="p-2 flex flex-col gap-0.5">
						<p
							className="text-[9px] font-semibold uppercase tracking-widest px-2 pt-1.5 pb-1"
							style={{
								color: "#4f4035",
								fontFamily: "var(--font-mono)",
							}}
						>
							Status
						</p>
						{DECAY_LEVELS.map((d) => {
							const active = filters.decayLevel === d.value;
							return (
								<button
									key={d.value}
									onClick={() =>
										setDecayFilter(active ? null : d.value)
									}
									className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-sm w-full text-left transition-colors duration-120"
									style={{
										color: active ? "#f5ede0" : "#7d6b56",
										background: active
											? "#231f1a"
											: "transparent",
									}}
									onMouseEnter={(e) => {
										if (!active)
											(
												e.currentTarget as HTMLElement
											).style.background = "#1d1a16";
									}}
									onMouseLeave={(e) => {
										if (!active)
											(
												e.currentTarget as HTMLElement
											).style.background = "transparent";
									}}
								>
									<span>{d.label}</span>
									{active && (
										<Check
											className="h-3.5 w-3.5 shrink-0"
											style={{ color: "#e8a440" }}
										/>
									)}
								</button>
							);
						})}

						<div
							className="h-px my-1.5"
							style={{ background: "#2a2318" }}
						/>

						<p
							className="text-[9px] font-semibold uppercase tracking-widest px-2 pb-1"
							style={{
								color: "#4f4035",
								fontFamily: "var(--font-mono)",
							}}
						>
							Sort
						</p>
						{SORT_OPTIONS.map((s) => {
							const active =
								filters.sortField === s.field &&
								filters.sortOrder === s.order;
							return (
								<button
									key={`${s.field}-${s.order}`}
									onClick={() => setSort(s.field, s.order)}
									className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-sm w-full text-left transition-colors duration-120"
									style={{
										color: active ? "#f5ede0" : "#7d6b56",
										background: active
											? "#231f1a"
											: "transparent",
									}}
									onMouseEnter={(e) => {
										if (!active)
											(
												e.currentTarget as HTMLElement
											).style.background = "#1d1a16";
									}}
									onMouseLeave={(e) => {
										if (!active)
											(
												e.currentTarget as HTMLElement
											).style.background = "transparent";
									}}
								>
									<span>{s.label}</span>
									{active && (
										<Check
											className="h-3.5 w-3.5 shrink-0"
											style={{ color: "#e8a440" }}
										/>
									)}
								</button>
							);
						})}
					</div>
					<div className="h-1" />
				</div>
			)}
		</div>
	);
}

export default function DashboardPage() {
	const router = useRouter();
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const {
		results,
		filters,
		isLoading,
		emptyReason,
		setSearch,
		setDecayFilter,
		setSort,
		resetFilters,
		totalCount,
		resultCount,
	} = useSearchContext();

	return (
		<main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6 animate-fade-in">
			{/* Header */}
			<div className="flex items-end justify-between gap-4">
				<div className="flex flex-col gap-0.5">
					<h1
						className="text-3xl font-normal leading-none tracking-tight"
						style={{
							fontFamily: "var(--font-serif)",
							color: "#f5ede0",
						}}
					>
						People
					</h1>
					<p
						className="text-xs"
						style={{
							color: "#4f4035",
							fontFamily: "var(--font-mono)",
						}}
					>
						{resultCount} of {totalCount} in orbit
					</p>
				</div>
				<div className="flex items-center gap-2">
					<Button
						variant="outline"
						size="sm"
						onClick={() => router.push("/graph")}
						className="hidden sm:flex"
					>
						<Network className="h-4 w-4" /> Graph
					</Button>
					<Button
						variant="outline"
						size="icon"
						onClick={() => router.push("/graph")}
						className="sm:hidden"
					>
						<Network className="h-4 w-4" />
					</Button>
					<Button size="sm" onClick={() => setIsCreateOpen(true)}>
						<UserPlus className="h-4 w-4" />
						<span className="hidden sm:inline">Add Person</span>
					</Button>
				</div>
			</div>

			{/* Search + filter */}
			<div className="flex gap-2">
				<div className="relative flex-1">
					<Input
						leftIcon={<Search className="h-4 w-4" />}
						placeholder="Search by name, city, role…"
						value={filters.search}
						onChange={(e) => setSearch(e.target.value)}
					/>
					{filters.search && (
						<button
							onClick={() => setSearch("")}
							className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
							style={{ color: "#7d6b56" }}
							onMouseEnter={(e) =>
								((e.currentTarget as HTMLElement).style.color =
									"#f5ede0")
							}
							onMouseLeave={(e) =>
								((e.currentTarget as HTMLElement).style.color =
									"#7d6b56")
							}
						>
							<X className="h-3.5 w-3.5" />
						</button>
					)}
				</div>
				<FilterPopover
					filters={filters}
					setDecayFilter={setDecayFilter}
					setSort={setSort}
					resetFilters={resetFilters}
				/>
			</div>

			{/* Grid */}
			{isLoading ? (
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
					{Array.from({ length: 6 }).map((_, i) => (
						<ProfileCardSkeleton key={i} />
					))}
				</div>
			) : emptyReason ? (
				<div className="flex flex-col items-center justify-center py-20 gap-3 text-center animate-fade-in">
					<span className="text-5xl">
						{EMPTY_STATES[emptyReason].emoji}
					</span>
					<p
						className="font-semibold text-lg"
						style={{ color: "#f5ede0" }}
					>
						{EMPTY_STATES[emptyReason].title}
					</p>
					<p
						className="text-sm max-w-xs"
						style={{ color: "#7d6b56" }}
					>
						{EMPTY_STATES[emptyReason].description}
					</p>
					{emptyReason === "no_profiles" && (
						<Button
							className="mt-2"
							onClick={() => setIsCreateOpen(true)}
						>
							<UserPlus className="h-4 w-4" /> Add your first
							person
						</Button>
					)}
					{(emptyReason === "no_search_results" ||
						emptyReason === "no_filter_results") && (
						<button
							onClick={resetFilters}
							className="text-sm mt-1 transition-colors"
							style={{ color: "#e8a440" }}
						>
							Clear filters
						</button>
					)}
				</div>
			) : (
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
					{results.map((profile, i) => (
						<div
							key={profile.id}
							className="animate-slide-up animate-stagger"
							style={
								{
									"--delay": `${i * 30}ms`,
								} as React.CSSProperties
							}
						>
							<ProfileCard
								profile={profile as ProfileWithDetails}
								onClick={() =>
									router.push(`/profile/${profile.id}`)
								}
							/>
						</div>
					))}
				</div>
			)}

			<Modal
				open={isCreateOpen}
				onClose={() => setIsCreateOpen(false)}
				title="Add Person"
				maxWidth="lg"
			>
				<CreateProfileForm
					onSuccess={() => setIsCreateOpen(false)}
					onCancel={() => setIsCreateOpen(false)}
				/>
			</Modal>
		</main>
	);
}
