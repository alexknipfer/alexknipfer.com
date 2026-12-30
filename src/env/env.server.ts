import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
	server: {
		// Optional: without them the footer shows "Not currently playing".
		SPOTIFY_CLIENT_ID: z.string().min(1).optional(),
		SPOTIFY_CLIENT_SECRET: z.string().min(1).optional(),
		SPOTIFY_REFRESH_TOKEN: z.string().min(1).optional(),
		// Optional: without it the GitHub section falls back to a link and only
		// unauthenticated requests (60/hour) are available. See README.
		GITHUB_TOKEN: z.string().min(1).optional(),
	},
	runtimeEnv: process.env,
	emptyStringAsUndefined: true,
});
