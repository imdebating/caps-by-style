import { defineConfig } from '@vscode/test-cli';

const shared = {
  files: 'out/test/**/*.test.js',
  workspaceFolder: 'out/workspace',
  launchArgs: ['--disable-extensions'],
  mocha: { ui: 'bdd', timeout: 20_000 },
};

export default defineConfig([
  { ...shared, label: 'current', version: '1.151.1' },
  { ...shared, label: 'minimum', version: '1.90.0' },
]);
