// The lazy half of the animated fixture: one element on a Hashi spring through motion/react, without a provider
import { motion } from "motion/react";

import { spring } from "@zenml/hashi/lib/motion";

export default function AnimatedSample() {
	return (
		<motion.div
			initial={{ x: 0 }}
			animate={{ x: 16 }}
			transition={spring.settle}
		/>
	);
}
