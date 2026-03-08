import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createRelationshipSchema } from "@/validations/profile";

type Params = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Params) {
	const { id: fromId } = await params;
	try {
		const body = await req.json();
		const parsed = createRelationshipSchema.safeParse({ ...body, fromId });

		if (!parsed.success) {
			return NextResponse.json(
				{ ok: false, message: parsed.error.issues[0].message },
				{ status: 400 },
			);
		}

		const existing = await db.relationship.findUnique({
			where: {
				fromId_toId: {
					fromId: parsed.data.fromId,
					toId: parsed.data.toId,
				},
			},
		});

		if (existing) {
			return NextResponse.json(
				{
					ok: false,
					message:
						"A relationship between these two people already exists",
				},
				{ status: 409 },
			);
		}

		const relationship = await db.relationship.create({
			data: {
				fromId: parsed.data.fromId,
				toId: parsed.data.toId,
				type: parsed.data.type,
				strength: parsed.data.strength,
				note: parsed.data.note ?? null,
			},
			include: { from: true, to: true },
		});

		return NextResponse.json(
			{ ok: true, data: relationship },
			{ status: 201 },
		);
	} catch (err) {
		console.error(err);
		return NextResponse.json(
			{ ok: false, message: "Failed to create relationship" },
			{ status: 500 },
		);
	}
}
