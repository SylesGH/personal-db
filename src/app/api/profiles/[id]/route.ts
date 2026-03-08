import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { updateProfileSchema } from "@/validations/profile";
import type { Prisma } from "../../../../../generated/prisma/client";

type Params = { params: Promise<{ id: string }> };

type ProfileWithRelations = Prisma.ProfileGetPayload<{
	include: {
		attributes: true;
		templates: { include: { template: true } };
		events: true;
		relationshipsFrom: { include: { to: true; from: true } };
		relationshipsTo: { include: { from: true; to: true } };
	};
}>;

function shapeProfile(p: ProfileWithRelations) {
	return {
		...p,
		templates: p.templates.map((pt) => pt.template),
	};
}

const includeAll = {
	attributes: { orderBy: { order: "asc" as const } },
	templates: { include: { template: true } },
	events: { orderBy: { occurredAt: "asc" as const } },
	relationshipsFrom: { include: { to: true, from: true } },
	relationshipsTo: { include: { from: true, to: true } },
};

export async function GET(_: Request, { params }: Params) {
	const { id } = await params;
	try {
		const profile = await db.profile.findUnique({
			where: { id },
			include: includeAll,
		});
		if (!profile) {
			return NextResponse.json(
				{ ok: false, message: "Profile not found" },
				{ status: 404 },
			);
		}
		return NextResponse.json({ ok: true, data: shapeProfile(profile) });
	} catch (err) {
		console.error(err);
		return NextResponse.json(
			{ ok: false, message: "Failed to fetch profile" },
			{ status: 500 },
		);
	}
}

export async function PATCH(req: Request, { params }: Params) {
	const { id } = await params;
	try {
		const body = await req.json();
		const parsed = updateProfileSchema.safeParse({ ...body, id });

		if (!parsed.success) {
			return NextResponse.json(
				{ ok: false, message: parsed.error.issues[0].message },
				{ status: 400 },
			);
		}

		const { name, avatar, attributes } = parsed.data;

		await db.$transaction(async (tx) => {
			await tx.profile.update({
				where: { id },
				data: {
					...(name && { name }),
					...(avatar !== undefined && { avatar: avatar || null }),
				},
			});

			if (attributes) {
				await tx.attribute.deleteMany({ where: { profileId: id } });
				await tx.attribute.createMany({
					data: attributes.map((attr, i) => ({
						profileId: id,
						label: attr.label,
						value: attr.value,
						type: attr.type,
						order: attr.order ?? i,
					})),
				});
			}
		});

		const updated = await db.profile.findUnique({
			where: { id },
			include: includeAll,
		});
		return NextResponse.json({ ok: true, data: shapeProfile(updated!) });
	} catch (err) {
		console.error(err);
		return NextResponse.json(
			{ ok: false, message: "Failed to update profile" },
			{ status: 500 },
		);
	}
}

export async function DELETE(_: Request, { params }: Params) {
	const { id } = await params;
	try {
		await db.profile.delete({ where: { id } });
		return NextResponse.json({ ok: true, data: null });
	} catch (err) {
		console.error(err);
		return NextResponse.json(
			{ ok: false, message: "Failed to delete profile" },
			{ status: 500 },
		);
	}
}
