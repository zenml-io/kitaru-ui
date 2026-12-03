/** One letter per word of an account name, at most two, as the prototype's avatars show. */
export function initials(name: string) {
	return name
		.split(/[\s._-]+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part.charAt(0).toUpperCase())
		.join("");
}
