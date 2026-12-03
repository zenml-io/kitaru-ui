import { useState } from "react";
import { useCurrentUser } from "../business-logic/use-current-user";
import { ProfileCard } from "../ui/ProfileCard";
import { ChangePasswordDialogContainer } from "./ChangePasswordDialogContainer";

export function UpdateCurrentUserPageContainer() {
	const { currentUserData: user } = useCurrentUser();
	const [changingPassword, setChangingPassword] = useState(false);

	return (
		<div className="@container flex flex-col gap-6">
			<div className="flex h-7 items-center">
				<h2 className="text-h20 font-medium text-foreground">Profile</h2>
			</div>
			{user ? (
				<>
					<ProfileCard
						name={user.name}
						email={user.email}
						onChangePassword={() => setChangingPassword(true)}
					/>
					{changingPassword && (
						<ChangePasswordDialogContainer
							accountId={user.id}
							onClose={() => setChangingPassword(false)}
						/>
					)}
				</>
			) : (
				<p className="text-body text-muted-foreground">
					This server does not sign anyone in, so there is no account to show
					here.
				</p>
			)}
		</div>
	);
}
