import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { z } from "zod";

type Params = { params: Promise<{ relationshipId: string }> };

const updateSchema = z.object({
	type: z.string().min(1).max(64).optional(),
	strength: z.number().int().min(1).max(100).optional(),
	note: z.string().max(512).nullable().optional(),
});

export async function PATCH(req: Request, { params }: Params) {
	const { relationshipId } = await params;
	try {
		const body = await req.json();
		const parsed = updateSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ ok: false, message: parsed.error.issues[0].message },
				{ status: 400 },
			);
		}
		const updated = await db.relationship.update({
			where: { id: relationshipId },
			data: { ...parsed.data },
			include: { from: true, to: true },
		});
		return NextResponse.json({ ok: true, data: updated });
	} catch (err) {
		console.error(err);
		return NextResponse.json(
			{ ok: false, message: "Failed to update relationship" },
			{ status: 500 },
		);
	}
}

export async function DELETE(_: Request, { params }: Params) {
	const { relationshipId } = await params;
	try {
		await db.relationship.delete({ where: { id: relationshipId } });
		return NextResponse.json({ ok: true, data: null });
	} catch (err) {
		console.error(err);
		return NextResponse.json(
			{ ok: false, message: "Failed to delete relationship" },
			{ status: 500 },
		);
	}
}
