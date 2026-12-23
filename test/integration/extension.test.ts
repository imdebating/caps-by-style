import * as assert from 'node:assert/strict';
import * as vscode from 'vscode';

const EXTENSION_ID = 'imdebating.caps-by-style';
const SETTINGS = ['style', 'linting.enabled', 'linting.severity', 'useBuiltInIgnoreList', 'ignoreWords'];

const config = (): vscode.WorkspaceConfiguration => vscode.workspace.getConfiguration('capsByStyle');
const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor<T>(description: string, read: () => T | undefined | false | Promise<T | undefined | false>): Promise<T> {
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) {
    const value = await read();
    if (value) {
      return value;
    }
    await sleep(50);
  }
  throw new Error(`Timed out waiting for ${description}`);
}

async function open(content: string, language = 'plaintext'): Promise<vscode.TextEditor> {
  return vscode.window.showTextDocument(await vscode.workspace.openTextDocument({ content, language }));
}

function selectAll(editor: vscode.TextEditor): void {
  const { document } = editor;
  editor.selection = new vscode.Selection(new vscode.Position(0, 0), document.positionAt(document.getText().length));
}

const issues = (document: vscode.TextDocument): vscode.Diagnostic[] =>
  vscode.languages.getDiagnostics(document.uri).filter((diagnostic) => diagnostic.source === 'caps-by-style');

const waitForIssues = (document: vscode.TextDocument, count: number): Promise<vscode.Diagnostic[]> =>
  waitFor(`${count} diagnostics`, () => {
    const found = issues(document);
    return found.length === count && found;
  });

async function quickFixes(document: vscode.TextDocument, diagnostic: vscode.Diagnostic): Promise<vscode.CodeAction[]> {
  const actions = await vscode.commands.executeCommand<vscode.CodeAction[]>(
    'vscode.executeCodeActionProvider', document.uri, diagnostic.range, vscode.CodeActionKind.QuickFix.value,
  );
  return actions.filter((action) => /title case|caps-by-style/.test(action.title));
}

async function runFix(document: vscode.TextDocument, title: string): Promise<void> {
  // Diagnostics reach the main process shortly after the extension host reports them.
  const started = Date.now();
  let attempts = 0;
  const action = await waitFor(`Quick Fix: ${title}`, async () => {
    attempts += 1;
    return (await quickFixes(document, issues(document)[0])).find((candidate) => candidate.title === title);
  });
  if (attempts > 1) {
    console.log(`        Quick Fix available after ${attempts} requests, ${Date.now() - started} ms`);
  }
  if (action.edit) {
    assert.ok(await vscode.workspace.applyEdit(action.edit));
  }
  if (action.command) {
    await vscode.commands.executeCommand(action.command.command, ...(action.command.arguments ?? []));
  }
}

