import { cn } from "@/lib/utils";
import { SmartRenderer } from "@/components/widgets/SmartRenderer";
import type { Attribute } from "@/types";

type AttributeGridProps = {
	attributes: Attribute[];
	className?: string;
};

export function AttributeGrid({ attributes, className }: AttributeGridProps) {
	if (attributes.length === 0) {
		return (
			<p className="text-sm text-zinc-500 italic">No attributes yet.</p>
		);
	}

	return (
		<div className={cn("grid grid-cols-1 sm:grid-cols-2 gap-5", className)}>
			{attributes
				.sort((a, b) => a.order - b.order)
				.map((attr) => (
					<SmartRenderer key={attr.id} attribute={attr} />
				))}
		</div>
	);
}
