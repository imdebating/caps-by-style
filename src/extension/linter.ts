import * as vscode from 'vscode';
import { checkHeadings } from '../core/engine';
import { getExtractor } from '../core/extractors';
import type { HeadingFinding } from '../core/types';
import { readConfig, SECTION } from './config';

export const DIAGNOSTIC_SOURCE = 'caps-by-style';
const DEBOUNCE_MS = 250;
/** Read-only copies of a document, such as the left side of a Git diff. */
const IGNORED_SCHEMES = new Set(['git', 'output']);

export function rangeOf(document: vscode.TextDocument, span: { start: number; end: number }): vscode.Range {
  return new vscode.Range(document.positionAt(span.start), document.positionAt(span.end));
}

export function findHeadingIssues(document: vscode.TextDocument): HeadingFinding[] {
  const extractor = getExtractor(document.languageId);
  const config = readConfig(document.uri);
  return extractor && config.lintingEnabled ? checkHeadings(document.getText(), extractor, config) : [];
}

export class HeadingLinter implements vscode.Disposable {
  private readonly diagnostics = vscode.languages.createDiagnosticCollection(DIAGNOSTIC_SOURCE);
  private readonly timers = new Map<string, NodeJS.Timeout>();
  private readonly subscriptions: vscode.Disposable[] = [];

  constructor() {
    this.subscriptions.push(
      this.diagnostics,
      vscode.workspace.onDidOpenTextDocument((document) => this.lint(document)),
      vscode.workspace.onDidChangeTextDocument(({ document }) => this.schedule(document)),
      vscode.workspace.onDidCloseTextDocument((document) => this.clear(document)),
      vscode.workspace.onDidChangeConfiguration((event) => {
        if (event.affectsConfiguration(SECTION)) {
          this.lintAll();
        }
      }),
    );
    this.lintAll();
  }

  private lintAll(): void {
    vscode.workspace.textDocuments.forEach((document) => this.lint(document));
  }

  private lint(document: vscode.TextDocument): void {
    this.cancel(document);
    if (!getExtractor(document.languageId) || IGNORED_SCHEMES.has(document.uri.scheme)) {
      return;
    }
    const { rule, severity } = readConfig(document.uri);
    this.diagnostics.set(
      document.uri,
      findHeadingIssues(document).map((issue) => {
        const diagnostic = new vscode.Diagnostic(
          rangeOf(document, issue),
          `Heading does not follow ${rule.label} title case. Expected: "${issue.expected}"`,
          severity,
        );
        diagnostic.source = DIAGNOSTIC_SOURCE;
        diagnostic.code = 'title-case';
        return diagnostic;
      }),
    );
  }

  private schedule(document: vscode.TextDocument): void {
    if (!getExtractor(document.languageId)) {
      return;
    }
    this.cancel(document);
    this.timers.set(document.uri.toString(), setTimeout(() => this.lint(document), DEBOUNCE_MS));
  }

  private cancel(document: vscode.TextDocument): void {
    const key = document.uri.toString();
    clearTimeout(this.timers.get(key));
    this.timers.delete(key);
  }

  private clear(document: vscode.TextDocument): void {
    this.cancel(document);
    this.diagnostics.delete(document.uri);
  }

  dispose(): void {
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers.clear();
    this.subscriptions.forEach((subscription) => subscription.dispose());
  }
}
