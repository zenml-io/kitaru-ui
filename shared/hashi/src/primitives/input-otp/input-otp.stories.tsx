import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { InputOTP } from "./input-otp";

const meta: Meta<typeof InputOTP> = {
	title: "Primitives/InputOTP",
	component: InputOTP,
	parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof InputOTP>;

function InteractiveOTP({
	initial = "",
	invalid = false,
	disabled = false,
}: {
	initial?: string;
	invalid?: boolean;
	disabled?: boolean;
}) {
	const [value, setValue] = useState(initial);
	return (
		<div className="max-w-94">
			<InputOTP
				aria-label="Verification code"
				value={value}
				onChange={setValue}
				invalid={invalid}
				disabled={disabled}
			/>
		</div>
	);
}

export const Default: Story = {
	render: () => <InteractiveOTP />,
};

export const States: Story = {
	render: () => (
		<div className="flex max-w-94 flex-col gap-6">
			<InteractiveOTP initial="" />
			<InteractiveOTP initial="482" />
			<InteractiveOTP initial="482917" disabled />
			<div className="flex flex-col gap-2">
				<InteractiveOTP initial="482917" invalid />
				<p className="text-label text-destructive-text">
					Couldn’t verify that code. Try again or resend it.
				</p>
			</div>
		</div>
	),
};
