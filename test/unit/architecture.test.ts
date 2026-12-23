import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

it('keeps src/core free of VS Code imports', () => {
  const files = readdirSync('src/core', { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.ts'));
  expect(files.length).toBeGreaterThan(5);
  for (const file of files) {
    expect(readFileSync(join('src/core', file), 'utf8'), file).not.toMatch(/from ['"](?:vscode|.*extension\/)/);
  }
});
