import { TextWidget } from "@/components/widgets/TextWidget";
import { LinkWidget } from "@/components/widgets/LinkWidget";
import { DateWidget } from "@/components/widgets/DateWidget";
import { BooleanWidget } from "@/components/widgets/BooleanWidget";
import { LongTextWidget } from "@/components/widgets/LongTextWidget";
import type { Attribute } from "@/types";

export type SmartRendererProps = {
	attribute: Attribute;
	compact?: boolean;
};

export function SmartRenderer({
	attribute,
	compact = false,
}: SmartRendererProps) {
	const props = { label: attribute.label, value: attribute.value, compact };

	switch (attribute.type) {
		case "url":
			return <LinkWidget {...props} />;
		case "date":
			return <DateWidget {...props} />;
		case "boolean":
			return <BooleanWidget {...props} />;
		case "long_text":
			return <LongTextWidget {...props} />;
		default:
			return <TextWidget {...props} />;
	}
}
