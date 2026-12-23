import * as vscode from 'vscode';
import { BUILT_IN_TERMS, mergeIgnoreTerms } from '../core/ignoreList';
import { DEFAULT_LANGUAGE, getRule } from '../core/rules';
import { canadianEn } from '../core/rules/canadian-en';
import type { StyleRule } from '../core/types';

export const SECTION = 'capsByStyle';
export type IgnoreListTarget = 'user' | 'workspace';

export interface ExtensionConfig {
  rule: StyleRule;
  ignoreTerms: string[];
  lintingEnabled: boolean;
  severity: vscode.DiagnosticSeverity;
}

const SEVERITIES: Record<string, vscode.DiagnosticSeverity> = {
  error: vscode.DiagnosticSeverity.Error,
  warning: vscode.DiagnosticSeverity.Warning,
  information: vscode.DiagnosticSeverity.Information,
  hint: vscode.DiagnosticSeverity.Hint,
};

const asWords = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];

export function readConfig(scope?: vscode.Uri): ExtensionConfig {
  const config = vscode.workspace.getConfiguration(SECTION, scope);
  // VS Code replaces arrays between scopes, so the union is built from each scope.
  const ignoreWords = config.inspect<string[]>('ignoreWords');
  return {
    rule: getRule(config.get('style', 'canadian'), config.get('language', DEFAULT_LANGUAGE)) ?? canadianEn,
    ignoreTerms: mergeIgnoreTerms(
      config.get('useBuiltInIgnoreList', true) ? BUILT_IN_TERMS : [],
      asWords(ignoreWords?.globalValue),
      asWords(ignoreWords?.workspaceValue),
      asWords(ignoreWords?.workspaceFolderValue),
    ),
    lintingEnabled: config.get('linting.enabled', true),
    severity: SEVERITIES[config.get('linting.severity', 'information')] ?? vscode.DiagnosticSeverity.Information,
  };
}

export async function addIgnoredWord(word: string, target: IgnoreListTarget): Promise<void> {
  const config = vscode.workspace.getConfiguration(SECTION);
  const inspected = config.inspect<string[]>('ignoreWords');
  const current = asWords(target === 'user' ? inspected?.globalValue : inspected?.workspaceValue);
  if (current.includes(word)) {
    return;
  }
  await config.update(
    'ignoreWords',
    [...current, word],
    target === 'user' ? vscode.ConfigurationTarget.Global : vscode.ConfigurationTarget.Workspace,
  );
}
