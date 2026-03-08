import { NextResponse } from "next/server";
import { db } from "@/lib/db";

type Params = { params: Promise<{ id: string }> };

export async function GET(_: Request, { params }: Params) {
	const { id: profileId } = await params;
	try {
		const snapshots = await db.profileSnapshot.findMany({
			where: { profileId },
			orderBy: { snapshotAt: "desc" },
		});
		return NextResponse.json({ ok: true, data: snapshots });
	} catch (err) {
		console.error(err);
		return NextResponse.json(
			{ ok: false, message: "Failed to fetch snapshots" },
			{ status: 500 },
		);
	}
}

export async function POST(_: Request, { params }: Params) {
	const { id: profileId } = await params;
	try {
		const profile = await db.profile.findUnique({
			where: { id: profileId },
			include: {
				attributes: { orderBy: { order: "asc" } },
				templates: { include: { template: true } },
				events: { orderBy: { occurredAt: "asc" } },
				relationshipsFrom: { include: { to: true, from: true } },
				relationshipsTo: { include: { from: true, to: true } },
			},
		});

		if (!profile) {
			return NextResponse.json(
				{ ok: false, message: "Profile not found" },
				{ status: 404 },
			);
		}

		const snapshot = await db.profileSnapshot.create({
			data: {
				profileId,
				data: profile as object,
			},
		});

		return NextResponse.json({ ok: true, data: snapshot }, { status: 201 });
	} catch (err) {
		console.error(err);
		return NextResponse.json(
			{ ok: false, message: "Failed to create snapshot" },
			{ status: 500 },
		);
	}
}
