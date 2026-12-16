# domco

## 5.2.4

### Patch Changes

- c5050f2: `nodeListener` cancels a response body it won't send, so the stream and whatever feeds it are released: when the client disconnected before the app or `onError` answered, or when Node rejects a response header. Over HTTP/2, `request.signal` now aborts when the client closes the stream; before, Node's `finish` event on a reset stream was taken to mean the response was sent.

## 5.2.3

### Patch Changes

- 53d933f: chore: include `CHANGELOG.md` in the published package

## 5.2.2

### Patch Changes

- 7973b0c: fix: `nodeListener` no longer resets HTTP/2 responses before their headers are sent

  Since 5.2.1, a bodiless response returned without awaiting anything, such as a redirect from a GET, reached HTTP/2 clients as a reset stream with no response. `nodeListener` now closes the stream only after the response has been sent, as Node does, and only when the client may still be sending a request body.

## 5.2.1

### Patch Changes

- d2e3760: docs: serve the dev server over HTTPS with a trusted certificate
- d2e3760: fix: `nodeListener` no longer passes the status message to HTTP/2 responses

  HTTP/2 has no status message, and Node logged "UnsupportedWarning: Status message is not supported by HTTP/2" when one was passed.

- d2e3760: fix: `nodeListener` finishes HTTP/2 responses when the request body is left unread

  With Node's HTTP/2 compatibility API, such as Vite's HTTPS dev server or `http2.createSecureServer(nodeListener(app.fetch))`, a response sent before the app read the whole request body, for example a `413` decided from `Content-Length`, never finished. The client kept the stream open waiting to finish its upload. Once the response is complete, `nodeListener` now closes the stream with `NO_ERROR`, which tells the client to stop sending the body.

## 5.2.0

### Minor Changes

- 1897fe1: Pass the client's IP address to `fetch` as the second argument, `{ ip?: string }`, exported as the `FetchInfo` type. The IP is never read from a header the client can set: the dev and preview servers and `nodeListener` pass the socket's remote address. Behind a proxy you trust, set the new `ipHeader` option of `nodeListener` to the header the proxy sets, and the last address in it is used.

### Patch Changes

- 1897fe1: Load the project's `.env` files for the build's mode into `process.env` before importing the server entry to read its prerender paths, without overwriting variables that are already set. Apps that check environment variables as they load no longer fail to import during a local build that has a `.env` file. When the import still fails, the error now explains that domco imports the app during the build and that nothing was prerendered.
- 837dc9a: Build the server with the same mode and config file as the client build. `vite build --mode staging` or `vite build --config vite.custom.ts` previously built the server in production mode with the default config file.

## 5.1.0

### Minor Changes

- f3a9ba2: Add a `trustForwardedProto` option to `nodeListener`. When enabled, the `Request` URL uses the protocol from the `X-Forwarded-Proto` header, for apps behind a trusted proxy that ends TLS. By default the header is ignored and the protocol still comes from the socket.

## 5.0.4

### Patch Changes

- 1e2b9e3: Discover page, script, and style build entries with one client source-tree walk.
- 1e2b9e3: Look up development scripts and styles within their requested route directory instead of rescanning the client tree.
- f9e8998: Reduce build filesystem work by removing redundant existence checks, skipping missing optional copy sources, and limiting generated-page cleanup to the page output subtree.
- 1e2b9e3: Resolve production manifest entries with direct lookups, single-flight manifest loading, cached chunks, and parallel import processing.
- 1e2b9e3: Harden the Node listener request and response lifecycle by aborting disconnected requests, rejecting interrupted body reads, skipping response streams for `HEAD` requests, and routing conversion failures through the listener error handling.
- 1e2b9e3: Use one shared page watcher while preserving reloads for `+page.html` changes.

## 5.0.3

### Patch Changes

- 758b0eb: Update dependencies and project templates for TypeScript 7.

## 5.0.2

### Patch Changes

- f927d99: fix: include port on secure localhost
  - Fixes issue where port was being left on on local HTTPS connection

## 5.0.1

### Patch Changes

