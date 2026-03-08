// ─── Enums ────────────────────────────────────────────────────────────────────

export type AttributeType = "text" | "url" | "date" | "long_text" | "boolean";

export type RelationshipType =
	| "friend"
	| "coworker"
	| "family"
	| "acquaintance"
	| "mentor"
	| "mentee"
	| string;

// ─── Core Models ──────────────────────────────────────────────────────────────

export type Attribute = {
	id: string;
	label: string;
	value: string;
	type: AttributeType;
	order: number;
	profileId: string;
};

export type Relationship = {
	id: string;
	type: RelationshipType;
	strength: number;
	note: string | null;
	fromId: string;
	toId: string;
	from?: ProfileSummary;
	to?: ProfileSummary;
	createdAt: string;
	updatedAt: string;
};

export type Event = {
	id: string;
	title: string;
	note: string | null;
	occurredAt: string;
	createdAt: string;
	profileId: string;
};

export type ProfileSnapshot = {
	id: string;
	snapshotAt: string;
	data: ProfileWithDetails;
	profileId: string;
};

export type TemplateField = {
	id: string;
	label: string;
	type: AttributeType;
	placeholder?: string;
	required?: boolean;
};

export type Template = {
	id: string;
	name: string;
	description: string | null;
	fields: TemplateField[];
	createdAt: string;
};

// ─── Profile Variants ─────────────────────────────────────────────────────────

export type ProfileSummary = {
	id: string;
	name: string;
	avatar: string | null;
	createdAt: string;
	updatedAt: string;
};

export type ProfileWithDetails = ProfileSummary & {
	attributes: Attribute[];
	templates: Template[];
	relationshipsFrom: Relationship[];
	relationshipsTo: Relationship[];
	events: Event[];
};

export type ProfileWithSnapshot = ProfileWithDetails & {
	history: ProfileSnapshot[];
};

// ─── Smart Renderer ───────────────────────────────────────────────────────────

export type WidgetProps<T = string> = {
	label: string;
	value: T;
};

export type TextWidgetProps = WidgetProps<string>;
export type LinkWidgetProps = WidgetProps<string>;
export type LongTextWidgetProps = WidgetProps<string>;
export type DateWidgetProps = WidgetProps<string>;
export type BooleanWidgetProps = WidgetProps<string>;

// ─── Search ───────────────────────────────────────────────────────────────────

export type SearchResult = {
	item: ProfileSummary & { attributes: Attribute[] };
	score: number;
	matches: unknown[];
};

// ─── Graph ────────────────────────────────────────────────────────────────────

export type GraphNode = {
	id: string;
	name: string;
	avatar: string | null;
};

export type GraphEdge = {
	source: string;
	target: string;
	type: RelationshipType;
	strength: number;
};

export type GraphData = {
	nodes: GraphNode[];
	edges: GraphEdge[];
};

// ─── API ──────────────────────────────────────────────────────────────────────

export type ApiResponse<T> = {
	data: T;
	ok: true;
};

export type ApiError = {
	message: string;
	ok: false;
};

export type ApiResult<T> = ApiResponse<T> | ApiError;

// ─── UI State ─────────────────────────────────────────────────────────────────

export type DecayLevel = "fresh" | "recent" | "fading" | "cold" | "lost";

export type SortOrder = "asc" | "desc";

export type SortField = "name" | "createdAt" | "updatedAt";

export type ProfileFilters = {
	search: string;
	templateId: string | null;
	sortField: SortField;
	sortOrder: SortOrder;
	decayLevel: DecayLevel | null;
};
