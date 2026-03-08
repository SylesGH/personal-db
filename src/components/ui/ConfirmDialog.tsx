"use client";

import { Fragment } from "react";
import {
	Dialog,
	DialogPanel,
	DialogTitle,
	Transition,
	TransitionChild,
} from "@headlessui/react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";

type ConfirmDialogProps = {
	open: boolean;
	onClose: () => void;
	onConfirm: () => void;
	title: string;
	description?: string;
	confirmLabel?: string;
	cancelLabel?: string;
	isLoading?: boolean;
	variant?: "danger" | "warning";
};

export function ConfirmDialog({
	open,
	onClose,
	onConfirm,
	title,
	description,
	confirmLabel = "Confirm",
	cancelLabel = "Cancel",
	isLoading = false,
	variant = "danger",
}: ConfirmDialogProps) {
	const isDanger = variant === "danger";

	return (
		<Transition show={open} as={Fragment}>
			<Dialog onClose={onClose} className="relative z-60">
				<TransitionChild
					as={Fragment}
					enter="duration-200 ease-out"
					enterFrom="opacity-0"
					enterTo="opacity-100"
					leave="duration-150 ease-in"
					leaveFrom="opacity-100"
					leaveTo="opacity-0"
				>
					<div
						className="fixed inset-0"
						style={{
							background: "rgba(0,0,0,0.8)",
							backdropFilter: "blur(4px)",
						}}
					/>
				</TransitionChild>

				<div className="fixed inset-0 flex items-center justify-center p-4">
					<TransitionChild
						as={Fragment}
						enter="duration-220 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
						enterFrom="opacity-0 scale-90"
						enterTo="opacity-100 scale-100"
						leave="duration-150 ease-in"
						leaveFrom="opacity-100 scale-100"
						leaveTo="opacity-0 scale-95"
					>
						<DialogPanel
							className="w-full max-w-sm rounded-2xl p-6"
							style={{
								background: "#161310",
								border: "1px solid #2a2318",
								boxShadow: "0 30px 70px rgba(0,0,0,0.7)",
							}}
						>
							<div className="flex flex-col items-center gap-4 text-center">
								<div
									className="h-11 w-11 rounded-full flex items-center justify-center"
									style={{
										background: isDanger
											? "rgba(248,113,113,0.1)"
											: "rgba(251,146,60,0.1)",
									}}
								>
									<AlertTriangle
										className="h-5 w-5"
										style={{
											color: isDanger
												? "#f87171"
												: "#fb923c",
										}}
									/>
								</div>
								<div className="flex flex-col gap-1">
									<DialogTitle
										className="text-sm font-semibold"
										style={{ color: "#f5ede0" }}
									>
										{title}
									</DialogTitle>
									{description && (
										<p
											className="text-sm leading-relaxed"
											style={{ color: "#7d6b56" }}
										>
											{description}
										</p>
									)}
								</div>
								<div className="flex gap-2 w-full">
									<Button
										variant="outline"
										className="flex-1"
										onClick={onClose}
										disabled={isLoading}
									>
										{cancelLabel}
									</Button>
									<Button
										variant={
											isDanger ? "danger" : "primary"
										}
										className="flex-1"
										onClick={onConfirm}
										isLoading={isLoading}
									>
										{confirmLabel}
									</Button>
								</div>
							</div>
						</DialogPanel>
					</TransitionChild>
				</div>
			</Dialog>
		</Transition>
	);
}
