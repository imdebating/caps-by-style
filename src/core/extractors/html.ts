import { IN_WORD_ENTITY } from '../tokenizer';
import type { HeadingExtractor, HeadingMatch, ProtectedRange } from '../types';

// Unclosed elements and comments run to the end of the text, which also keeps scanning linear.
const TAG = `</?[A-Za-z](?:"[^"]*"|'[^']*'|[^'"<>])*>`;
const CODE_ELEMENT = `<(code|kbd|samp|var)\\b(?:"[^"]*"|'[^']*'|[^'"<>])*>[\\s\\S]*?(?:</\\1\\s*>|$)`;
const ENTITY = '&(?:[A-Za-z][A-Za-z0-9]*|#\\d+|#[xX][0-9A-Fa-f]+);';
const SKIPPED = `<!--[\\s\\S]*?(?:-->|$)|<(script|style|textarea)\\b(?:"[^"]*"|'[^']*'|[^'"<>])*>[\\s\\S]*?(?:</\\1\\s*>|$)`;
const HEADING_OPEN = `<h([1-6])(?=[\\s>])(?:"[^"]*"|'[^']*'|[^'"<>])*>`;

export function findHtmlProtectedRanges(fragment: string): ProtectedRange[] {
  const ranges: ProtectedRange[] = [];
  for (const match of fragment.matchAll(new RegExp(`<!--[\\s\\S]*?(?:-->|$)|${CODE_ELEMENT}|${TAG}|${ENTITY}`, 'gi'))) {
    if (!IN_WORD_ENTITY.test(match[0])) {
      ranges.push({ start: match.index, end: match.index + match[0].length, countsAsWord: match[1] !== undefined });
    }
  }
  return ranges;
}

function extract(documentText: string): HeadingMatch[] {
  const headings: HeadingMatch[] = [];
  const scanner = new RegExp(`${SKIPPED}|${HEADING_OPEN}`, 'gi');
  const unclosedLevels = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = scanner.exec(documentText)) !== null) {
    if (match[2] === undefined || unclosedLevels.has(match[2])) {
      continue;
    }
    const contentStart = match.index + match[0].length;
    const close = new RegExp(`</h${match[2]}\\s*>`, 'gi');
    close.lastIndex = contentStart;
    const closing = close.exec(documentText);
    if (!closing) {
      unclosedLevels.add(match[2]);
      continue;
    }
    const content = documentText.slice(contentStart, closing.index);
    const text = content.trim();
    if (text.length > 0) {
      const start = contentStart + content.indexOf(text);
      headings.push({
        start,
        end: start + text.length,
        level: Number(match[2]),
        text,
        protectedRanges: findHtmlProtectedRanges(text),
      });
    }
    scanner.lastIndex = close.lastIndex;
  }
  return headings;
}

export const htmlExtractor: HeadingExtractor = {
  languageIds: ['html'],
  extract,
  findProtectedRanges: findHtmlProtectedRanges,
};
