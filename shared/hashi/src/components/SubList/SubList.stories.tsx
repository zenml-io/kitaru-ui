import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { Avatar, AvatarFallback } from "@zenml/hashi/primitives/avatar";

import {
	SubList,
	SubListAddButton,
	SubListRemoveButton,
	SubListRow,
	SubListValue,
} from "./SubList";

const onAdd = fn();
const onRemove = fn();

const MEMBERS = [
	{ name: "Hamza Tahir", tint: 1 },
	{ name: "Jayesh Sharma", tint: 2 },
	{ name: "Maya Chen", tint: 3 },
] as const;

const ROLES = [
	{ scope: "prod", role: "Editor" },
	{ scope: "staging", role: "Admin" },
	{ scope: "prod / forecasting", role: "Project admin" },
] as const;

function Members({ onRemove }: { onRemove?: (name: string) => void }) {
	return MEMBERS.map((member) => (
		<SubListRow
			key={member.name}
			leading={
				<Avatar size="sm">
					<AvatarFallback tint={member.tint}>{member.name[0]}</AvatarFallback>
				</Avatar>
			}
			trailing={
				<SubListRemoveButton
					label={`Remove ${member.name}`}
					onClick={() => onRemove?.(member.name)}
				/>
			}
		>
			{member.name}
		</SubListRow>
	));
}

const meta = {
	title: "Components/SubList",
	component: SubList,
	decorators: [
		(Story) => (
			<div className="w-[400px] bg-card">
				<Story />
			</div>
		),
	],
	args: {
		label: "Members",
		action: <SubListAddButton onClick={onAdd}>Add member</SubListAddButton>,
		children: <Members onRemove={onRemove} />,
	},
} satisfies Meta<typeof SubList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Add member" }));
		await expect(onAdd).toHaveBeenCalled();
		await userEvent.click(
			canvas.getByRole("button", { name: "Remove Maya Chen" })
		);
		await expect(onRemove).toHaveBeenCalledWith("Maya Chen");
	},
};

export const WithValues: Story = {
	args: {
		label: "Roles",
		action: <SubListAddButton>Assign role</SubListAddButton>,
		children: ROLES.map(({ scope, role }) => (
			<SubListRow
				key={scope}
				trailing={
					<SubListValue aria-label={`Role for ${scope}`}>{role}</SubListValue>
				}
			>
				<span className="font-mono">{scope}</span>
			</SubListRow>
		)),
	},
};

export const Empty: Story = {
	args: {
		children: undefined,
		empty: (
			<p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-body text-muted-foreground">
				No members yet. Add one to share this team.
			</p>
		),
	},
};

export const Composed: Story = {
	render: () => (
		<div className="flex flex-col gap-6">
			<SubList
				label="Members"
				action={<SubListAddButton>Add member</SubListAddButton>}
			>
				<Members />
			</SubList>
			<SubList
				label="Roles"
				action={<SubListAddButton>Assign role</SubListAddButton>}
			>
				{ROLES.map(({ scope, role }) => (
					<SubListRow
						key={scope}
						trailing={
							<SubListValue aria-label={`Role for ${scope}`}>
								{role}
							</SubListValue>
						}
					>
						<span className="font-mono">{scope}</span>
					</SubListRow>
				))}
			</SubList>
		</div>
	),
};

export const KaizenMembers: Story = {
	render: () => (
		<div data-crop="members" className="w-[400px] bg-card">
			<SubList
				label="Members"
				action={<SubListAddButton>Add member</SubListAddButton>}
			>
				<Members />
			</SubList>
		</div>
	),
};

export const KaizenRoles: Story = {
	render: () => (
		<div data-crop="roles" className="w-[400px] bg-card">
			<SubList
				label="Roles"
				action={<SubListAddButton>Assign role</SubListAddButton>}
			>
				{ROLES.map(({ scope, role }) => (
					<SubListRow
						key={scope}
						trailing={
							<SubListValue aria-label={`Role for ${scope}`}>
								{role}
							</SubListValue>
						}
					>
						<span className="font-mono">{scope}</span>
					</SubListRow>
				))}
			</SubList>
		</div>
	),
};
