import { createFileRoute, redirect } from "@tanstack/react-router";

// Experience now lives on the home page. Redirect permanently so old links keep working.
export const Route = createFileRoute("/experience")({
	beforeLoad: () => {
		throw redirect({ to: "/", statusCode: 301 });
	},
});
