import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";

import { DrawerFooter } from "./DrawerFooter";

const onDelete = fn();

function DeleteButton({ children }: { children: string }) {
	return (
		<Button
			type="button"
			variant="link"
			onClick={onDelete}
			className="h-auto rounded-sm p-0 text-body text-destructive-text active:scale-100 has-[>svg]:px-0"
		>
			{children}
		</Button>
	);
}

const meta = {
	title: "Components/DrawerFooter",
	component: DrawerFooter,
	decorators: [
		(Story) => (
			<div className="w-[440px] bg-card">
				<Story />
			</div>
		),
	],
	args: { children: <DeleteButton>Delete team</DeleteButton> },
} satisfies Meta<typeof DrawerFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Delete team" }));
		await expect(onDelete).toHaveBeenCalled();
	},
};

export const WithActions: Story = {
	render: () => (
		<DrawerFooter>
			<DeleteButton>Delete service account</DeleteButton>
			<span className="grow" />
			<Button type="button" variant="outline">
				Close
			</Button>
		</DrawerFooter>
	),
};

export const KaizenDelete: Story = {
	render: () => (
		<div data-crop="footer" className="w-[440px] bg-card">
			<DrawerFooter>
				<DeleteButton>Delete team</DeleteButton>
			</DrawerFooter>
		</div>
	),
};
