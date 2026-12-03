import { MoreHorizontal } from "lucide-react";
import { useState } from "react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@zenml/hashi/primitives/dropdown-menu";
import { IconButton } from "@zenml/hashi/primitives/icon-button";
import type { ApiKey } from "../domain/api-key";
import { DeleteApiKeyAlertDialogContainer } from "./DeleteApiKeyAlertDialogContainer";

type ApiKeyActionsContainerProps = {
	apiKey: ApiKey;
};

export function ApiKeyActionsContainer({
	apiKey,
}: ApiKeyActionsContainerProps) {
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<IconButton
							icon={<MoreHorizontal />}
							label={`More for ${apiKey.name}`}
							variant="ghost"
							size="icon-sm"
						/>
					}
				/>
				<DropdownMenuContent align="end" className="w-40">
					<DropdownMenuItem
						variant="destructive"
						onClick={() => setIsDeleteOpen(true)}
					>
						Delete
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
			<DeleteApiKeyAlertDialogContainer
				apiKey={apiKey}
				open={isDeleteOpen}
				onOpenChange={setIsDeleteOpen}
			/>
		</>
	);
}
