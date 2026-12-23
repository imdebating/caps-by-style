import type { ProtectedRange, StyleRule, Token, TokenKind } from './types';

const APOSTROPHE = "(?:['’]|&(?:apos|rsquo|#39|#8217|#x27|#x2019);)";
const LETTER_ENTITY = '&[A-Za-z]+(?:acute|grave|circ|uml|tilde|cedil|ring|slash);';

/** Entities that sit inside a word, such as the apostrophe in "don&#39;t". */
export const IN_WORD_ENTITY = new RegExp(`^(?:${APOSTROPHE}|${LETTER_ENTITY})$`, 'i');

const WORD_PART = `(?:[\\p{L}\\p{N}\\p{M}]|${LETTER_ENTITY})`;
const WORD = new RegExp(`${WORD_PART}+(?:${APOSTROPHE}${WORD_PART}+)*`, 'uy');
const DASH_ENTITY = /^&(?:mdash|#8212|#x2014);$/i;

/** Text that is recognizably code or an address, not prose. Bounded repeats keep scanning linear. */
const CODE_LIKE: readonly RegExp[] = [
  /[a-z][a-z0-9+.-]{0,30}:\/\/[^\s<>)\]]+/iuy,
  /[\p{L}\p{N}._%+-]{1,64}@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/uy,
  /@[\p{L}\p{N}-]+(?:\/[\p{L}\p{N}._-]+)?/uy,
  /--[\p{L}\p{N}][\p{L}\p{N}-]*/uy,
  /(?:~|\.{1,2})?\/[\p{L}\p{N}._-]+(?:\/[\p{L}\p{N}._-]*)*(?:\?[\p{L}\p{N}_.-]+=[^\s<>)\]]*)?/uy,
  /\.[\p{L}][\p{L}\p{N}_-]*(?:\.[\p{L}\p{N}_-]+)*/uy,
  /(?:\p{L}\.){2,}/uy,
  /[\p{L}\p{N}][\p{L}\p{N}_-]{0,64}(?:\.[\p{L}\p{N}_-]{0,64}[\p{L}\p{N}])+(?:\(\))?/uy,
  /[\p{L}\p{N}]+(?:_+[\p{L}\p{N}]+)+(?:\(\))?/uy,
  /[\p{L}\p{N}]+\(\)/uy,
  /v\d+(?![\p{L}\p{N}])/uy,
  // "v." in case names. Capital "V." may be an initial, and "VS" may be Visual Studio, so both stay as typed.
  /v\.(?=\s)/uy,
  /VS(?![\p{L}\p{N}\p{M}_])/uy,
];

const WORD_CHAR = /[\p{L}\p{N}\p{M}_]/u;
const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

export interface TermMatcher {
  pattern: RegExp;
  exact: ReadonlySet<string>;
  canonical: ReadonlyMap<string, string>;
}

const normalizeTerm = (value: string): string => value.replace(/\s+/g, ' ').toLowerCase();

export function createTermMatcher(terms: readonly string[]): TermMatcher | undefined {
  if (terms.length === 0) {
    return undefined;
  }
  const canonical = new Map(terms.map((term) => [normalizeTerm(term), term]));
  const alternatives = [...canonical.values()]
    .sort((a, b) => b.length - a.length)
    .map((term) => term.split(/\s+/).map(escapeRegExp).join('\\s+'));
  return {
    pattern: new RegExp(`(${alternatives.join('|')})(?:${APOSTROPHE}\\p{L}+)?(?![\\p{L}\\p{N}\\p{M}_]|\\.[\\p{L}\\p{N}]|://|@\\p{L})`, 'iuy'),
    exact: new Set(terms),
    canonical,
  };
}

