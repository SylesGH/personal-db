"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { Instrument_Serif, Geist, Geist_Mono } from "next/font/google";
import { SearchProvider } from "@/context/SearchContext";
import "./globals.css";

const geist = Geist({
	subsets: ["latin"],
	variable: "--font-sans",
	display: "swap",
});

const geistMono = Geist_Mono({
	subsets: ["latin"],
	variable: "--font-mono",
	display: "swap",
});

const instrumentSerif = Instrument_Serif({
	subsets: ["latin"],
	weight: ["400"],
	style: ["normal", "italic"],
	variable: "--font-serif",
	display: "swap",
});

function Providers({ children }: { children: React.ReactNode }) {
	const [queryClient] = useState(
		() =>
			new QueryClient({
				defaultOptions: {
					queries: {
						staleTime: 2 * 60 * 1000,
						retry: 1,
						refetchOnWindowFocus: false,
					},
				},
			}),
	);

	return (
		<QueryClientProvider client={queryClient}>
			<SearchProvider>{children}</SearchProvider>
			<Toaster
				position="bottom-right"
				expand
				richColors
				closeButton
				duration={4000}
				toastOptions={{
					style: {
						background: "#161310",
						border: "1px solid #2a2318",
						color: "#f5ede0",
						borderRadius: "10px",
						fontSize: "13px",
						fontFamily: "var(--font-sans)",
					},
				}}
			/>
		</QueryClientProvider>
	);
}

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html
			lang="en"
			className={`${geist.variable} ${geistMono.variable} ${instrumentSerif.variable}`}
		>
			<body
				style={{ background: "#0e0c0a", color: "#f5ede0" }}
				className="min-h-screen"
			>
				<Providers>{children}</Providers>
			</body>
		</html>
	);
}
