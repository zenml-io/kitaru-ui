import { useRouter } from "@tanstack/react-router";
import { MemberInviteLink } from "../ui/MemberInviteLink";

type CreateUserSuccessContainerProps = {
	userId: string;
	activationToken: string;
	onDone: () => void;
};

export function CreateUserSuccessContainer({
	userId,
	activationToken,
	onDone,
}: CreateUserSuccessContainerProps) {
	const router = useRouter();
	const activationLink = `${window.location.origin}${router.buildLocation({ to: "/activate-user", search: { user: userId, token: activationToken } }).publicHref}`;

	return <MemberInviteLink link={activationLink} onDone={onDone} />;
}
