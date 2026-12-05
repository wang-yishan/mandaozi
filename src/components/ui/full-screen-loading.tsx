import { cn } from "cn";

import { Spinner } from "@/components/ui/spinner";

type FullScreenLoadingProps = {
	label?: string;
	className?: string;
	spinnerClassName?: string;
};

export function FullScreenLoading({
	label = "Loading",
	className,
	spinnerClassName,
}: FullScreenLoadingProps) {
	return (
		<div
			className={cn(
				"fixed inset-0 z-[100] flex items-center justify-center bg-black/60",
				className,
			)}
			role="status"
			aria-live="polite"
			aria-busy="true"
			aria-label={label}
		>
			<div className="flex flex-col items-center gap-3">
				<Spinner className={cn("size-10 text-white", spinnerClassName)} />
				<span className="sr-only">{label}</span>
			</div>
		</div>
	);
}
