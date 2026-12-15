import { getDependencies } from "./dependencies/index.js";
import type { GetTemplateFileOptions } from "./index.js";
import app from "./template-files/app.js";
import manifest from "./template-files/package-json.js";
import { expect, test } from "vitest";

test.each(["js", "ts"])("ovr starter (%s)", async (lang) => {
	const options: GetTemplateFileOptions = {
		framework: "ovr",
		lang,
		adapter: null,
		dir: ".",
		projectName: "starter",
		pm: "npm",
		prettier: false,
		tailwind: false,
		dependencies: getDependencies(),
	};

	const [server] = await app(options);
	expect(server?.name).toBe(`src/server/+app.${lang}x`);
	expect(server?.content).toContain("@jsxImportSource ovr");
	expect(server?.content).toContain('Route.get("/").use(');
	expect(server?.content).toContain("Render.raw({ markup: script.tags })");
	expect((await manifest(options))[0]?.content).toContain('"ovr": "^7.0.0"');
});