function compileDelimiter(delimiter: string): RegExp {
  if (delimiter === ':') {
    return /:(?=[^\p{L}\p{N}:/\\]|$)/uy;
  }
  if (delimiter === '.') {
    return /(?<!\.)\.(?=[*_"'”’)\]]*\s)/uy;
  }
  if (delimiter === '?' || delimiter === '!') {
    return new RegExp(`(?<=\\S)[${delimiter}](?=[?!]*\\s)`, 'uy');
  }
  return new RegExp(escapeRegExp(delimiter).replace(/ /g, '\\s+'), 'uy');
}

function matchAt(pattern: RegExp, text: string, index: number): RegExpExecArray | null {
  pattern.lastIndex = index;
  return pattern.exec(text);
}

function canonicalFor(match: RegExpExecArray, matcher: TermMatcher): string {
  const found = match[1];
  const suffix = match[0].slice(found.length);
  if (matcher.exact.has(found)) {
    return match[0];
  }
  const words = (matcher.canonical.get(normalizeTerm(found)) ?? found).split(/\s+/);
  // Keep the document's own whitespace inside multi-word terms.
  let next = 0;
  return found.replace(/\S+/g, () => words[next++]) + suffix;
}

export function tokenize(
  text: string,
  rule: StyleRule,
  matcher?: TermMatcher,
  protectedRanges: readonly ProtectedRange[] = [],
): Token[] {
  const tokens: Token[] = [];
  const delimiters = rule.subtitleDelimiters.map((value) => ({ value, pattern: compileDelimiter(value) }));
  const ranges = [...protectedRanges].sort((a, b) => a.start - b.start);
  let rangeIndex = 0;
  let index = 0;

  const push = (kind: TokenKind, length: number, canonical?: string): void => {
    const end = index + length;
    tokens.push({ kind, start: index, end, text: text.slice(index, end), canonical });
    index = end;
  };

  const section = /^[\s#>*+-]*(?:\d+(?:\.\d+)+\.?|\d+[.)])(?=\s)/.exec(text);
  if (section && (ranges.length === 0 || ranges[0].start >= section[0].length)) {
    push('other', section[0].length);
  }

  while (index < text.length) {
    while (rangeIndex < ranges.length && ranges[rangeIndex].end <= index) {
      rangeIndex++;
    }
    const range = ranges[rangeIndex];
    if (range && range.start <= index) {
      const raw = text.slice(index, range.end);
      push(DASH_ENTITY.test(raw) ? 'delimiter' : range.countsAsWord ? 'opaque' : 'markup', range.end - index);
      continue;
    }
    // A match may not run into the next protected range.
    const limit = range ? range.start : text.length;
    const fits = (match: RegExpExecArray | null): match is RegExpExecArray =>
      match !== null && match[0].length > 0 && index + match[0].length <= limit;

    const delimiter = delimiters.find(({ value, pattern }) => {
      if (!fits(matchAt(pattern, text, index))) {
        return false;
      }
      const previous = tokens[tokens.length - 1];
      return !(value === '.' && previous && rule.abbreviations.includes(previous.text.toLowerCase()));
    });
    if (delimiter) {
      push('delimiter', (matchAt(delimiter.pattern, text, index) as RegExpExecArray)[0].length);
      continue;
    }

    const before = index > 0 ? text[index - 1] : '';
    if (!WORD_CHAR.test(before)) {
      const term = matcher ? matchAt(matcher.pattern, text, index) : null;
      if (matcher && fits(term)) {
        push('term', term[0].length, canonicalFor(term, matcher));
        continue;
      }
      const code = CODE_LIKE.map((pattern) => matchAt(pattern, text, index)).find(fits);
      if (code) {
        push('opaque', code[0].length);
        continue;
      }
    }

    const word = matchAt(WORD, text, index);
    if (fits(word)) {
      push('word', word[0].length);
      continue;
    }
    const space = matchAt(/\s+/y, text, index);
    if (fits(space)) {
      push('space', space[0].length);
      continue;
    }
    if (/[-\u2010\u2011]/.test(text[index]) && WORD_CHAR.test(before) && WORD_CHAR.test(text[index + 1] ?? '')) {
      push('hyphen', 1);
      continue;
    }
    push('other', (text.codePointAt(index) as number) > 0xffff ? 2 : 1);
  }
  return tokens;
}
