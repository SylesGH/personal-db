// src/app/api/media/[mediaId]/route.ts
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { unlink } from "fs/promises";
import { join } from "path";

type Params = { params: Promise<{ mediaId: string }> };

export async function PATCH(req: Request, { params }: Params) {
	const { mediaId } = await params;
	try {
		const { profileId, caption } = await req.json();
		const item = await db.mediaItem.update({
			where: { id: mediaId },
			data: {
				...(profileId !== undefined && {
					profileId: profileId || null,
				}),
				...(caption !== undefined && { caption: caption || null }),
			},
		});
		return NextResponse.json({ ok: true, data: item });
	} catch (err) {
		console.error(err);
		return NextResponse.json(
			{ ok: false, message: "Failed to update media" },
			{ status: 500 },
		);
	}
}

export async function DELETE(_: Request, { params }: Params) {
	const { mediaId } = await params;
	try {
		const item = await db.mediaItem.findUnique({ where: { id: mediaId } });
		if (item) {
			await db.mediaItem.delete({ where: { id: mediaId } });
			try {
				await unlink(
					join(process.cwd(), "public", "uploads", item.filename),
				);
			} catch {}
		}
		return NextResponse.json({ ok: true, data: null });
	} catch (err) {
		console.error(err);
		return NextResponse.json(
			{ ok: false, message: "Failed to delete media" },
			{ status: 500 },
		);
	}
}
