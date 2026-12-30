import { createFileRoute, redirect } from "@tanstack/react-router";

// The timeline was removed in favor of the single-page layout. Redirect permanently
// so old links and search results keep working.
export const Route = createFileRoute("/timeline")({
	beforeLoad: () => {
		throw redirect({ to: "/", statusCode: 301 });
	},
});
