import { forwardRef } from "react";
import { cn } from "@/lib/utils";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
	label?: string;
	error?: string;
	hint?: string;
	leftIcon?: React.ReactNode;
	rightIcon?: React.ReactNode;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
	(
		{
			label,
			error,
			hint,
			leftIcon,
			rightIcon,
			className,
			id,
			style,
			...props
		},
		ref,
	) => {
		const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

		return (
			<div className="flex flex-col gap-1.5 w-full">
				{label && (
					<label
						htmlFor={inputId}
						className="text-sm font-medium"
						style={{ color: "#b09a82" }}
					>
						{label}
						{props.required && (
							<span
								className="ml-1"
								style={{ color: "#f87171" }}
								aria-hidden
							>
								*
							</span>
						)}
					</label>
				)}
				<div className="relative flex items-center">
					{leftIcon && (
						<span
							className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none select-none z-10"
							style={{ color: "#7d6b56" }}
						>
							{leftIcon}
						</span>
					)}
					<input
						ref={ref}
						id={inputId}
						style={{
							paddingLeft: leftIcon ? "2.25rem" : "0.75rem",
							paddingRight: rightIcon ? "2.25rem" : "0.75rem",
							...(error
								? {
										borderColor: "#f87171",
										boxShadow:
											"0 0 0 3px rgba(248,113,113,0.1)",
									}
								: {}),
							...style,
						}}
						className={cn("field-base", className)}
						{...props}
					/>
					{rightIcon && (
						<span
							className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none select-none z-10"
							style={{ color: "#7d6b56" }}
						>
							{rightIcon}
						</span>
					)}
				</div>
				{error && (
					<p
						className="text-xs leading-snug"
						style={{ color: "#f87171" }}
					>
						{error}
					</p>
				)}
				{hint && !error && (
					<p
						className="text-xs leading-snug"
						style={{ color: "#7d6b56" }}
					>
						{hint}
					</p>
				)}
			</div>
		);
	},
);

Input.displayName = "Input";
