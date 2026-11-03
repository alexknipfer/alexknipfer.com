import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import svgr from "vite-plugin-svgr";

const config = defineConfig({
	resolve: { tsconfigPaths: true },
	server: { host: "127.0.0.1", port: 3000 },
	preview: { host: "127.0.0.1" },
	plugins: [
		devtools(),
		nitro(),
		tailwindcss(),
		svgr(),
		tanstackStart(),
		viteReact(),
	],
});

export default config;
