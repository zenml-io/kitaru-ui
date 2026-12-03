import type { ReactNode } from "react";
import { Avatar, AvatarFallback } from "@zenml/hashi/primitives/avatar";
import { Button } from "@zenml/hashi/primitives/button";
import { initials } from "../domain/initials";

type Props = {
	name: string;
	email: string | null | undefined;
	onChangePassword: () => void;
};

function Row({ label, children }: { label: string; children: ReactNode }) {
	return (
		<div className="flex min-h-14 flex-col items-start gap-2 border-b border-muted px-5 py-3 last:border-b-0 @2xl:flex-row @2xl:items-center @2xl:gap-6">
			<span className="w-36 shrink-0 text-body text-foreground">{label}</span>
			{children}
		</div>
	);
}

/** The account's read-only rows; the password is the one thing it changes. */
export function ProfileCard({ name, email, onChangePassword }: Props) {
	return (
		<div className="flex w-full max-w-190 flex-col overflow-hidden rounded-(--menu-radius) border border-border">
			<Row label="Avatar">
				<Avatar size="lg">
					<AvatarFallback tint={0}>{initials(name)}</AvatarFallback>
				</Avatar>
			</Row>
			<Row label="Username">
				<span className="min-w-0 font-mono text-body break-all text-foreground">
					{name}
				</span>
			</Row>
			<Row label="Email">
				<span className="min-w-0 text-body break-all text-muted-foreground-text">
					{email || "—"}
				</span>
			</Row>
			<Row label="Password">
				<div className="flex w-full flex-1 items-center justify-between gap-3">
					<span aria-hidden className="text-body text-muted-foreground-text">
						••••••••
					</span>
					<Button variant="outline" size="sm" onClick={onChangePassword}>
						Change password
					</Button>
				</div>
			</Row>
		</div>
	);
}
