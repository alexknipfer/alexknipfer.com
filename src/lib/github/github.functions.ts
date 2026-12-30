import { createServerFn } from "@tanstack/react-start";

import { githubClientMiddleware } from "#/lib/middleware";

export const getGitHubActivity = createServerFn({ method: "GET" })
	.middleware([githubClientMiddleware])
	.handler(({ context }) => context.githubClient.getActivity());
