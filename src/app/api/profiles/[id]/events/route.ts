import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createEventSchema } from "@/validations/profile";

type Params = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Params) {
	const { id: profileId } = await params;
	try {
		const body = await req.json();
		const parsed = createEventSchema.safeParse({ ...body, profileId });

		if (!parsed.success) {
			return NextResponse.json(
				{ ok: false, message: parsed.error.issues[0].message },
				{ status: 400 },
			);
		}

		const event = await db.event.create({
			data: {
				profileId,
				title: parsed.data.title,
				note: parsed.data.note ?? null,
				occurredAt: new Date(parsed.data.occurredAt),
			},
		});

		return NextResponse.json({ ok: true, data: event }, { status: 201 });
	} catch (err) {
		console.error(err);
		return NextResponse.json(
			{ ok: false, message: "Failed to log event" },
			{ status: 500 },
		);
	}
}
