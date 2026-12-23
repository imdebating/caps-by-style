import type { StyleRule } from '../types';

/**
 * The MLA Handbook is paywalled. Preposition handling is verified against the MLA
 * Style Center. Rules marked secondary are UNVERIFIED against the Handbook.
 */
export const mlaEn: StyleRule = {
  id: 'mla',
  language: 'en',
  label: 'MLA',
  sources: [
    {
      title: 'MLA Style Center, two-word prepositions in titles',
      edition: 'Online, accessed 2026-12-22',
      url: 'https://style.mla.org/two-word-prepositions-in-titles/',
      kind: 'primary',
      supports: 'Prepositions of any length are lowercase unless they start or end the title.',
    },
    {
      title: 'MLA Style Center, capitalization of titles',
      edition: 'Online, accessed 2026-12-22',
      url: 'https://style.mla.org/capitalization-of-titles/',
      kind: 'primary',
      supports: 'Headline-style capitalization for English titles.',
    },
    {
      title: 'Title Case Converter, title capitalization rules',
      edition: 'MLA Handbook, 9th ed., as reported by a secondary source',
      url: 'https://titlecaseconverter.com/rules/',
      kind: 'secondary',
      supports: 'Articles, coordinating conjunctions, infinitive "to", and hyphenated compounds.',
    },
  ],
  deviations: [
    'Rules for articles, conjunctions, infinitive "to", and compounds come from a secondary source and are unverified against the MLA Handbook.',
    'Words are matched without grammatical analysis, so a listed preposition used as an adverb, conjunction, or phrasal-verb particle ("Set up", "Before You Go") is lowercase.',
    'Multi-word prepositions are covered only where each word is listed. "According to" is covered; "other than" is not.',
    'The last element of a hyphenated compound is always capitalized ("Built-In"), although secondary sources lowercase prepositions there.',
    'Prefix exceptions such as "Co-operation" are not applied; both elements are capitalized.',
  ],
  articles: ['a', 'an', 'the'],
  conjunctions: ['and', 'but', 'for', 'nor', 'or', 'so', 'yet'],
  prepositions: [
    'aboard', 'about', 'above', 'according', 'across', 'after', 'against', 'along', 'alongside', 'amid', 'among',
    'around', 'as', 'at', 'before', 'behind', 'below', 'beneath', 'beside', 'besides', 'between', 'beyond', 'by',
    'concerning', 'despite', 'during', 'except', 'from', 'in', 'inside', 'into', 'of', 'off', 'on', 'onto',
    'outside', 'over', 'per', 'regarding', 'since', 'through', 'throughout', 'to', 'toward', 'towards', 'under',
    'underneath', 'until', 'up', 'upon', 'via', 'with', 'within', 'without',
  ],
  minorWordMaxLength: null,
  lowercaseInfinitiveTo: true,
  capitalizeFirstWord: true,
  capitalizeLastWord: true,
  subtitleDelimiters: [':', '—', ' - ', ' – '],
  abbreviations: [],
  hyphenRule: 'both',
  phrasalVerbs: {},
};
