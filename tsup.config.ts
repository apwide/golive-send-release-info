import { defineConfig } from 'tsup'

// The action is self-contained: the workspace packages and all their dependencies
// are bundled into dist/index.js (committed, as required by GitHub Actions).
export default defineConfig({
  entry: ['packages/action/src/index.ts'],
  format: ['esm'],
  platform: 'node',
  target: 'node24',
  bundle: true,
  splitting: false,
  dts: false,
  clean: true,
  sourcemap: false,
  outDir: 'dist',
  noExternal: [/.*/],
  banner: {
    // some bundled dependencies are CommonJS and call require() on node built-ins
    js: "import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);"
  }
})
