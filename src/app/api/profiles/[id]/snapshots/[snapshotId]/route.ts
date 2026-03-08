import { NextResponse } from "next/server";
import { db } from "@/lib/db";

type Params = { params: Promise<{ id: string; snapshotId: string }> };

export async function DELETE(_: Request, { params }: Params) {
	const { snapshotId } = await params;
	try {
		await db.profileSnapshot.delete({ where: { id: snapshotId } });
		return NextResponse.json({ ok: true, data: null });
	} catch (err) {
		console.error(err);
		return NextResponse.json(
			{ ok: false, message: "Failed to delete snapshot" },
			{ status: 500 },
		);
	}
}
