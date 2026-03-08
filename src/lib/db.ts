import { PrismaClient } from "../../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

declare global {
	var prisma: PrismaClient | undefined;
}

function createPrismaClient() {
	const adapter = new PrismaPg({
		connectionString: process.env.DATABASE_URL!,
	});
	return new PrismaClient({
		adapter,
		log: ["error"],
	});
}

export const db = global.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") global.prisma = db;
