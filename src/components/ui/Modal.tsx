"use client";

import { Fragment, type ReactNode } from "react";
import {
	Dialog,
	DialogPanel,
	DialogTitle,
	Transition,
	TransitionChild,
} from "@headlessui/react";
import { X } from "lucide-react";

type ModalProps = {
	open: boolean;
	onClose: () => void;
	title: string;
	children: ReactNode;
	maxWidth?: "sm" | "md" | "lg";
};

const widthMap = { sm: "max-w-sm", md: "max-w-md", lg: "max-w-lg" };

export function Modal({
	open,
	onClose,
	title,
	children,
	maxWidth = "md",
}: ModalProps) {
	return (
		<Transition show={open} as={Fragment}>
			<Dialog onClose={onClose} className="relative z-50">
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
							background: "rgba(0,0,0,0.75)",
							backdropFilter: "blur(3px)",
						}}
						aria-hidden="true"
					/>
				</TransitionChild>

				<div className="fixed inset-0 flex items-start justify-center p-4 pt-[10vh] overflow-y-auto">
					<TransitionChild
						as={Fragment}
						enter="duration-220 ease-[cubic-bezier(0.16,1,0.3,1)]"
						enterFrom="opacity-0 scale-[0.96] translate-y-2"
						enterTo="opacity-100 scale-100 translate-y-0"
						leave="duration-150 ease-in"
						leaveFrom="opacity-100 scale-100 translate-y-0"
						leaveTo="opacity-0 scale-[0.97] translate-y-1"
					>
						<DialogPanel
							className={`w-full ${widthMap[maxWidth]} rounded-2xl shadow-2xl overflow-hidden`}
							style={{
								background: "#161310",
								border: "1px solid #2a2318",
								boxShadow:
									"0 25px 60px rgba(0,0,0,0.7), 0 0 0 1px rgba(232,164,64,0.04)",
							}}
						>
							<div
								className="flex items-center justify-between px-5 pt-5 pb-4"
								style={{ borderBottom: "1px solid #2a2318" }}
							>
								<DialogTitle
									className="text-sm font-semibold tracking-tight"
									style={{ color: "#f5ede0" }}
								>
									{title}
								</DialogTitle>
								<button
									onClick={onClose}
									className="h-7 w-7 flex items-center justify-center rounded-lg transition-colors duration-120"
									style={{ color: "#7d6b56" }}
									onMouseEnter={(e) => {
										(e.target as HTMLElement).closest(
											"button",
										)!.style.color = "#f5ede0";
										(e.target as HTMLElement).closest(
											"button",
										)!.style.background = "#231f1a";
									}}
									onMouseLeave={(e) => {
										(e.target as HTMLElement).closest(
											"button",
										)!.style.color = "#7d6b56";
										(e.target as HTMLElement).closest(
											"button",
										)!.style.background = "transparent";
									}}
								>
									<X className="h-4 w-4" />
								</button>
							</div>
							<div className="p-5">{children}</div>
						</DialogPanel>
					</TransitionChild>
				</div>
			</Dialog>
		</Transition>
	);
}
