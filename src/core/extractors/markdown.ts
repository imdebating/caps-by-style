import type { HeadingExtractor, HeadingMatch, ProtectedRange } from '../types';
import { findHtmlProtectedRanges } from './html';

/** Images, link targets, reference labels, footnotes, emoji codes, and heading IDs. */
const MARKDOWN_MARKUP =
  /!\[[^\]\n]{0,1000}\]\([^)\n]{0,1000}\)|(?<=\])\([^)\n]{0,1000}\)|(?<=\])\[[^\]\n]{0,1000}\]|\[\^[^\]\n]+\]|(?<![\p{L}\p{N}:]):[a-z0-9_+-]+:|\{[#.][^}\n]*\}/gu;

function findCodeSpans(fragment: string): ProtectedRange[] {
  const ranges: ProtectedRange[] = [];
  const runs = [...fragment.matchAll(/`+/g)];
  for (let open = 0; open < runs.length; open++) {
    const close = runs.findIndex((run, index) => index > open && run[0].length === runs[open][0].length);
    if (close !== -1) {
      ranges.push({ start: runs[open].index, end: runs[close].index + runs[close][0].length, countsAsWord: true });
      open = close;
    }
  }
  return ranges;
}

export function findMarkdownProtectedRanges(fragment: string): ProtectedRange[] {
  const accepted = findCodeSpans(fragment);
  const add = (candidates: ProtectedRange[]): void => {
    for (const range of candidates) {
      if (accepted.every((other) => range.end <= other.start || range.start >= other.end)) {
        accepted.push(range);
      }
    }
  };
  add(
    [...fragment.matchAll(MARKDOWN_MARKUP)].map((match) => ({
      start: match.index,
      end: match.index + match[0].length,
      countsAsWord: false,
    })),
  );
  add(findHtmlProtectedRanges(fragment));
  return accepted.sort((a, b) => a.start - b.start);
}

interface Line {
  start: number;
  text: string;
}

function splitLines(documentText: string): Line[] {
  let start = 0;
  return documentText.split('\n').map((raw) => {
    const line = { start, text: raw.replace(/\r$/, '') };
    start += raw.length + 1;
    return line;
  });
}

/** Lines that end or cannot belong to a paragraph, so no setext heading spans them. */
const NOT_PARAGRAPH = /^(?: {4,}|\t| {0,3}(?:>|[-+*]\s|\d+[.)]\s|<|\|))/;

function extract(documentText: string): HeadingMatch[] {
  const headings: HeadingMatch[] = [];
  const lines = splitLines(documentText);
  let paragraph: Line[] = [];
  let index = 0;

  const add = (start: number, end: number, level: number): void => {
    const raw = documentText.slice(start, end);
    const text = raw.trim();
    if (text.length > 0) {
      const textStart = start + raw.indexOf(text);
      headings.push({
        start: textStart,
        end: textStart + text.length,
        level,
        text,
        protectedRanges: findMarkdownProtectedRanges(text),
      });
    }
  };

  if (/^---\s*$/.test(lines[0].text)) {
    const close = lines.findIndex((line, position) => position > 0 && /^(?:---|\.\.\.)\s*$/.test(line.text));
    index = close === -1 ? 0 : close + 1;
  }

  for (; index < lines.length; index++) {
    const { start, text } = lines[index];

    const fence = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(text);
    if (fence && !(fence[1][0] === '`' && fence[2].includes('`'))) {
      const closing = new RegExp(`^ {0,3}\\${fence[1][0]}{${fence[1].length},}\\s*$`);
      do {
        index++;
      } while (index < lines.length && !closing.test(lines[index].text));
      paragraph = [];
      continue;
    }

    if (/^ {0,3}<!--/.test(text)) {
      while (index < lines.length && !lines[index].text.includes('-->')) {
        index++;
      }
      paragraph = [];
      continue;
    }

    const atx = /^( {0,3}(#{1,6}))(?:[ \t]|$)/.exec(text);
    if (atx) {
      const body = text.slice(atx[1].length).replace(/[ \t]+#+[ \t]*$/, '');
      add(start + atx[1].length, start + atx[1].length + body.length, atx[2].length);
      paragraph = [];
      continue;
    }

    const underline = /^ {0,3}(=+|-+)[ \t]*$/.exec(text);
    if (underline && paragraph.length > 0) {
      const last = paragraph[paragraph.length - 1];
      add(paragraph[0].start, last.start + last.text.length, underline[1][0] === '=' ? 1 : 2);
      paragraph = [];
      continue;
    }

    if (/^ {0,3}([-*_])[ \t]*(?:\1[ \t]*){2,}$/.test(text)) {
      paragraph = [];
      continue;
    }

    if (text.trim() === '' || (paragraph.length === 0 && NOT_PARAGRAPH.test(text))) {
      paragraph = [];
      // Lazy continuation lines belong to the block that was just skipped.
      if (text.trim() !== '') {
        while (index + 1 < lines.length && lines[index + 1].text.trim() !== '' && !/^ {0,3}(?:#{1,6}[ \t]|`{3,}|~{3,}|[-=]+[ \t]*$)/.test(lines[index + 1].text)) {
          index++;
        }
      }
      continue;
    }
    paragraph.push(lines[index]);
  }
  return headings;
}

export const markdownExtractor: HeadingExtractor = {
  languageIds: ['markdown'],
  extract,
  findProtectedRanges: findMarkdownProtectedRanges,
};
