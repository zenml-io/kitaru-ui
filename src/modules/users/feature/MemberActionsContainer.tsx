import { MoreHorizontal } from "lucide-react";
import { useState } from "react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@zenml/hashi/primitives/dropdown-menu";
import { IconButton } from "@zenml/hashi/primitives/icon-button";
import type { KitaruUser } from "../domain/users";
import { DeactivateMemberAlertDialog } from "./DeactivateMemberAlertDialog";

type MemberActionsContainerProps = {
	member: KitaruUser;
};

export function MemberActionsContainer({
	member,
}: MemberActionsContainerProps) {
	const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
	const label = `More for ${member.name}`;

	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<IconButton
							icon={<MoreHorizontal />}
							label={label}
							variant="ghost"
							size="icon-sm"
						/>
					}
				/>
				<DropdownMenuContent align="end" className="w-44">
					<DropdownMenuItem
						variant="destructive"
						onClick={() => setIsDeactivateOpen(true)}
					>
						Deactivate account
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
			<DeactivateMemberAlertDialog
				member={member}
				open={isDeactivateOpen}
				onOpenChange={setIsDeactivateOpen}
			/>
		</>
	);
}
