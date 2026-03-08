import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { z } from "zod";

type Params = { params: Promise<{ id: string; eventId: string }> };

const patchSchema = z.object({
	title: z.string().min(1).max(256).optional(),
	note: z.string().max(4096).nullable().optional(),
	occurredAt: z.string().optional(),
});

export async function PATCH(req: Request, { params }: Params) {
	const { eventId } = await params;
	try {
		const body = await req.json();
		const parsed = patchSchema.safeParse(body);
		if (!parsed.success) {
			return NextResponse.json(
				{ ok: false, message: parsed.error.issues[0].message },
				{ status: 400 },
			);
		}
		const { title, note, occurredAt } = parsed.data;
		const event = await db.event.update({
			where: { id: eventId },
			data: {
				...(title !== undefined && { title }),
				...(note !== undefined && { note }),
				...(occurredAt !== undefined && {
					occurredAt: new Date(occurredAt),
				}),
			},
		});
		return NextResponse.json({ ok: true, data: event });
	} catch (err) {
		console.error(err);
		return NextResponse.json(
			{ ok: false, message: "Failed to update event" },
			{ status: 500 },
		);
	}
}

export async function DELETE(_: Request, { params }: Params) {
	const { eventId } = await params;
	try {
		await db.event.delete({ where: { id: eventId } });
		return NextResponse.json({ ok: true, data: null });
	} catch (err) {
		console.error(err);
		return NextResponse.json(
			{ ok: false, message: "Failed to delete event" },
			{ status: 500 },
		);
	}
}
