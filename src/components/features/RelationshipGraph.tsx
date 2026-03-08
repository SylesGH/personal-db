"use client";

import { useCallback, useMemo, useState } from "react";
import {
	ReactFlow,
	Background,
	Controls,
	MiniMap,
	useNodesState,
	useEdgesState,
	type Node,
	type Edge,
	type NodeProps,
	type EdgeProps,
	Handle,
	Position,
	BackgroundVariant,
	BaseEdge,
	EdgeLabelRenderer,
	getStraightPath,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useRouter } from "next/navigation";
import type { ProfileWithDetails } from "@/types";

const NODE_SIZE = 52;
const STORAGE_KEY = "omni:graph-positions";

const decayColorMap: Record<string, string> = {
	fresh: "#10b981",
	recent: "#6366f1",
	fading: "#f59e0b",
	cold: "#ef4444",
	lost: "#52525b",
};

function getDecayLevel(events: ProfileWithDetails["events"]): string {
	const last = events.at(-1)?.occurredAt ?? null;
	if (!last) return "lost";
	const days = Math.floor((Date.now() - new Date(last).getTime()) / 86400000);
	if (days <= 7) return "fresh";
	if (days <= 30) return "recent";
	if (days <= 90) return "fading";
	if (days <= 180) return "cold";
	return "lost";
}

function getIntensityLabel(v: number): string {
	if (v >= 80) return "Very High";
	if (v >= 60) return "High";
	if (v >= 40) return "Medium";
	if (v >= 20) return "Low";
	return "Very Low";
}

function getInitials(name: string): string {
	return name
		.split(" ")
		.filter(Boolean)
		.slice(0, 2)
		.map((w) => w[0].toUpperCase())
		.join("");
}

function getAvatarColor(name: string): string {
	const colors = ["#6366f1", "#7c3aed", "#4f46e5", "#818cf8", "#a78bfa"];
	return colors[
		name.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length
	];
}

function loadSavedPositions(): Record<string, { x: number; y: number }> {
	try {
		return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
	} catch {
		return {};
	}
}

function persistPositions(nodes: Node[]) {
	try {
		localStorage.setItem(
			STORAGE_KEY,
			JSON.stringify(
				Object.fromEntries(nodes.map((n) => [n.id, n.position])),
			),
		);
	} catch {}
}

function circleLayout(ids: string[]): Record<string, { x: number; y: number }> {
	if (ids.length === 0) return {};
	if (ids.length === 1) return { [ids[0]]: { x: 320, y: 240 } };
	const r = Math.max(180, ids.length * 65);
	return Object.fromEntries(
		ids.map((id, i) => [
			id,
			{
				x:
					380 +
					r * Math.cos((2 * Math.PI * i) / ids.length - Math.PI / 2),
				y:
					280 +
					r * Math.sin((2 * Math.PI * i) / ids.length - Math.PI / 2),
			},
		]),
	);
}

type ProfileNodeData = {
	name: string;
	avatar: string | null;
	decayLevel: string;
	initials: string;
	color: string;
};

function ProfileNode({ data }: NodeProps) {
	const [hovered, setHovered] = useState(false);
	const d = data as ProfileNodeData;
	const borderColor = decayColorMap[d.decayLevel] ?? decayColorMap.lost;

	return (
		<>
			<Handle
				id="c"
				type="source"
				position={Position.Left}
				style={{
					opacity: 0,
					pointerEvents: "none",
					left: "50%",
					top: "50%",
					transform: "translate(-50%,-50%)",
				}}
			/>
			<Handle
				id="c"
				type="target"
				position={Position.Left}
				style={{
					opacity: 0,
					pointerEvents: "none",
					left: "50%",
					top: "50%",
					transform: "translate(-50%,-50%)",
				}}
			/>

			<div
				style={{ width: NODE_SIZE, height: NODE_SIZE }}
				className="relative flex items-center justify-center cursor-pointer select-none"
				onMouseEnter={() => setHovered(true)}
				onMouseLeave={() => setHovered(false)}
			>
				<div
					style={{
						width: NODE_SIZE,
						height: NODE_SIZE,
						borderRadius: "50%",
						border: `2.5px solid ${borderColor}`,
						background: d.avatar ? "#09090b" : d.color,
						overflow: "hidden",
						boxShadow:
							"0 0 0 3px rgba(0,0,0,0.55), 0 4px 14px rgba(0,0,0,0.5)",
						transition:
							"transform 140ms cubic-bezier(0.34,1.56,0.64,1), box-shadow 140ms ease",
						transform: hovered ? "scale(1.15)" : "scale(1)",
					}}
					className="flex items-center justify-center shrink-0"
				>
					{d.avatar ? (
						<img
							src={d.avatar}
							alt={d.name}
							style={{
								width: "100%",
								height: "100%",
								objectFit: "cover",
							}}
						/>
					) : (
						<span
							style={{
								fontSize: 13,
								fontWeight: 700,
								color: "#fff",
								letterSpacing: "-0.01em",
							}}
						>
							{d.initials}
						</span>
					)}
				</div>

				{hovered && (
					<div
						style={{
							position: "absolute",
							top: NODE_SIZE + 7,
							left: "50%",
							transform: "translateX(-50%)",
							whiteSpace: "nowrap",
							pointerEvents: "none",
						zIndex: 50,
						background: "#1d1a16",
						border: "1px solid #3d3328",
						color: "#f5ede0",
					}}
						className="text-xs font-semibold rounded-lg px-2.5 py-1 shadow-xl animate-fade-in"
					>
						{d.name}
					</div>
				)}
			</div>
		</>
	);
}