- 13837a3: fix: skip headers that start with : for https support in listener

## 5.0.0

### Major Changes

- d8ff775: refactor!: output file names have been updated to better match the names of the entry points.

  Instead of prefixing each script with `_script/`, each entry point name is suffixed with `_page`, `_script`, or `_style`. This makes it easier to identify the original file.

  For example, `/client/react/+script.tsx` now will be output as `/client/_immutable/react_script.hash.js`, while `/client/react/+style.css` outputs to `/client/_immutable/assets/react_style.hash.css`.

  Root entry points directly in `/client/` are no longer renamed to `main`, they simply start with the suffix.

- d8ff775: feat!: drop support for vite@6, add support for vite@8

  BREAKING CHANGE: This plugin no longer supports Vite 6.
  The supported Vite peer dependency range is now ^7.0.0 || ^8.0.0.
  Vite 8 support has been tested against the beta release.

### Minor Changes

- d8ff775: feat: add support for `+style.css` entry points - easily configure a `css` entry point and import the tags/href on the server.

  [See full documentation here](https://domco.robino.dev/tutorial#%2Bstyle)

- d8ff775: perf: use plugin hook filters for faster builds

## 4.5.2

### Patch Changes

- 53703ca: fix: hotUpdate return empty array to skip vite validation

## 4.5.1

### Patch Changes

- 6a4e9b0: Update logs

## 4.5.0

### Minor Changes

- 2f211c3: feat: Emit and handle server assets.

  domco now sets Vite [`config.build.emitAssets`](https://vite.dev/config/build-options.html#build-emitassets) to `true` by default, and will copy the emitted assets during the `ssr` build `dist/client/_immutable` to serve.

  If you have set `emitAssets` to `true` in your projects Vite config separately, it can now be removed. You no longer need to serve the separate assets directory for ssr in addition to `dist/client/_immutable`. All assets should now be contained in `dist/client/_immutable` regardless of the build they are utilized in.

## 4.4.1

### Patch Changes

- b8c6791: fix: fixes issue with `getChunks` where lazy imports could cause infinte loops

## 4.4.0

### Minor Changes

- f71576f: feat: Run prerender in a child process and exit the process after prerendering.

  Before, if a user's server had a long running process that doesn't end after prerendering, then the build would hang. Now a child process is used for prerendering and exits whe complete.

## 4.3.1

### Patch Changes

- bde0b45: patch: Optional adapter entry - adapters can now pass `null` as the entry to use default `/dist/server/app.js` build as the entry point.

  This change enables the use of [default fetch export](https://vercel.com/docs/functions/functions-api-reference?framework=other&language=ts#fetch-web-standard) for Vercel adapter. The function no longer requires the use of domco's `nodeListener` in production code to convert the user's web standard handler into a Node compatible handler---Vercel server bundles will be a bit smaller now.

## 4.3.0

### Minor Changes

- d02ed4a: feat: Add additional manifest information to `client:page` and `client:script` virtual modules.

  ### Page chunk

  In addition to the transformed `html`, you can now import the `chunk` information for the linked JS entry point to a page.

  ```ts
  import { chunk } from "client:page";

  chunk.src; // manifest information for the linked assets
  chunk.tags; // resource tags (already inside the `html`)
  ```

  This holds the same data `client:script` provides but for the HTML entry:

  ```ts
  import { src, tags } from "client:script";
  ```

  ### Additional source properties

  `chunk.src` now contains additional properties:
  - `src`: Source file path
  - `file`: Final hashed file path (same as `src.module[0]`)
  - `assets`: For example, a font path you can use to add a `preload` link
  - `dynamic`: Nested `Chunk[]` that contains the same information for each dynamic import

## 4.2.0

### Minor Changes

- 20a91af: feat: Adds `onStreamError` to the node listener to handle errors that occur during streaming.

  This keeps the dev server alive when an error occurs during a stream, and provides a way to run cleanup or telemetry during stream errors.

## 4.1.8

### Patch Changes

- e06df82: fix: Properly handle backpressure in nodejs streams.

## 4.1.7

### Patch Changes

- 2026118: fix: Set `highWaterMark: Infinity` on Vite client inject stream to let downstream streams determine limits.

## 4.1.6

### Patch Changes

- f0c5947: chore: internal refactors

## 4.1.5

### Patch Changes

- 5a70917: chore: support Vite v7

## 4.1.4

### Patch Changes

- 7be5824: chore: Publish declaration maps and source for TypeScript go to definition.

## 4.1.3

### Patch Changes

- a39cebd: fix: catch errors during adapter run

## 4.1.2

### Patch Changes

- ba741ed: fix: catch prerendering import error so build does not fail

## 4.1.1

### Patch Changes

- bf78350: export extra file util fns

## 4.1.0

### Minor Changes

- b1ec7f2: feat: export `src` paths from `client:script` module

  If you don't need the entire HTML tag string and would like to just get the paths for a client js entry point, you can now import the `src` and get correct asset paths in development and production.

  ```ts
  import { src } from "client:script";

  // The following contain the `src` paths for each of the resources
  // required for the entry script.
  src.modules;
  src.preload;
  src.styles;
  ```

## 4.0.0

### Major Changes

- 9c86ff0: Drop support for vite 5.
- 9c86ff0: Update server exports.

  SSR entry filename - `+func` has been renamed to `+app`.

  Instead of exporting a `handler`, you must now export a `default` object with a `fetch` method. This aligns domco with Bun, Deno, and Cloudflare's APIs.

  ```ts
  // src/server/+app
  import type { App } from "domco";

  export default {
  	fetch(req) {
  		return new Response("Hello world");
  	},
  } satisfies App;
  ```

  The `prerender` export has also moved within the `default` export.

  ```ts
  // src/server/+app
  export default {
  	fetch(req) {
  		return new Response("Hello world");
  	},
  	prerender: ["/", "/paths..."],
  };
  ```

## 3.0.2

### Patch Changes

- 4f30877: fix: TypeError for undefined entries occuring on first dev run

## 3.0.1

### Patch Changes

- f75a50e: update `nodeListener`

## 3.0.0

### Major Changes

- 51ccc90: Creates separate adapter packages for each adapter. These changes reduces the size of the core package and ensures users only install what is needed.

  If you are using an adapter, install the corresponding package `@domcojs/...`. For example, to install the Vercel adapter and update the import statements in your `vite.config` file:

  ```bash
  npm i -D @domcojs/vercel
  ```

  ```diff
  - import { adapter } from "domco/adapter/vercel";
  + import { adapter } from "@domcojs/vercel";
  ```

- 1611dc5: Moves `Injector` to a separate package - `@robino/html`

  This change reduces the size of the core package, not all users need this helper.

  If you are using the `Injector` class, install the `@robino/html` package and update your import statements accordingly.

  ```bash
  npm i @robino/html
  ```

  ```diff
  - import { Injector } from "domco/injector";
  + import { Injector } from "@robino/html";
  ```

## 2.3.0

### Minor Changes

- 8428e9a: feat: [Injector] adds `main` method to inject into the `main` element. A single `TagDescriptor` can now be provided instead of an array into injection methods.

## 2.2.2

### Patch Changes

- f545aa5: fix: sets `envDir` to cwd by default

## 2.2.1

### Patch Changes

- ef5ff15: Vite 6 maintenance
  - Fixes auto-reload for SSR only HTML responses - see [issue](https://github.com/vitejs/vite/issues/19114)
  - `create-domco` template defaults to use v6.
  - Updates project dependencies

## 2.2.0

### Minor Changes

- 5088e8d: HTML `Injector`

  Easily manipulate HTML on the server with the `Injector` helper.
  - Stabilizes the HTML `Injector` helper
  - Adds `Injector` tests

  ```ts
  import { Injector } from "domco/injector";

  const injector = new Injector(
  	`<!doctype html><html><body><!-- comment --></body></html>`,
  );

  injector
  	// Set or change the title
  	.title("My Title")
  	// pass a TagDescriptor
  	.head([{ name: "script", attrs: { type: "module", src: "./script.js" } }])
  	// pass a string of text
  	.body("Prepended to the body! ", "prepend")
  	// replace comments
  	.comment("comment", "My comment")
  	// stringify HTML
  	.toString();
  ```

  Produces the following HTML.

  ```html
  <!doctype html>
  <html>
  	<head>
  		<title>My Title</title>
  		<script type="module" src="./script.js"></script>
  	</head>
  	<body>
  		Prepended to the body! My comment
  	</body>
  </html>
  ```

## 2.1.5

### Patch Changes

- 9605fe3: `prerender` export can now be a function that returns an array or set of paths to prerender like in react-router v7. This makes it easier to prerender programmatically without having to create another function.

  ```ts
  // src/server/+func.ts
  import type { Prerender } from "domco";

  // prerender can still be a value, for example:
  export const prerender: Prerender = ["/prerender"];
  export const prerender: Prerender = new Set(["/prerender"]);

  // now prerender can also be a function, for example:
  export const prerender: Prerender = () => ["/prerender"];
  export const prerender: Prerender = async () => new Set(["/prerender"]);
  ```

## 2.1.4

### Patch Changes

- 8c59699: `prerender` export can now be a `Set` in addition to being an `Array`

## 2.1.3

### Patch Changes

- f106fac: Use `name` in the output filename instead of as a directory for easier debugging in production dev tools. Now the name will show up in the network tab instead of just the hash.

  Example:

  `dist/client/_immutable/name/hash.js` is now `dist/client/_immutable/name.hash.js`

## 2.1.2

### Patch Changes

- d84a2c8: Inject vite client into all html responses for better dev experience. Now will refresh even when there is only html returned from a response.

## 2.1.1

### Patch Changes

- e783a67: clean up empty directories after prerendering

## 2.1.0

### Minor Changes

- 3ac7c4b: Adds support for prerendering any file instead of just `html`. See [docs](https://domco.robino.dev/tutorial#prerender)

## 2.0.1

### Patch Changes

- 8f9be00: Include Vite 6 as peer dependency to support when released - tested with beta
- 135fda4: Improves build logs

## 2.0.0

### Major Changes

- 371d3f7: Renames `+app` to `+func`

  If you are using a UI framework with domco it's nice to have an `app` directory that can be imported on the server and client that holds the components of your application. Having the server entry point named `+app` made the function of the module less clear. This change renames the `+app` entry point to `+func`. There are no other breaking changes.

## 1.0.0

### Major Changes

- 344d88a: v1.0.0

  ## Stable API

  Settled on an API and scope for the project.

  domco follows semantic versioning, so there will no longer be breaking changes between minor versions now that the project is v1.

  ## Breaking changes

  None from v0.13, if upgrading from a lower version [see the changelog](https://github.com/rossrobino/domco/blob/main/packages/domco/CHANGELOG.md) or consult the [documentation](https://domco.robino.dev) for details.

## 0.13.3

### Patch Changes

- f498a79: fix: tags import chunks not found error
  - Preloads modules that are imported into entry points in case of manual chunks are used.

## 0.13.2

### Patch Changes

- 74f1827: fix: windows entry point paths

## 0.13.1

### Patch Changes

- f915105: fix: reference on `DomcoConfig` and export `MaybePromise`

## 0.13.0

### Minor Changes

- d50685c: Server framework agnostic

  This project had a lot of overlap with HonoX, HonoX should be the default if you are wanting all of the features Hono provides like client components. This update removes the dependency on Hono and making the library framework agnostic. Hono can still be easily used with domco (see below).

  This makes domco have no dependencies other than Vite. You can now build your app with vanilla JS without any external libraries. You can now use any server framework like Hono that provides a function that handles a web `Request` and returns a `Response`. This update also simplifies domco's API and refactors much of the codebase to make it smaller and builds faster.

  ## Overview of Changes
  - `+server` renamed to `+app`
  - `+client` renamed to `+script`
  - Instead of exporting the `app` as the default export, you now must export `app.fetch` as a named `handler` export.
  - Removes `page`, `client`, and `server` context variables.
  - `page` is replaced with the `client:page` virtual module.
  - `script` is replaced with the `client:script` virtual module.
  - The `server` context variable is removed. This is better handled by the user - perhaps with libraries like `ofetch`.
  - The `tags` imported from `client:script` are now just strings, so you'll need to pass them through `hono/html` - `raw` function to pass them into a JSX template if you were using them directly in Hono.
  - Multiple `+server` entry points are removed in favor of just one `src/server/+app` entry. Note this is located within `src/server/` now instead of directly in `src/`.
  - Removes `+setup` - since domco no longer mounts routes, user can control the entire lifecycle through the `handler`.
  - Removes default immutable headers - leave to adapters instead.
  - Import `handler` from `dist/server/app.js` instead of the `createApp` export.
  - Script entry points are no longer automatically injected into pages in the same directory.
  - Static pages must be prerendered, nothing from `src/client/` is included in the app if not imported into the server entry.
  - d.ts changes - instead of adding the context variable map, you now just need to add types for the virtual modules from `domco/env`.

  ```ts
  /// <reference types="vite/client" />
  /// <reference types="domco/env" />
  ```

  ## Examples

  ### Vanilla

  ```ts
  import { html } from "client:page";
  import type { Handler } from "domco";

  export const handler: Handler = (req) => {
  	const { pathname } = new URL(req.url);

  	if (pathname === "/") {
  		return new Response(html, { headers: { "Content-Type": "text/html" } });
  	}

  	return new Response("Not found", { status: 404 });
  };
  ```

  ### Hono - Migrate from 0.12

  ```ts
  // src/server/+app.ts
  import { html } from "client:page";
  import { Hono } from "hono";

  const app = new Hono();

  app.use((c) => c.html(html));

  export const handler = app.fetch;
  ```

## 0.12.0

### Minor Changes

- d52d692: Adds `deno deploy` adapter

## 0.11.0

### Minor Changes

- aa4e711: Adds the ability paths to `CreateAppMiddleware`.
  - This is breaking if you are using a custom setup and passing middleware into `createApp`, you now need to specify the `path` in addition to the `handler` passed in. [See example here](https://domco.robino.dev/deploy#example)

## 0.10.0

### Minor Changes

- 07901b2: Adds request listener in place of `@hono/node-server`.
  - This change removes the last remaining dependency for the project other than `vite` and `hono`.
  - Removes `serveStatic` option for `createApp`, use `middleware` instead, see [example](https://domco.robino.dev/deploy#example).

## 0.9.1

### Patch Changes

- 01cdb56: Adds image optimization support for vercel adapter

## 0.9.0

### Minor Changes

- 0f66169: Adds cloudflare adapter.

## 0.8.1

### Patch Changes

- ec46a54: Removes `esbuild` from deps. Dependencies are now bundled during SSR build by default to be compatible with `"webworker"` target.
- ec46a54: stop using node:util `styleText` because it doesn't work in Bun yet, still experimental. Moves engines back to node 20.

## 0.8.0

### Minor Changes

- 418af75: remove node/bun adapter, better to let user configure.
- f9e5cd4: add supported node versions `>= 20.12.0`

### Patch Changes

- 418af75: Remove defu dependency, only used in a couple places where Object.assign works instead
- f9e5cd4: Replace picocolors with built in node `styleText`

## 0.7.0

### Minor Changes

- dea2596: Removes node default build, adds node adapter instead.

  ```js
  import { adapter } from "domco/adapter/node";
  ```

- 66bd2f8: Adds bun adapter

### Patch Changes

- da8740b: Use `configureServer` and add `vite preview` script instead of running node.
- 7370e01: import `process` from "node:process" instead of global
- 7370e01: exports `createAppDev` from "domco/app/dev"

## 0.6.3

### Patch Changes

- 41af98a: Bump dependencies

## 0.6.2

### Patch Changes

- 78a62e5: fix logging output for prerendering /index.html
- 78a62e5: throw error for 404 during prerendering

## 0.6.1

### Patch Changes

- fix: throw errors if prerender paths do not start with /
