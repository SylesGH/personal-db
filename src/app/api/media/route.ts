// src/app/api/media/route.ts
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";

const UPLOAD_DIR = join(process.cwd(), "public", "uploads");

export async function GET(req: Request) {
	const { searchParams } = new URL(req.url);
	const profileId = searchParams.get("profileId");

	try {
		const items = await db.mediaItem.findMany({
			where: profileId ? { profileId } : {},
			orderBy: { createdAt: "desc" },
		});
		return NextResponse.json({ ok: true, data: items });
	} catch (err) {
		console.error(err);
		return NextResponse.json(
			{ ok: false, message: "Failed to fetch media" },
			{ status: 500 },
		);
	}
}

export async function POST(req: Request) {
	try {
		await mkdir(UPLOAD_DIR, { recursive: true });

		const formData = await req.formData();
		const file = formData.get("file") as File | null;
		const profileId = formData.get("profileId") as string | null;
		const caption = formData.get("caption") as string | null;

		if (!file)
			return NextResponse.json(
				{ ok: false, message: "No file provided" },
				{ status: 400 },
			);

		const ext = file.name.split(".").pop() ?? "bin";
		const filename = `${randomUUID()}.${ext}`;
		const bytes = await file.arrayBuffer();

		await writeFile(join(UPLOAD_DIR, filename), Buffer.from(bytes));

		const item = await db.mediaItem.create({
			data: {
				filename,
				originalName: file.name,
				mimeType: file.type,
				size: file.size,
				url: `/uploads/${filename}`,
				caption: caption || null,
				profileId: profileId || null,
			},
		});

		return NextResponse.json({ ok: true, data: item }, { status: 201 });
	} catch (err) {
		console.error(err);
		return NextResponse.json(
			{ ok: false, message: "Failed to upload media" },
			{ status: 500 },
		);
	}
}
