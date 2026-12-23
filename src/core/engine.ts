import { createTermMatcher, tokenize, type TermMatcher } from './tokenizer';
import type {
  HeadingExtractor,
  HeadingFinding,
  ProtectedRange,
  StyleRule,
  TextChange,
  Token,
  TransformOptions,
  TransformResult,
} from './types';

/** Documents longer than this are not linted automatically. */
export const MAX_LINT_LENGTH = 50_000;

const ENTITY = /(&[^;\s]+;)/;
const CONTRACTION_SUFFIX = /(?:['’]|&[^;\s]+;)(?:s|t|re|ll|ve|d|m)$/i;

const isWordLike = (token: Token): boolean => token.kind === 'word' || token.kind === 'term' || token.kind === 'opaque';

function minorWords(rule: StyleRule): Set<string> {
  const max = rule.minorWordMaxLength ?? Infinity;
  const words = new Set([
    ...rule.articles,
    ...[...rule.conjunctions, ...rule.subordinatingConjunctions, ...rule.prepositions].filter((word) => word.length <= max),
  ]);
  if (rule.lowercaseInfinitiveTo) {
    words.add('to');
  }
  return words;
}

const lists = (table: Record<string, string[]>, particle: string, verb: string): boolean =>
  Object.hasOwn(table, particle) && table[particle].includes(verb);

/** True for the particle in "Set Up" and "Set It Up". */
function isPhrasalParticle(tokens: readonly Token[], index: number, particle: string, rule: StyleRule): boolean {
  const wordBefore = (position: number): string | undefined =>
    tokens[position - 1]?.kind === 'space' && tokens[position - 2]?.kind === 'word'
      ? tokens[position - 2].text.toLowerCase()
      : undefined;
  const previous = wordBefore(index);
  if (previous === undefined) {
    return false;
  }
  if (lists(rule.phrasalVerbs, particle, previous)) {
    return true;
  }
  const verb = rule.particleObjects.includes(previous) ? wordBefore(index - 2) : undefined;
  return (
    verb !== undefined && lists(rule.phrasalVerbs, particle, verb) && !lists(rule.inseparableParticles, particle, verb)
  );
}

/** True for "Past" in "The Past Year", where the word is not a preposition. */
function isAfterArticle(tokens: readonly Token[], index: number, word: string, rule: StyleRule): boolean {
  return (
    rule.notPrepositionAfterArticle.includes(word) &&
    tokens[index - 1]?.kind === 'space' &&
    tokens[index - 2]?.kind === 'word' &&
    rule.articles.includes(tokens[index - 2].text.toLowerCase())
  );
}

/** Applies `change` to text while leaving HTML entities untouched. */
function mapText(word: string, change: (part: string) => string): string {
  return word.split(ENTITY).map((part) => (ENTITY.test(part) ? part : change(part))).join('');
}

function capitalize(word: string, language: string): string {
  const lower = mapText(word, (part) => part.toLocaleLowerCase(language));
  const [first = ''] = lower;
  return first === '&' ? lower : first.toLocaleUpperCase(language) + lower.slice(first.length);
}

/** True for casing such as "NASA" or "GitOps" that a title-case pass would damage. */
function hasInternalCapital(word: string): boolean {
  const base = word.replace(CONTRACTION_SUFFIX, '');
  const letters = base.split(ENTITY).filter((part) => !ENTITY.test(part)).join('');
  return /^.+\p{Lu}/u.test(letters);
}

function isAllCapsTitle(tokens: readonly Token[]): boolean {
  const words = tokens.filter((token) => token.kind === 'word' && /\p{L}/u.test(token.text));
  return words.length > 1 && words.every((token) => !/\p{Ll}/u.test(token.text.split(ENTITY).filter((p) => !ENTITY.test(p)).join('')));
}

function transformTitle(
  text: string,
  offset: number,
  rule: StyleRule,
  minor: ReadonlySet<string>,
  matcher: TermMatcher | undefined,
  ranges: readonly ProtectedRange[],
): TextChange[] {
  const tokens = tokenize(text, rule, matcher, ranges);
  const allCaps = isAllCapsTitle(tokens);
  const lastWord = tokens.findLastIndex(isWordLike);
  const changes: TextChange[] = [];
  let startsTitle = rule.capitalizeFirstWord;

  tokens.forEach((token, index) => {
    if (token.kind === 'delimiter') {
      startsTitle = true;
      return;
    }
    if (!isWordLike(token)) {
      return;
    }
    const isFirst = startsTitle;
    startsTitle = false;
    if (token.kind === 'opaque') {
      return;
    }

    let replacement: string;
    if (token.kind === 'term') {
      replacement = token.canonical ?? token.text;
    } else {
      const lower = mapText(token.text, (part) => part.toLocaleLowerCase(rule.language));
      const joinedBefore = tokens[index - 1]?.kind === 'hyphen';
      const joinedAfter = tokens[index + 1]?.kind === 'hyphen';
      const isMajorPart =
        (joinedAfter && !joinedBefore) ||
        (joinedBefore && !joinedAfter && rule.hyphenRule === 'both') ||
        ((joinedBefore || joinedAfter) && rule.subordinatingConjunctions.includes(lower));
      const forced =
        isFirst ||
        (rule.capitalizeLastWord && index === lastWord) ||
        isMajorPart ||
        isAfterArticle(tokens, index, lower, rule) ||
        isPhrasalParticle(tokens, index, lower, rule);

      if (/^\p{N}/u.test(token.text)) {
        replacement = token.text;
      } else if (minor.has(lower) && !forced) {
        replacement = lower;
      } else if (!allCaps && !minor.has(lower) && hasInternalCapital(token.text)) {
        replacement = token.text;
      } else {
        replacement = capitalize(token.text, rule.language);
      }
    }
    if (replacement !== token.text) {
      changes.push({ start: offset + token.start, end: offset + token.end, original: token.text, replacement });
    }
  });
  return changes;
}

export function applyChanges(text: string, changes: readonly TextChange[]): string {
  let result = '';
  let position = 0;
  for (const change of changes) {
    result += text.slice(position, change.start) + change.replacement;
    position = change.end;
  }
  return result + text.slice(position);
}

export function toTitleCase(text: string, options: TransformOptions): TransformResult {
  const { rule, ignoreTerms = [], protectedRanges = [], lineMode = 'separate' } = options;
  const matcher = createTermMatcher(ignoreTerms);
  const minor = minorWords(rule);
  const changes: TextChange[] = [];
  const lines = lineMode === 'joined' ? [text] : text.split(/(?<=\n)/);
  let offset = 0;

  for (const line of lines) {
    const end = offset + line.length;
    const start = offset;
    const ranges = protectedRanges
      .filter((range) => range.start < end && range.end > start)
      .map((range) => ({
        ...range,
        start: Math.max(range.start - start, 0),
        end: Math.min(range.end, end) - start,
      }));
    changes.push(...transformTitle(line, start, rule, minor, matcher, ranges));
    offset = end;
  }
  return { text: applyChanges(text, changes), changes };
}

/** Returns one finding for each heading that does not match the style. */
export function checkHeadings(
  documentText: string,
  extractor: HeadingExtractor,
  options: Pick<TransformOptions, 'rule' | 'ignoreTerms'>,
): HeadingFinding[] {
  if (documentText.length > MAX_LINT_LENGTH) {
    return [];
  }
  return extractor.extract(documentText).flatMap((heading) => {
    const result = toTitleCase(heading.text, {
      ...options,
      protectedRanges: heading.protectedRanges,
      lineMode: 'joined',
    });
    return result.changes.length === 0
      ? []
      : [{ start: heading.start, end: heading.end, original: heading.text, expected: result.text, changes: result.changes }];
  });
}
