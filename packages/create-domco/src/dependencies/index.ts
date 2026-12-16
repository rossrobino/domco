import { version } from "domco/version";

export const getDependencies = () => {
	return {
		domco: `${version.split(".").at(0)}.0.0`,
		typescript: "7.0.0",
		vite: "8.0.0",

		// framework
		hono: "5.0.0",
		ovr: "7.0.0",
		h3: "2.1.1",
		elysia: "1.0.0",
		elysiaHtml: "1.0.0",
		"mono-jsx": "0.9.0", // minor since pre v1
		remix: "3.0.0",

		// adapter
		cloudflare: "3.0.0",
		vercel: "3.0.0",

		// extras
		prettier: "3.0.0",
		prettierTailwind: "0.8.0", // minor since pre v1
		tailwind: "4.0.0",
	} as const;
};
