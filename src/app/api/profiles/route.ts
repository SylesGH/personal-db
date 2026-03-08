import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createProfileSchema } from "@/validations/profile";
import type { Prisma } from "../../../../generated/prisma/client";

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

export async function GET() {
	try {
		const profiles = await db.profile.findMany({
			include: includeAll,
			orderBy: { name: "asc" },
		});
		return NextResponse.json({
			ok: true,
			data: profiles.map(shapeProfile),
		});
	} catch (err) {
		console.error(err);
		return NextResponse.json(
			{ ok: false, message: "Failed to fetch profiles" },
			{ status: 500 },
		);
	}
}

export async function POST(req: Request) {
	try {
		const body = await req.json();
		const parsed = createProfileSchema.safeParse(body);

		if (!parsed.success) {
			return NextResponse.json(
				{ ok: false, message: parsed.error.issues[0].message },
				{ status: 400 },
			);
		}

		const { name, avatar, attributes, templateIds } = parsed.data;

		const profile = await db.profile.create({
			data: {
				name,
				avatar: avatar || null,
				attributes: {
					create: attributes.map((attr, i) => ({
						label: attr.label,
						value: attr.value,
						type: attr.type,
						order: attr.order ?? i,
					})),
				},
				templates: {
					create: templateIds.map((templateId) => ({ templateId })),
				},
			},
			include: includeAll,
		});

		return NextResponse.json(
			{ ok: true, data: shapeProfile(profile) },
			{ status: 201 },
		);
	} catch (err) {
		console.error(err);
		return NextResponse.json(
			{ ok: false, message: "Failed to create profile" },
			{ status: 500 },
		);
	}
}