describe(`Caps by Style on VS Code ${vscode.version}`, () => {
  before(async () => {
    const extension = vscode.extensions.getExtension(EXTENSION_ID);
    assert.ok(extension);
    await extension.activate();
  });

  afterEach(async () => {
    for (const key of SETTINGS) {
      await config().update(key, undefined, vscode.ConfigurationTarget.Global);
      await config().update(key, undefined, vscode.ConfigurationTarget.Workspace);
    }
    await vscode.commands.executeCommand('workbench.action.revertAndCloseActiveEditor');
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
  });

  describe('transform command', () => {
    it('changes only the selections, in one undo step', async () => {
      const original = 'x the end of it x\nkeep this line\nof mice and men\nusing the api';
      const editor = await open(original);
      editor.selections = [
        new vscode.Selection(0, 2, 0, 15),
        new vscode.Selection(2, 0, 2, 15),
        new vscode.Selection(3, 13, 3, 0),
      ];
      await vscode.commands.executeCommand('capsByStyle.transformSelection');
      assert.equal(editor.document.getText(), 'x The End of It x\nkeep this line\nOf Mice and Men\nUsing the API');
      await vscode.commands.executeCommand('undo');
      assert.equal(editor.document.getText(), original);
    });

    it('treats each line of a multi-line selection as a title', async () => {
      const editor = await open('the start of it\nand the end');
      selectAll(editor);
      await vscode.commands.executeCommand('capsByStyle.transformSelection');
      assert.equal(editor.document.getText(), 'The Start of It\nAnd the End');
    });

    it('leaves the document alone without a selection', async () => {
      const editor = await open('the end');
      await vscode.commands.executeCommand('capsByStyle.transformSelection');
      assert.equal(editor.document.getText(), 'the end');
    });

    it('uses the configured style', async () => {
      await config().update('style', 'mla', vscode.ConfigurationTarget.Workspace);
      const editor = await open('a room with a view');
      selectAll(editor);
      await vscode.commands.executeCommand('capsByStyle.transformSelection');
      assert.equal(editor.document.getText(), 'A Room with a View');
    });
  });

  describe('preview command', () => {
    async function preview(closeCommand: string): Promise<[before: string, after: string]> {
      const editor = await open('the end of it');
      selectAll(editor);
      const running = vscode.commands.executeCommand('capsByStyle.previewSelection');
      await sleep(1_000);
      const before = editor.document.getText();
      await vscode.commands.executeCommand(closeCommand);
      await running;
      return [before, editor.document.getText()];
    }

    it('applies the change only after confirmation', async () => {
      assert.deepEqual(await preview('workbench.action.acceptSelectedQuickOpenItem'), ['the end of it', 'The End of It']);
    });

    it('changes nothing when cancelled', async () => {
      assert.deepEqual(await preview('workbench.action.closeQuickOpen'), ['the end of it', 'the end of it']);
    });
  });

  describe('linting and Quick Fixes', () => {
    for (const [language, content, fixed] of [
      ['markdown', '# the end of `the api`\n\nbody text\n', '# The End of `the api`\n\nbody text\n'],
      ['html', '<h1 class="a">the end of <code>x</code></h1>\n<p>body text</p>\n', '<h1 class="a">The End of <code>x</code></h1>\n<p>body text</p>\n'],
    ]) {
      it(`reports and fixes ${language} headings`, async () => {
        const { document } = await open(content, language);
        const [diagnostic] = await waitForIssues(document, 1);
        assert.equal(diagnostic.severity, vscode.DiagnosticSeverity.Information);
        assert.match(diagnostic.message, /The Canadian Style/);
        await runFix(document, 'Convert heading to The Canadian Style title case');
        assert.equal(document.getText(), fixed);
        await waitForIssues(document, 0);
      });
    }

    it('updates after an edit and after settings changes, without a reload', async () => {
      const editor = await open('# The End\n', 'markdown');
      await waitForIssues(editor.document, 0);
      await editor.edit((builder) => builder.insert(new vscode.Position(1, 0), '\n## a view with me\n'));
      await waitForIssues(editor.document, 1);
      await config().update('linting.severity', 'error', vscode.ConfigurationTarget.Workspace);
      await waitFor('error severity', () => issues(editor.document)[0]?.severity === vscode.DiagnosticSeverity.Error);
      await config().update('linting.enabled', false, vscode.ConfigurationTarget.Workspace);
      await waitForIssues(editor.document, 0);
    });

    it('skips documents over 50,000 characters', async () => {
      const { document } = await open(`# the end\n\n${'x'.repeat(50_000)}`, 'markdown');
      const small = await open('# the end\n', 'markdown');
      await waitForIssues(small.document, 1);
      await sleep(500);
      assert.equal(issues(document).length, 0);
    });

    for (const [label, target] of [['User', 'globalValue'], ['Workspace', 'workspaceValue']] as const) {
      it(`adds a word to the ${label} ignore list and clears the diagnostic`, async () => {
        const { document } = await open('# The frobnicate Guide\n', 'markdown');
        await waitForIssues(document, 1);
        await runFix(document, `Add 'frobnicate' to caps-by-style ignore list (${label})`);
        await waitForIssues(document, 0);
        assert.deepEqual(config().inspect<string[]>('ignoreWords')?.[target], ['frobnicate']);
      });
    }

    it('combines User and Workspace ignore lists', async () => {
      await config().update('ignoreWords', ['fooctl'], vscode.ConfigurationTarget.Global);
      await config().update('ignoreWords', ['barctl'], vscode.ConfigurationTarget.Workspace);
      const { document } = await open('# fooctl and barctl\n\n# bazctl\n', 'markdown');
      const [diagnostic] = await waitForIssues(document, 1);
      assert.equal(diagnostic.range.start.line, 2);
    });
  });

  it('compares output with the built-in Transform to Title Case', async () => {
    const rows: Record<string, string>[] = [];
    for (const [input, builtIn, canadian] of [
      ['a room with a view', 'A Room With A View', 'A Room With a View'],
      ['cats and dogs for the win', 'Cats And Dogs For The Win', 'Cats and Dogs for the Win'],
      ["don't stop", "Don't Stop", "Don't Stop"],
      ['self-report', 'Self-Report', 'Self-Report'],
      ['using kubectl with JavaScript API', 'Using Kubectl With Javascript Api', 'Using kubectl With JavaScript API'],
      ['élan vital', 'Élan Vital', 'Élan Vital'],
    ]) {
      const run = async (command: string): Promise<string> => {
        const editor = await open(input);
        selectAll(editor);
        await vscode.commands.executeCommand(command);
        return editor.document.getText();
      };
      const row = {
        input,
        builtIn: await run('editor.action.transformToTitlecase'),
        capsByStyle: await run('capsByStyle.transformSelection'),
      };
      rows.push(row);
      assert.deepEqual(row, { input, builtIn, capsByStyle: canadian });
    }
    console.table(rows);
  });
});
