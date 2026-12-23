import type { StyleRule } from '../types';
import { englishInseparableParticles, englishParticleObjects, englishPhrasalVerbs } from './phrasal-verbs-en';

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
      edition: 'MLA Handbook, 8th ed.; online, accessed 2026-12-22',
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
      supports: 'Articles, coordinating conjunctions, adverbs, pronouns, infinitive "to", and hyphenated compounds.',
    },
    {
      title: 'Erin Wright, capitalizing hyphenated words in titles and headings',
      edition: 'MLA Handbook, 9th ed., as reported by a secondary source',
      url: 'https://erinwrightwriting.com/capitalize-hyphenated-words-in-titles-and-headings/',
      kind: 'secondary',
      supports: 'Compounds: prepositions are lowercase, and the same words used as adverbs or adjectives are capitalized.',
    },
  ],
  deviations: [
    'Rules for articles, conjunctions, infinitive "to", phrasal verbs, and compounds come from a secondary source and are unverified against the MLA Handbook.',
    'Words are matched without grammatical analysis, so a listed preposition used as an adverb or conjunction is lowercase.',
    'Phrasal verbs are matched from a fixed list, either adjacent ("Set Up") or separated by a pronoun ("Set It Up"). Other pairs keep a lowercase particle.',
    'Multi-word prepositions are covered only where each word is listed. "According to" is covered; "other than" is not.',
    'The last element of a hyphenated compound is always capitalized ("Built-In"). This is an inference: "in" is an adverb there, and secondary sources lowercase only prepositions.',
    'A new segment also starts after "?" or "!" followed by a space. This is an inference, because the cited sources do not address it. A name such as "Yahoo!" can be added to the ignore list.',
    '"Near" and "past" are lowercase except directly after an article ("The Past Year"). Elsewhere, an adjective such as "past" in "Lessons from Past Projects" is also lowercase.',
    'Prefix exceptions such as "Co-operation" are not applied; both elements are capitalized.',
  ],
  articles: ['a', 'an', 'the'],
  conjunctions: ['and', 'but', 'for', 'nor', 'or', 'so', 'yet'],
  subordinatingConjunctions: [],
  prepositions: [
    'aboard', 'about', 'above', 'according', 'across', 'after', 'against', 'along', 'alongside', 'amid', 'among',
    'around', 'as', 'at', 'before', 'behind', 'below', 'beneath', 'beside', 'besides', 'between', 'beyond', 'by',
    'concerning', 'despite', 'during', 'except', 'from', 'in', 'inside', 'into', 'near', 'of', 'off', 'on', 'onto',
    'outside', 'over', 'past', 'per', 'regarding', 'since', 'through', 'throughout', 'to', 'toward', 'towards', 'under',
    'underneath', 'until', 'up', 'upon', 'versus', 'via', 'vs', 'with', 'within', 'without',
  ],
  notPrepositionAfterArticle: ['near', 'past'],
  minorWordMaxLength: null,
  lowercaseInfinitiveTo: true,
  capitalizeFirstWord: true,
  capitalizeLastWord: true,
  subtitleDelimiters: [':', '?', '!', '—', ' - ', ' – '],
  abbreviations: [],
  hyphenRule: 'both',
  phrasalVerbs: englishPhrasalVerbs,
  particleObjects: englishParticleObjects,
  inseparableParticles: englishInseparableParticles,
};
