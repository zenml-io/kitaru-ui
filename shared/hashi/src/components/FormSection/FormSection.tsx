import type { ComponentProps, ReactNode } from "react";

interface FormSectionOwnProps {
	title: string;
	help?: string;
	/** A control on the heading's right, such as Show for hidden values */
	action?: ReactNode;
	children: ReactNode;
}

export type FormSectionProps = FormSectionOwnProps &
	Omit<ComponentProps<"section">, keyof FormSectionOwnProps>;

/** A group of form fields with a heading and optional explanation. */
export function FormSection({
	title,
	help,
	action,
	children,
	...props
}: FormSectionProps) {
	return (
		<section
			{...props}
			data-slot="form-section"
			className="flex flex-col gap-3"
		>
			<div className="flex items-start gap-3">
				<div className="flex min-w-0 flex-1 flex-col gap-0.5">
					<h3 className="text-body font-semibold text-foreground">{title}</h3>
					{help && (
						<p className="text-label text-tertiary-foreground">{help}</p>
					)}
				</div>
				{action}
			</div>
			{children}
		</section>
	);
}
