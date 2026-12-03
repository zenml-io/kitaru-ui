import type { ReactNode } from "react";

type Props = {
	ipAddress: string | null;
	os: string | null;
	hostname: string | null;
	/** The trust choice and Authorize */
	children: ReactNode;
};

export function DeviceAuthorizeCard({
	ipAddress,
	os,
	hostname,
	children,
}: Props) {
	const hasFacts = Boolean(ipAddress || os || hostname);
	return (
		<div className="flex flex-col gap-5">
			<h1 className="text-h20 text-foreground">Authorize a new device</h1>
			<div className="flex flex-col gap-2">
				<p className="text-label text-muted-foreground-text">
					You are logging in from a new device.
				</p>
				{hasFacts && (
					<dl className="divide-y rounded-lg border">
						{ipAddress && (
							<Fact label="IP address" mono>
								{ipAddress}
							</Fact>
						)}
						{os && <Fact label="OS">{os}</Fact>}
						{hostname && (
							<Fact label="Hostname" mono>
								{hostname}
							</Fact>
						)}
					</dl>
				)}
			</div>
			{children}
		</div>
	);
}

function Fact({
	label,
	mono,
	children,
}: {
	label: string;
	mono?: boolean;
	children: ReactNode;
}) {
	return (
		<div className="grid grid-cols-[6.5rem_1fr] items-center gap-3 px-3 py-2 text-label">
			<dt className="text-muted-foreground-text">{label}</dt>
			<dd
				className={
					mono
						? "truncate font-mono text-foreground"
						: "truncate text-foreground"
				}
			>
				{children}
			</dd>
		</div>
	);
}
