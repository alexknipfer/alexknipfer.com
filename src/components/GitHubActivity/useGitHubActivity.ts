import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";

import { getGitHubActivity } from "#/lib/github/github.functions";

export const gitHubActivityQueryOptions = queryOptions({
	queryKey: ["github-activity"],
	queryFn: () => getGitHubActivity(),
	// Server and client both warm this from the loader; 30 minutes of freshness
	// keeps hydration from firing a duplicate read.
	staleTime: 30 * 60_000,
	gcTime: 60 * 60_000,
	refetchOnWindowFocus: false,
	retry: false,
});

export function useGitHubActivity() {
	return useSuspenseQuery(gitHubActivityQueryOptions);
}
