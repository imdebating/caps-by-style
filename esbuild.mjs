import { mkdirSync, rmSync } from 'node:fs';
import { build } from 'esbuild';

const production = process.argv.includes('--production');
const tests = process.argv.includes('--tests');
const shared = { bundle: true, format: 'cjs', platform: 'node', target: 'node20', logLevel: 'info' };

if (tests) {
  await build({
    ...shared,
    entryPoints: ['test/integration/extension.test.ts'],
    outdir: 'out/test',
    external: ['vscode', 'mocha'],
    sourcemap: true,
  });
  // The tests write Workspace settings, so they start from an empty folder.
  rmSync('out/workspace', { recursive: true, force: true });
  mkdirSync('out/workspace', { recursive: true });
} else {
  rmSync('dist', { recursive: true, force: true });
  await build({
    ...shared,
    entryPoints: ['src/extension/extension.ts'],
    outfile: 'dist/extension.js',
    external: ['vscode'],
    minify: production,
    sourcemap: !production,
  });
}
