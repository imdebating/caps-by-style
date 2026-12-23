import * as vscode from 'vscode';
import { supportedLanguageIds } from '../core/extractors';
import { ADD_IGNORED_WORD_COMMAND, TitleCaseActionProvider } from './codeActions';
import { previewSelection, transformSelection } from './commands';
import { addIgnoredWord, type IgnoreListTarget } from './config';
import { HeadingLinter } from './linter';

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('capsByStyle.transformSelection', transformSelection),
    vscode.commands.registerCommand('capsByStyle.previewSelection', previewSelection),
    vscode.commands.registerCommand(ADD_IGNORED_WORD_COMMAND, async (word: string, target: IgnoreListTarget) => {
      try {
        await addIgnoredWord(word, target);
      } catch (error) {
        void vscode.window.showErrorMessage(`Could not update the ignore list: ${String(error)}`);
      }
    }),
    vscode.languages.registerCodeActionsProvider(
      supportedLanguageIds().map((language) => ({ language })),
      new TitleCaseActionProvider(),
      { providedCodeActionKinds: TitleCaseActionProvider.providedCodeActionKinds },
    ),
    new HeadingLinter(),
  );
}

export function deactivate(): void {
  // Resources are released through context.subscriptions.
}
