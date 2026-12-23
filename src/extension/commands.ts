import * as vscode from 'vscode';
import { toTitleCase } from '../core/engine';
import { getExtractor } from '../core/extractors';
import { findMarkdownProtectedRanges } from '../core/extractors/markdown';
import { readConfig } from './config';

interface ProposedEdit {
  selection: vscode.Selection;
  original: string;
  proposed: string;
}

/** Returns undefined when nothing is selected. */
function proposeEdits(editor: vscode.TextEditor): ProposedEdit[] | undefined {
  const { document } = editor;
  const selections = editor.selections.filter((selection) => !selection.isEmpty);
  if (selections.length === 0) {
    return undefined;
  }
  const { rule, ignoreTerms } = readConfig(document.uri);
  const findProtectedRanges = getExtractor(document.languageId)?.findProtectedRanges ?? findMarkdownProtectedRanges;
  return selections
    .map((selection) => {
      const original = document.getText(selection);
      const protectedRanges = findProtectedRanges(original);
      return { selection, original, proposed: toTitleCase(original, { rule, ignoreTerms, protectedRanges }).text };
    })
    .filter(({ original, proposed }) => original !== proposed);
}

async function applyEdits(editor: vscode.TextEditor, edits: readonly ProposedEdit[]): Promise<void> {
  const applied = await editor.edit((builder) => {
    edits.forEach(({ selection, proposed }) => builder.replace(selection, proposed));
  });
  if (!applied) {
    void vscode.window.showWarningMessage('Caps by Style could not edit this document.');
  }
}

function getEdits(editor: vscode.TextEditor): ProposedEdit[] {
  const edits = proposeEdits(editor);
  if (!edits) {
    void vscode.window.showInformationMessage('Select the text to convert to title case.');
  } else if (edits.length === 0) {
    void vscode.window.showInformationMessage('The selected text already follows the active style.');
  }
  return edits ?? [];
}

export async function transformSelection(): Promise<void> {
  const editor = vscode.window.activeTextEditor;
  const edits = editor ? getEdits(editor) : [];
  if (editor && edits.length > 0) {
    await applyEdits(editor, edits);
  }
}

export async function previewSelection(): Promise<void> {
  const editor = vscode.window.activeTextEditor;
  const edits = editor ? getEdits(editor) : [];
  if (!editor || edits.length === 0) {
    return;
  }
  const { version } = editor.document;
  const singleLine = (text: string): string => text.replace(/\s*\r?\n\s*/g, ' ⏎ ');
  const picked = await vscode.window.showQuickPick(
    edits.map((edit) => ({
      label: `${singleLine(edit.original)} → ${singleLine(edit.proposed)}`,
      picked: true,
      edit,
    })),
    {
      canPickMany: true,
      title: 'Preview Title Case',
      placeHolder: 'Press Enter to apply the checked changes, or Escape to cancel',
    },
  );
  if (!picked || picked.length === 0) {
    return;
  }
  if (editor.document.version !== version) {
    void vscode.window.showWarningMessage('The document changed during the preview, so no changes were applied.');
    return;
  }
  await applyEdits(editor, picked.map((item) => item.edit));
}
