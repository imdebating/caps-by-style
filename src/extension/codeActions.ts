import * as vscode from 'vscode';
import { readConfig, type IgnoreListTarget } from './config';
import { DIAGNOSTIC_SOURCE, findHeadingIssues, rangeOf } from './linter';

export const ADD_IGNORED_WORD_COMMAND = 'capsByStyle.addIgnoredWord';

export class TitleCaseActionProvider implements vscode.CodeActionProvider {
  static readonly providedCodeActionKinds = [vscode.CodeActionKind.QuickFix];

  provideCodeActions(
    document: vscode.TextDocument,
    _range: vscode.Range,
    context: vscode.CodeActionContext,
  ): vscode.CodeAction[] {
    const diagnostics = context.diagnostics.filter((diagnostic) => diagnostic.source === DIAGNOSTIC_SOURCE);
    if (diagnostics.length === 0) {
      return [];
    }
    const { label } = readConfig(document.uri).rule;
    // Recomputed so that a fix never uses text from before the latest edit.
    const issues = findHeadingIssues(document);

    return diagnostics.flatMap((diagnostic) => {
      const issue = issues.find((candidate) => rangeOf(document, candidate).isEqual(diagnostic.range));
      if (!issue) {
        return [];
      }
      const convert = new vscode.CodeAction(`Convert heading to ${label} title case`, vscode.CodeActionKind.QuickFix);
      convert.edit = new vscode.WorkspaceEdit();
      convert.edit.replace(document.uri, diagnostic.range, issue.expected);
      convert.diagnostics = [diagnostic];
      convert.isPreferred = true;

      const targets: IgnoreListTarget[] = vscode.workspace.workspaceFolders ? ['workspace', 'user'] : ['user'];
      const words = [...new Set(issue.changes.map((change) => change.original))];
      const ignore = words.flatMap((word) =>
        targets.map((target) => {
          const title = `Add '${word}' to caps-by-style ignore list (${target === 'user' ? 'User' : 'Workspace'})`;
          const action = new vscode.CodeAction(title, vscode.CodeActionKind.QuickFix);
          action.command = { command: ADD_IGNORED_WORD_COMMAND, title, arguments: [word, target] };
          action.diagnostics = [diagnostic];
          return action;
        }),
      );
      return [convert, ...ignore];
    });
  }
}
