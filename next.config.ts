import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

// Set by npm/pnpm when running package scripts (e.g. `pnpm build`). Avoid importing package.json here — that retriggers Turbopack NFT “whole project traced” warnings tied to next.config.
const version = process.env.npm_package_version ?? "dev";

// Turbopack refuses files outside the project root. `pnpm i18n:tools --local`
// links `node_modules/ai-i18n-tools` to a sibling checkout, so the dev server
// needs that checkout as an additional root. `--remote` installs a normal
// package inside `node_modules`, and this returns undefined.
function linkedAiI18nToolsRoot(): string | undefined {
  const projectRoot = process.cwd();
  const installedPath = path.join(projectRoot, "node_modules", "ai-i18n-tools");
  let realPath: string;
  try {
    realPath = fs.realpathSync(installedPath);
  } catch {
    return undefined;
  }

  const relative = path.relative(projectRoot, realPath);
  const outsideProject =
    relative === ".." ||
    relative.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relative);
  return outsideProject ? realPath : undefined;
}

const linkedAiI18nTools = linkedAiI18nToolsRoot();

const ourWebpack: NextConfig["webpack"] = (config, { isServer, webpack }) => {
  if (isServer) {
    config.externals.push("better-sqlite3", "@css-inline/css-inline");
  }

  config.watchOptions = {
    ...config.watchOptions,
    ignored: [
      "**/node_modules/**",
      "**/data/**",
      "**/.git/**",
      "**/.next/**",
    ],
    poll: 1000,
  };

  config.resolve = config.resolve || {};
  config.resolve.symlinks = false;

  config.module.rules.push({
    test: /\.node$/,
    use: "raw-loader",
  });

  config.resolve.fallback = {
    ...config.resolve.fallback,
    fs: false,
    path: false,
    crypto: false,
    child_process: false,
    stream: false,
    url: false,
  };
  config.resolve.alias = {
    ...config.resolve.alias,
    "node:crypto": false,
  };
  config.plugins = config.plugins || [];
  config.plugins.push(
    new webpack.NormalModuleReplacementPlugin(/^node:(.+)$/, (resource: { request: string }) => {
      resource.request = resource.request.replace(/^node:/, "");
    })
  );

  if (!isServer) {
    config.optimization = {
      ...config.optimization,
      splitChunks: {
        ...config.optimization?.splitChunks,
        chunks: "all",
        cacheGroups: {
          ...config.optimization?.splitChunks?.cacheGroups,
          vendor: {
            test: /[\\/]node_modules[\\/]/,
            name: "vendors",
            chunks: "all",
            priority: 10,
          },
          ui: {
            test: /[\\/]src[\\/]components[\\/]ui[\\/]/,
            name: "ui",
            chunks: "all",
            priority: 20,
          },
        },
      },
    };
  }

  config.ignoreWarnings = [
    ...(config.ignoreWarnings || []),
    {
      module: /react-datepicker/,
      message: /Critical dependency: the request of a dependency is an expression/,
    },
    {
      module: /@ts-morph\/common/,
      message: /Critical dependency: the request of a dependency is an expression/,
    },
  ];

  return config;
};

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["@css-inline/css-inline"],
  devIndicators: false,
  turbopack: {},
  experimental: {
    optimizePackageImports: ["@radix-ui/react-icons", "lucide-react"],
    // Proxy buffers every request body. Default is 10MB, which truncates
    // database restore uploads. 256MB covers a 200MB backup plus multipart framing.
    proxyClientMaxBodySize: "256mb",
    ...(linkedAiI18nTools
      ? {
          turbopackAdditionalRoots: {
            "ai-i18n-tools": { path: linkedAiI18nTools },
          },
        }
      : {}),
  },
  pageExtensions: ["ts", "tsx", "js", "jsx", "md", "mdx"],
  distDir: ".next",
  // Keep runtime-only paths out of the standalone trace. The glob key `*` is
  // intentional: Next applies these patterns to `next-server` only when the
  // key matches that name (`/*` does not). Excluding `.next/standalone` stops
  // the tracer from pulling `server.js` into a nested copy (ENOENT). Do NOT
  // exclude all of `.next` — that drops SSR runtime chunks. `data` is runtime
  // state. The node_modules globs drop build-only packages that NFT follows
  // through `next/dist/server/next` (webpack, SWC compiler natives, esbuild,
  // CSS minifiers). Keep `@swc/helpers`, `sharp`/`@img` (`next/image`),
  // `better-sqlite3` linux prebuilds (amd64 + arm64, gnu + musl), css-inline
  // Linux natives, and PostCSS. Route traces did not include `@types`, ESLint,
  // docs, or Playwright, so those are not excluded here.
  outputFileTracingExcludes: {
    "*": [
      "**/data/**",
      "**/.next/standalone/**",
      "**/node_modules/webpack/**",
      "**/node_modules/webpack-sources/**",
      "**/node_modules/minimizer-webpack-plugin/**",
      "**/node_modules/@swc/core/**",
      "**/node_modules/@swc/core-*/**",
      "**/node_modules/@swc/html/**",
      "**/node_modules/@swc/html-*/**",
      "**/node_modules/@esbuild/**",
      "**/node_modules/esbuild/**",
      "**/node_modules/terser/**",
      "**/node_modules/html-minifier-terser/**",
      "**/node_modules/svgo/**",
      "**/node_modules/csso/**",
      "**/node_modules/clean-css/**",
      "**/node_modules/css-tree/**",
      "**/node_modules/mdn-data/**",
      "**/node_modules/better-sqlite3/prebuilds/darwin-*",
      "**/node_modules/better-sqlite3/prebuilds/win32-*",
      "**/node_modules/@css-inline/css-inline-darwin-*/**",
      "**/node_modules/@css-inline/css-inline-win32-*/**",
      "**/node_modules/@css-inline/css-inline-android-*/**",
      "**/node_modules/@css-inline/css-inline-linux-arm-gnueabihf/**",
      "**/node_modules/@swc/helpers/src/**",
      "**/node_modules/@swc/helpers/scripts/**",
    ],
  },
  // Force the full `@swc/helpers` package (including its `esm/` build) into the
  // standalone output. Next's file tracing otherwise copies only the `cjs/`
  // variant, but the standalone `require-hook` resolves the ESM entry
  // (`esm/_interop_require_default.js`), crashing the container at startup.
  // Relies on `nodeLinker: hoisted` (pnpm-workspace.yaml) so the package lives
  // at top-level `node_modules`. See vercel/next.js#48017, #65636, #50072.
  // css-inline loads a platform `.node` binary through a dynamic require, so
  // keep the Linux gnu and musl packages for amd64 and arm64 in the trace.
  outputFileTracingIncludes: {
    "*": [
      "./node_modules/@swc/helpers/**/*",
      "./node_modules/@css-inline/css-inline/**/*",
      "./node_modules/@css-inline/css-inline-linux-x64-gnu/**/*",
      "./node_modules/@css-inline/css-inline-linux-x64-musl/**/*",
      "./node_modules/@css-inline/css-inline-linux-arm64-gnu/**/*",
      "./node_modules/@css-inline/css-inline-linux-arm64-musl/**/*",
    ],
  },
  // Next.js treats localhost and 127.0.0.1 as different origins. The default
  // allowlist includes localhost; 127.0.0.1 is needed when opening the app by IP.
  allowedDevOrigins: ["127.0.0.1", "192.168.1.20", "g5-server"],
  typescript: { ignoreBuildErrors: false },
  env: { NEXT_PUBLIC_APP_VERSION: version },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos", port: "", pathname: "/**" },
    ],
  },
  webpack: (config, options) => {
    ourWebpack?.(config, options);
    return config;
  },
};

export default nextConfig;
