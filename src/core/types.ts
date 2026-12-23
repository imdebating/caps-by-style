/** Half-open range `[start, end)` measured in UTF-16 code units. */
export interface TextRange {
  start: number;
  end: number;
}

/** Text that must never be modified. */
export interface ProtectedRange extends TextRange {
  /**
   * True when the span reads as a word in the title (a code span), so it can be
   * the first or last word. False for markup that is invisible to a reader.
   */
  countsAsWord: boolean;
}

/** "both" capitalizes the first and last element, and leaves inner minor words lowercase. */
export type HyphenRule = 'both';

export interface RuleSource {
  title: string;
  edition: string;
  url: string;
  kind: 'primary' | 'secondary';
  supports: string;
}

/** A style guide expressed as data. The engine contains no style-specific logic. */
export interface StyleRule {
  id: string;
  language: string;
  label: string;
  sources: RuleSource[];
  /** Known differences between this data and the published guide. */
  deviations: string[];
  articles: string[];
  /** Coordinating conjunctions. */
  conjunctions: string[];
  /** Lowercase in running title text, but capitalized inside a hyphenated compound. */
  subordinatingConjunctions: string[];
  prepositions: string[];
  /** Prepositions capitalized directly after an article, where they are nouns or adjectives ("The Past Year"). */
  notPrepositionAfterArticle: string[];
  /** Longest conjunction or preposition kept lowercase. Null means any length. */
  minorWordMaxLength: number | null;
  lowercaseInfinitiveTo: boolean;
  capitalizeFirstWord: boolean;
  capitalizeLastWord: boolean;
  /**
   * Text after which the next word is capitalized. A space matches any run of
   * whitespace. ":", ".", "?", and "!" only count when they end a word group.
   */
  subtitleDelimiters: string[];
  /** Abbreviations whose trailing period does not start a subtitle. */
  abbreviations: string[];
  hyphenRule: HyphenRule;
  /** Particle to verb forms. The particle is capitalized directly after one of them. */
  phrasalVerbs: Record<string, string[]>;
  /** Pronouns allowed between the verb and its particle. */
  particleObjects: string[];
  /** Particle to verb forms that are matched only when adjacent. */
  inseparableParticles: Record<string, string[]>;
}

export type TokenKind = 'word' | 'term' | 'opaque' | 'markup' | 'delimiter' | 'hyphen' | 'space' | 'other';

export interface Token extends TextRange {
  kind: TokenKind;
  text: string;
  /** Required casing, set only for ignore-list terms. */
  canonical?: string;
}

export interface TextChange extends TextRange {
  original: string;
  replacement: string;
}

export interface TransformResult {
  text: string;
  changes: TextChange[];
}

export interface TransformOptions {
  rule: StyleRule;
  ignoreTerms?: readonly string[];
  protectedRanges?: readonly ProtectedRange[];
  /** "separate" treats each line as a title. "joined" treats the text as one title. */
  lineMode?: 'separate' | 'joined';
}

export interface HeadingMatch extends TextRange {
  level: number;
  text: string;
  /** Offsets are relative to `text`. */
  protectedRanges: ProtectedRange[];
}

export interface HeadingExtractor {
  /** VS Code language identifiers handled by this extractor. */
  languageIds: string[];
  extract(documentText: string): HeadingMatch[];
  /** Finds markup in an arbitrary fragment, such as an editor selection. */
  findProtectedRanges(fragment: string): ProtectedRange[];
}

export interface HeadingFinding extends TextRange {
  original: string;
  expected: string;
  changes: TextChange[];
}
