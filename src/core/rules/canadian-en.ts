import type { StyleRule } from '../types';
import { englishInseparableParticles, englishParticleObjects, englishPhrasalVerbs } from './phrasal-verbs-en';

/** Verified against the linked pages on 2026-12-22. */
export const canadianEn: StyleRule = {
  id: 'canadian',
  language: 'en',
  label: 'The Canadian Style',
  sources: [
    {
      title: 'Writing Tips Plus, "capitalization: headings"',
      edition: 'Online edition, accessed 2026-12-22',
      url: 'https://our-languages.canada.ca/writing-tips-plus/capitalization-headings',
      kind: 'primary',
      supports: 'First and last words, minor words under four letters, and phrasal-verb prepositions.',
    },
    {
      title: 'Writing Tips Plus, "capitalization: publications and works of art"',
      edition: 'Online edition, accessed 2026-12-22',
      url: 'https://our-languages.canada.ca/writing-tips-plus/capitalization-publications-and-works-of-art',
      kind: 'primary',
      supports: 'Capitalization after a period, colon, or dash, and of prepositions that help form another part of speech.',
    },
    {
      title: 'Writing Tips Plus, "capitalization: compounds"',
      edition: 'Online edition, accessed 2026-12-22',
      url: 'https://our-languages.canada.ca/writing-tips-plus/capitalization-compounds',
      kind: 'primary',
      supports: 'Hyphenated compounds, including lowercase inner minor words.',
    },
  ],
  deviations: [
    'The guide uses title case for centred headings and sentence case for left-aligned headings. Alignment is unknown in Markdown and HTML source, so every heading is treated as title case.',
    'Phrasal verbs are matched from a fixed list, either adjacent ("Set Up") or separated by a pronoun ("Set It Up"). Other pairs keep a lowercase particle.',
    'The last element of a hyphenated compound is always capitalized ("Built-In Tools"). This is an inference: the guide capitalizes prepositions that help form another part of speech, but it also lowercases short prepositions in compounds and gives no example that ends in one.',
    'A new segment also starts after "?" or "!" followed by a space. This is an inference, because the cited sources do not address it. A name such as "Yahoo!" can be added to the ignore list.',
    'The minor-word list is fixed. Conjunctions and prepositions under four letters that are not listed are capitalized.',
  ],
  articles: ['a', 'an', 'the'],
  conjunctions: ['and', 'but', 'for', 'nor', 'or', 'so', 'yet'],
  subordinatingConjunctions: ['if'],
  prepositions: ['as', 'at', 'by', 'in', 'of', 'off', 'on', 'out', 'per', 'to', 'up', 'via', 'vs'],
  notPrepositionAfterArticle: [],
  minorWordMaxLength: 3,
  lowercaseInfinitiveTo: true,
  capitalizeFirstWord: true,
  capitalizeLastWord: true,
  subtitleDelimiters: [':', '.', '?', '!', '—', ' - ', ' – '],
  abbreviations: ['vs', 'etc', 'dr', 'mr', 'mrs', 'ms', 'st', 'no', 'vol', 'jr', 'sr', 'inc', 'ltd', 'fig'],
  hyphenRule: 'both',
  phrasalVerbs: englishPhrasalVerbs,
  particleObjects: englishParticleObjects,
  inseparableParticles: englishInseparableParticles,
};
