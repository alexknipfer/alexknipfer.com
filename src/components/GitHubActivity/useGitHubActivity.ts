import { queryOptions, useQuery } from "@tanstack/react-query";

import { getGitHubActivity } from "#/lib/github/github.functions";

export const gitHubActivityQueryOptions = queryOptions({
	queryKey: ["github-activity"],
	queryFn: () => getGitHubActivity(),
	staleTime: 30 * 60_000,
	gcTime: 60 * 60_000,
	refetchOnWindowFocus: false,
	retry: false,
});

export function useGitHubActivity() {
	const { data, isPending, isError } = useQuery(gitHubActivityQueryOptions);

	return { activity: data ?? null, isLoading: isPending, isError };
}
