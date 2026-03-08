import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
	turbopack: {
		root: path.resolve(__dirname),
		resolveAlias: {
			"@generated/prisma": path.resolve(__dirname, "generated/prisma"),
		},
	},
	webpack: (config) => {
		config.resolve.alias = {
			...config.resolve.alias,
			"@generated/prisma": path.resolve(__dirname, "generated/prisma"),
		};
		return config;
	},
};

export default nextConfig;
