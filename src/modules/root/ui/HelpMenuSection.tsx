import {
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
} from "@zenml/hashi/primitives/dropdown-menu";
import {
	SUPPORT_CHANNELS,
	type SupportChannelKey,
} from "@zenml/shared-kitaru/utils/support-links";
import {
	BookOpen,
	Bug,
	ExternalLink,
	Mail,
	MessagesSquare,
} from "lucide-react";

const ICONS: Record<SupportChannelKey, typeof BookOpen> = {
	docs: BookOpen,
	bug: Bug,
	slack: MessagesSquare,
	email: Mail,
};

/** The "Help" group of the user dropdown. OSS has no status page, so it lists
 * the four Kitaru channels only. Drop it inside a `DropdownMenuContent`. */
export function HelpMenuSection() {
	return (
		<DropdownMenuGroup>
			{/* Matches the THEME / LOGIN section headers above it. */}
			<DropdownMenuLabel className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
				Help
			</DropdownMenuLabel>
			{SUPPORT_CHANNELS.map((channel) => {
				const Icon = ICONS[channel.key];
				return (
					<DropdownMenuItem
						key={channel.key}
						render={
							<a
								href={channel.href}
								target={channel.external ? "_blank" : undefined}
								rel={channel.external ? "noopener noreferrer" : undefined}
							/>
						}
					>
						<Icon className="size-4" aria-hidden />
						{channel.label}
						{channel.external && (
							<ExternalLink className="ml-auto size-3" aria-hidden />
						)}
					</DropdownMenuItem>
				);
			})}
		</DropdownMenuGroup>
	);
}
