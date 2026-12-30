import { createMiddleware } from "@tanstack/react-start";

import { createGitHubApiClient } from "#/lib/github/github.server";
import { createSpotifyApiClient } from "#/lib/spotify/spotify.server";

export const spotifyClientMiddleware = createMiddleware({
	type: "function",
}).server(async ({ next }) => {
	const spotifyClient = await createSpotifyApiClient();

	return next({
		context: {
			spotifyClient,
		},
	});
});

export const githubClientMiddleware = createMiddleware({
	type: "function",
}).server(async ({ next }) => {
	const githubClient = createGitHubApiClient();

	return next({
		context: {
			githubClient,
		},
	});
});
