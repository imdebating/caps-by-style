import type { StyleRule } from '../types';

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
      supports: 'Capitalization after a period, colon, or dash.',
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
    'Phrasal verbs are matched from a fixed list of adjacent verb and particle pairs. Unlisted or separated pairs ("set it up") keep a lowercase particle.',
    'The last element of a hyphenated compound is always capitalized ("Built-In"), including short prepositions that the guide would lowercase.',
    'The minor-word list is fixed. Other conjunctions and prepositions under four letters, such as "if" and "out", are capitalized.',
  ],
  articles: ['a', 'an', 'the'],
  conjunctions: ['and', 'but', 'for', 'nor', 'or', 'so', 'yet'],
  prepositions: ['as', 'at', 'by', 'in', 'of', 'off', 'on', 'per', 'to', 'up', 'via'],
  minorWordMaxLength: 3,
  lowercaseInfinitiveTo: true,
  capitalizeFirstWord: true,
  capitalizeLastWord: true,
  subtitleDelimiters: [':', '.', '—', ' - ', ' – '],
  abbreviations: ['vs', 'etc', 'dr', 'mr', 'mrs', 'ms', 'st', 'no', 'vol', 'jr', 'sr', 'inc', 'ltd', 'fig'],
  hyphenRule: 'both',
  phrasalVerbs: {
    up: [
      'set', 'sets', 'setting', 'back', 'backs', 'backed', 'backing', 'sign', 'signs', 'signed', 'signing',
      'start', 'starts', 'started', 'starting', 'clean', 'cleans', 'cleaned', 'cleaning', 'look', 'looks',
      'looked', 'looking', 'speed', 'speeds', 'speeding', 'scale', 'scales', 'scaled', 'scaling', 'wrap',
      'wraps', 'wrapped', 'wrapping', 'follow', 'follows', 'followed', 'following', 'spin', 'spins', 'spinning',
      'pick', 'picks', 'picked', 'picking', 'break', 'breaks', 'breaking', 'catch', 'catches', 'catching',
    ],
    in: [
      'log', 'logged', 'sign', 'signs', 'signed', 'signing', 'opt', 'opts', 'opted', 'opting', 'phase',
      'phases', 'phased', 'phasing', 'plug', 'plugs', 'plugged', 'plugging', 'zoom', 'zooms', 'zoomed', 'zooming',
    ],
    on: ['get', 'gets', 'getting', 'turn', 'turns', 'turned', 'turning', 'carry', 'carries', 'carrying', 'log', 'logged'],
    off: ['turn', 'turns', 'turned', 'turning', 'switch', 'switches', 'switched', 'switching', 'log', 'logged', 'sign', 'signs', 'signed', 'signing'],
    by: ['get', 'gets', 'getting'],
  },
};
