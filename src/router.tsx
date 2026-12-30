import { QueryClient } from "@tanstack/react-query";
import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
	// One QueryClient per router so server requests never share cached data.
	const queryClient = new QueryClient();

	// No `scrollRestoration`: the site is a single route with hash anchors, so it
	// only restored the offset on reload — animating it because of the global
	// `scroll-behavior: smooth`. The browser's native reload restore is the
	// quieter default, and hash navigation still works on its own.
	const router = createTanStackRouter({
		routeTree,
		context: { queryClient },
		defaultPreload: "intent",
		defaultPreloadStaleTime: 0,
	});

	setupRouterSsrQueryIntegration({ router, queryClient });

	return router;
}

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof getRouter>;
	}
}