function HoverEdge({
	sourceX,
	sourceY,
	targetX,
	targetY,
	data,
	style,
}: EdgeProps) {
	const [hovered, setHovered] = useState(false);
	const [edgePath, labelX, labelY] = getStraightPath({
		sourceX,
		sourceY,
		targetX,
		targetY,
	});
	const label = (data as Partial<{ label: string }>)?.label ?? "";

	return (
		<>
			<BaseEdge path={edgePath} style={style} />
			<path
				d={edgePath}
				fill="none"
				stroke="transparent"
				strokeWidth={20}
				onMouseEnter={() => setHovered(true)}
				onMouseLeave={() => setHovered(false)}
				style={{ cursor: "default" }}
			/>
			{hovered && label && (
				<EdgeLabelRenderer>
					<div
						style={{
							transform: `translate(-50%,-50%) translate(${labelX}px,${labelY}px)`,
							pointerEvents: "none",
						}}
						className="absolute text-xs rounded-lg px-2.5 py-1 shadow-xl whitespace-nowrap animate-fade-in z-10"
					>
						{label}
					</div>
				</EdgeLabelRenderer>
			)}
		</>
	);
}

const nodeTypes = { profile: ProfileNode };
const edgeTypes = { hover: HoverEdge };

export function RelationshipGraph({
	profiles,
}: {
	profiles: ProfileWithDetails[];
}) {
	const router = useRouter();

	const initialNodes: Node[] = useMemo(() => {
		const saved = loadSavedPositions();
		const layout = circleLayout(profiles.map((p) => p.id));
		return profiles.map((p) => ({
			id: p.id,
			type: "profile",
			position: saved[p.id] ?? layout[p.id] ?? { x: 0, y: 0 },
			data: {
				name: p.name,
				avatar: p.avatar,
				decayLevel: getDecayLevel(p.events),
				initials: getInitials(p.name),
				color: getAvatarColor(p.name),
			} satisfies ProfileNodeData,
		}));
	}, [profiles]);

	const initialEdges: Edge[] = useMemo(() => {
		const seen = new Set<string>();
		return profiles.flatMap((profile) =>
			profile.relationshipsFrom.flatMap((rel) => {
				const key = [rel.fromId, rel.toId].sort().join("-");
				if (seen.has(key)) return [];
				seen.add(key);
				const opacity = 0.15 + (rel.strength / 100) * 0.7;
				const strokeWidth = 1 + (rel.strength / 100) * 3;
				return [
					{
						id: rel.id,
						source: rel.fromId,
						target: rel.toId,
						sourceHandle: "c",
						targetHandle: "c",
						type: "hover",
						data: {
							label: `${rel.type} · ${getIntensityLabel(rel.strength)}`,
						},
						style: {
							stroke: `rgba(99,102,241,${opacity})`,
							strokeWidth,
						},
					},
				];
			}),
		);
	}, [profiles]);

	const [nodes, , onNodesChange] = useNodesState(initialNodes);
	const [edges, , onEdgesChange] = useEdgesState(initialEdges);

	const onNodeDragStop = useCallback(
		(_: unknown, __: unknown, allNodes: Node[]) => {
			persistPositions(allNodes);
		},
		[],
	);

	const onNodeClick = useCallback(
		(_: React.MouseEvent, node: Node) => router.push(`/profile/${node.id}`),
		[router],
	);

	if (profiles.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center h-full gap-3">
				<span className="text-4xl">🕸️</span>
				<p className="font-medium" style={{ color: "#b09a82" }}>
					No profiles yet
				</p>
				<p className="text-sm" style={{ color: "#7d6b56" }}>
					Add people and connect them with relationships
				</p>
			</div>
		);
	}

	return (
		<div className="w-full h-full">
			<ReactFlow
				nodes={nodes}
				edges={edges}
				onNodesChange={onNodesChange}
				onEdgesChange={onEdgesChange}
				onNodeClick={onNodeClick}
				onNodeDragStop={onNodeDragStop}
				nodeTypes={nodeTypes}
				edgeTypes={edgeTypes}
				fitView
				fitViewOptions={{ padding: 0.3 }}
				className=""
				deleteKeyCode={null}
				minZoom={0.2}
				maxZoom={2.5}
				nodesDraggable
				nodesConnectable={false}
				elementsSelectable
			>
				<Background
					variant={BackgroundVariant.Dots}
					gap={24}
					size={1}
					color="#27272a"
				/>
				<Controls showInteractive={false} />
				<MiniMap
					nodeColor={(node) =>
						decayColorMap[
							(node.data as ProfileNodeData).decayLevel
						] ?? decayColorMap.lost
					}
					maskColor="rgba(9,9,11,0.75)"
				/>
			</ReactFlow>

			<div
				className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 rounded-xl px-4 py-2 pointer-events-none"
			>
				{Object.entries(decayColorMap).map(([level, color]) => (
					<div key={level} className="flex items-center gap-1.5">
						<div
							className="h-2 w-2 rounded-full"
							style={{ backgroundColor: color }}
						/>
						<span
							className="text-xs capitalize"
							style={{ color: "#7d6b56" }}
						>
							{level}
						</span>
					</div>
				))}
				<div className="w-px h-4" />
				<span className="text-xs" style={{ color: "#4f4035" }}>
					Hover edges · Click to open
				</span>
			</div>
		</div>
	);
}

