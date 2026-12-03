import { useId, useState, type ReactNode, type RefObject } from "react";

import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@zenml/hashi/primitives/alert-dialog";
import { Button } from "@zenml/hashi/primitives/button";
import { Input } from "@zenml/hashi/primitives/input";

export interface TypedConfirmDialogProps {
	open: boolean;
	onOpenChange(open: boolean): void;
	title: ReactNode;
	description: ReactNode;
	/** What the person must type, character for character, to unlock the action. */
	name: string;
	confirmLabel: string;
	onConfirm(): void;
	cancelLabel?: string;
	/**
	 * For an action that takes a while: the confirm button's label while it runs. Given one, confirming leaves the
	 * dialog open, and the caller closes it when the request settles.
	 */
	pendingLabel?: ReactNode;
	/** The request is running: every control locks and the action shows `pendingLabel` */
	pending?: boolean;
	/** Shown between the description and the confirm field, e.g. a check the caller runs before the action */
	notice?: ReactNode;
	/** Keeps the action and Enter locked even once the name matches, e.g. while that check runs */
	locked?: boolean;
	/** The confirm button's look: `default` for an action that changes state but destroys nothing, like a promotion */
	confirmVariant?: "destructive" | "default";
	/** Where focus goes when the dialog closes, e.g. the control that opened it from a menu that is gone by then */
	finalFocus?: RefObject<HTMLElement | null>;
}

/** A confirm that stays locked until the person types `name`; destructive unless `confirmVariant` says otherwise. */
export function TypedConfirmDialog({
	open,
	onOpenChange,
	title,
	description,
	name,
	confirmLabel,
	onConfirm,
	cancelLabel = "Cancel",
	pendingLabel,
	pending = false,
	notice,
	locked = false,
	confirmVariant = "destructive",
	finalFocus,
}: TypedConfirmDialogProps) {
	return (
		<AlertDialog
			open={open}
			// A running request can't be dismissed halfway
			onOpenChange={(next) => (pending ? undefined : onOpenChange(next))}
		>
			<AlertDialogContent
				className="gap-0 overflow-clip p-0 [--dialog-max-width:30rem]"
				finalFocus={finalFocus}
			>
				<TypedConfirmBody
					title={title}
					description={description}
					name={name}
					confirmLabel={confirmLabel}
					cancelLabel={cancelLabel}
					onConfirm={onConfirm}
					onOpenChange={onOpenChange}
					pendingLabel={pendingLabel}
					pending={pending}
					notice={notice}
					locked={locked}
					confirmVariant={confirmVariant}
				/>
			</AlertDialogContent>
		</AlertDialog>
	);
}

type TypedConfirmBodyProps = Omit<
	TypedConfirmDialogProps,
	"open" | "finalFocus"
>;

// Mounted with the popup, so the typed text resets each time the dialog opens.
function TypedConfirmBody({
	title,
	description,
	name,
	confirmLabel,
	cancelLabel,
	onConfirm,
	onOpenChange,
	pendingLabel,
	pending,
	notice,
	locked,
	confirmVariant,
}: TypedConfirmBodyProps) {
	const inputId = useId();
	const [value, setValue] = useState("");
	const matches = value === name && !locked;
	const waits = pendingLabel !== undefined;

	return (
		<>
			<div className="flex flex-col gap-3 p-5">
				<AlertDialogHeader className="place-items-start text-left">
					<AlertDialogTitle className="text-balance">{title}</AlertDialogTitle>
					<AlertDialogDescription className="text-pretty">
						{description}
					</AlertDialogDescription>
				</AlertDialogHeader>
				{notice}
				<div className="flex flex-col gap-1">
					<label
						htmlFor={inputId}
						className="text-label font-medium text-muted-foreground"
					>
						Type {name} to confirm
					</label>
					<Input
						id={inputId}
						value={value}
						autoComplete="off"
						autoCapitalize="off"
						spellCheck={false}
						className="font-mono"
						disabled={pending}
						onChange={(event) => setValue(event.target.value)}
						onKeyDown={(event) => {
							if (event.key !== "Enter") return;
							event.preventDefault();
							if (!matches) return;
							onConfirm();
							if (!waits) onOpenChange(false);
						}}
					/>
				</div>
			</div>
			<AlertDialogFooter className="h-15 flex-row items-center justify-end gap-2 border-t border-muted bg-secondary px-5">
				<AlertDialogCancel disabled={pending}>{cancelLabel}</AlertDialogCancel>
				{waits ? (
					<Button
						variant={confirmVariant}
						disabled={!matches || pending}
						onClick={onConfirm}
					>
						{pending ? pendingLabel : confirmLabel}
					</Button>
				) : (
					<AlertDialogAction
						variant={confirmVariant}
						disabled={!matches}
						onClick={onConfirm}
					>
						{confirmLabel}
					</AlertDialogAction>
				)}
			</AlertDialogFooter>
		</>
	);
}
