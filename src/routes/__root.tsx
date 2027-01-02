import { TanStackDevtools } from "@tanstack/react-devtools";
import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";

import { Footer } from "#/components/Footer";
import { Nav } from "#/components/Nav";
import { getNowPlaying } from "#/lib/spotify/spotify.functions";
import { THEME_INIT_SCRIPT, ThemeProvider } from "#/lib/theme";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content:
					"minimum-scale=1, initial-scale=1, width=device-width, shrink-to-fit=no, viewport-fit=cover",
			},
			{ name: "msapplication-TileColor", content: "#da532c" },
			{ name: "theme-color", content: "#18181b" },
			// The site ships its own light/dark themes; stop Dark Reader (and similar
			// extensions) from re-coloring it on top.
			{ name: "darkreader-lock" },
		],
		links: [
			{ rel: "stylesheet", href: appCss },
			{ rel: "shortcut icon", href: "/static/favicons/favicon.ico" },
			{
				rel: "apple-touch-icon",
				sizes: "180x180",
				href: "/static/favicons/apple-touch-icon.png",
			},
			{
				rel: "icon",
				type: "image/png",
				sizes: "32x32",
				href: "/static/favicons/favicon-32x32.png",
			},
			{
				rel: "icon",
				type: "image/png",
				sizes: "16x16",
				href: "/static/favicons/favicon-16x16.png",
			},
			{ rel: "manifest", href: "/static/favicons/site.webmanifest" },
			{
				rel: "mask-icon",
				href: "/static/favicons/safari-pinned-tab.svg",
				color: "#5bbad5",
			},
		],
	}),
	shellComponent: RootDocument,
	loader: () => ({
		// Not awaited: the footer renders its own placeholder while this resolves.
		// Failures fall back to "Not currently playing", as when Spotify is unconfigured.
		nowPlaying: getNowPlaying().catch(() => null),
	}),
});

function RootDocument({ children }: { children: React.ReactNode }) {
	const { nowPlaying } = Route.useLoaderData();

	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				{/* biome-ignore lint/security/noDangerouslySetInnerHtml: static theme bootstrap script, avoids flash of incorrect theme */}
				<script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
				<HeadContent />
			</head>
			<body className="min-h-screen bg-surface font-sans text-fg antialiased">
				<ThemeProvider>
					<Nav />
					<div className="isolate mx-auto flex min-h-screen w-full max-w-4xl flex-col border-line px-4 pt-14 sm:border-x sm:px-6 lg:px-8">
						<main className="flex-1 pb-16 sm:pb-24">{children}</main>
						<Footer nowPlaying={nowPlaying} />
					</div>
				</ThemeProvider>
				<Analytics />
				<SpeedInsights />
				<TanStackDevtools
					config={{ position: "bottom-right" }}
					plugins={[
						{
							name: "Tanstack Router",
							render: <TanStackRouterDevtoolsPanel />,
						},
					]}
				/>
				<Scripts />
			</body>
		</html>
	);
}
