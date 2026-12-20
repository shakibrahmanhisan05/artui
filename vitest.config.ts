// Root Vitest: Convex function tests (qa/convex). Package suites keep their own configs.
import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { include: ['qa/convex/**/*.test.ts'], environment: 'node', server: { deps: { inline: ['convex-test'] } } } });
