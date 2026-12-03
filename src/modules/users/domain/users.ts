export {
	type KitaruUser,
	userFromApiToDomain,
} from "@zenml/shared-kitaru/api/domain/user";

export type CreateUserDialogSuccess = {
	userId: string;
	activationToken: string;
	username: string;
};
