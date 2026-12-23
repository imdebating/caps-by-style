import { describe, expect, it } from 'vitest';
import { toTitleCase } from '../../src/core/engine';
import { BUILT_IN_TERMS } from '../../src/core/ignoreList';
import { getRule, listRules, registerRule } from '../../src/core/rules';
import type { StyleRule } from '../../src/core/types';

const WTP = 'https://our-languages.canada.ca/writing-tips-plus/';
const HEADINGS = `${WTP}capitalization-headings`;
const WORKS = `${WTP}capitalization-publications-and-works-of-art`;
const COMPOUNDS = `${WTP}capitalization-compounds`;
const MLA = 'https://style.mla.org/two-word-prepositions-in-titles/';
const SECONDARY = 'https://titlecaseconverter.com/rules/ (secondary)';

const convert = (input: string, style: string): string =>
  toTitleCase(input, { rule: getRule(style) as StyleRule, ignoreTerms: BUILT_IN_TERMS }).text;

describe('The Canadian Style (canadian:en)', () => {
  it.each([
    ['how to write a bad news message', 'How to Write a Bad News Message', HEADINGS],
    ['buying and selling stocks online', 'Buying and Selling Stocks Online', HEADINGS],
    ['the money markets in canada', 'The Money Markets in Canada', HEADINGS],
    ['the capitalization of headings', 'The Capitalization of Headings', HEADINGS],
    ['how to set up a home business', 'How to Set Up a Home Business', HEADINGS],
    ['getting by on a reduced income', 'Getting By on a Reduced Income', HEADINGS],
    ['phasing in change in the workplace', 'Phasing In Change in the Workplace', HEADINGS],
    ['canadian literature: a quarterly of criticism and review', 'Canadian Literature: A Quarterly of Criticism and Review', WORKS],
    ['getting by while getting on', 'Getting By While Getting On', WORKS],
    ['guide to on-reserve housing', 'Guide to On-Reserve Housing', WORKS],
    ['first part. the second part', 'First Part. The Second Part', WORKS],
    ['use of over-the-counter medications during pregnancy', 'Use of Over-the-Counter Medications During Pregnancy', COMPOUNDS],
    ['seizing that once-in-a-lifetime opportunity', 'Seizing That Once-in-a-Lifetime Opportunity', COMPOUNDS],
    ['forty-second street', 'Forty-Second Street', COMPOUNDS],
    ['the built-in tools', 'The Built-In Tools', 'inference from ' + WORKS],
    ['this tool is built-in', 'This Tool Is Built-In', HEADINGS],
    ['a guide to over-the-counter tools', 'A Guide to Over-the-Counter Tools', COMPOUNDS],
    ['the city near the lake', 'The City Near the Lake', HEADINGS],
    ['android versus ios', 'Android Versus iOS', HEADINGS],
    ['a what-if analysis', 'A What-If Analysis', COMPOUNDS],
    ['what if we go out of town', 'What if We Go Out of Town', HEADINGS],
    ['a view out the window', 'A View out the Window', HEADINGS],
    ['how to find out more', 'How to Find Out More', HEADINGS],
    ['a room with a view', 'A Room With a View', HEADINGS],
    ['notes from the underground', 'Notes From the Underground', HEADINGS],
  ])('%s -> %s [%s]', (input, expected) => {
    expect(convert(input, 'canadian')).toBe(expected);
  });
});

describe('MLA (mla:en)', () => {
  it.each([
    ['the world according to garp', 'The World according to Garp', MLA],
    ['a room with a view', 'A Room with a View', MLA],
    ['notes from the underground', 'Notes from the Underground', MLA],
    ['the calm before the storm', 'The Calm before the Storm', MLA],
    ['slow and steady yet sure', 'Slow and Steady yet Sure', SECONDARY],
    ['how to win friends', 'How to Win Friends', SECONDARY],
    ['the self-report study: a meta-analysis', 'The Self-Report Study: A Meta-Analysis', SECONDARY],
    ['how to set up a home business', 'How to Set Up a Home Business', SECONDARY],
    ['how to take over the world', 'How to Take Over the World', SECONDARY],
    ['the built-in tools', 'The Built-In Tools', 'inference from ' + SECONDARY],
    ['the over-the-counter tools', 'The Over-the-Counter Tools', SECONDARY],
    ['the city near the lake', 'The City near the Lake', MLA],
    ['life past the edge', 'Life past the Edge', MLA],
    ['android versus ios', 'Android versus iOS', MLA],
    ['lessons of the past year', 'Lessons of the Past Year', 'not a preposition'],
    ['planning for a near miss', 'Planning for a Near Miss', 'not a preposition'],
    ['how to shut down the server', 'How to Shut Down the Server', SECONDARY],
    ['what if it rains', 'What If It Rains', SECONDARY],
  ])('%s -> %s [%s]', (input, expected) => {
    expect(convert(input, 'mla')).toBe(expected);
  });
});

describe.each(['canadian', 'mla'])('shared requirements under %s', (style) => {
  it.each([
    ['a long time ago: the tale of caution', 'A Long Time Ago: The Tale of Caution'],
    ['a long time ahead—what to look for', 'A Long Time Ahead—What to Look For'],
    ['looking back - how the battle was won', 'Looking Back - How the Battle Was Won'],
    ['looking back – to the start', 'Looking Back – To the Start'],
    ['to be or not to be', 'To Be or Not to Be'],
    ['self-report and self-test tools', 'Self-Report and Self-Test Tools'],
    ['set it up', 'Set It Up'],
    ['set it up now', 'Set It Up Now'],
    ['how to turn them off at night', 'How to Turn Them Off at Night'],
    ['log it in the database', 'Log It in the Database'],
    ['set-up guide', 'Set-Up Guide'],
    ['what is new? a guide to it', 'What Is New? A Guide to It'],
    ['stop! in the name of love', 'Stop! In the Name of Love'],
    ['really?! the end of it', 'Really?! The End of It'],
    ['“who is afraid?” and other stories', '“Who Is Afraid?” and Other Stories'],
    ['using a != b and /search?q=the in urls', 'Using a != B and /search?q=the in URLs'],
    ['docker vs podman', 'Docker vs Podman'],
    ['Docker Vs. the Rest', 'Docker vs. the Rest'],
    ['building a VS extension', 'Building a VS Extension'],
    ['roe v. wade explained', 'Roe v. Wade Explained'],
    ['crown v. the state', 'Crown v. the State'],
    ['the novels of V. S. Naipaul', 'The Novels of V. S. Naipaul'],
    ['boot up the server', 'Boot Up the Server'],
    ['how to fail over the cluster', 'How to Fail Over the Cluster'],
    ['lock it in the safe', 'Lock It in the Safe'],
    ['walk up the hill', 'Walk up the Hill'],
    ['using KUBECTL with javascript api', style === 'mla' ? 'Using kubectl with JavaScript API' : 'Using kubectl With JavaScript API'],
    ['kubectl for the win', 'kubectl for the Win'],
    ['a vs code guide to ci/cd and node.js', 'A VS Code Guide to CI/CD and Node.js'],
    ["javascript's api-first design", "JavaScript's API-First Design"],
    ["don't stop", "Don't Stop"],
    ['don’t stop', 'Don’t Stop'],
    ["Don'T stop", "Don't Stop"],
    ['the 1st of 10 steps in 3d', 'The 1st of 10 Steps in 3d'],
    ['upgrading to 5', 'Upgrading to 5'],
    ['4.1 the money markets', '4.1 The Money Markets'],
    ['élan and über naïve façades', 'Élan and Über Naïve Façades'],
    ['ελληνικά and русский', 'Ελληνικά and Русский'],
    ['party 🎉 for the team', 'Party 🎉 for the Team'],
    ['edit package.json and my_file at https://example.com/a/the', 'Edit package.json and my_file at https://example.com/a/the'],
    ['upgrading to v2 of json.parse for npm@example.com', 'Upgrading to v2 of json.parse for npm@example.com'],
    ['the GitOps of NORAD', 'The GitOps of NORAD'],
    ['THE CAT AND THE API', 'The Cat and the API'],
    ['"the end" of (an era)', '"The End" of (an Era)'],
    ['', ''],
    [' \t ', ' \t '],
    ['one of us\r\nthe end of it\n\nof mice and men', 'One of Us\r\nThe End of It\n\nOf Mice and Men'],
  ])('%j -> %j', (input, expected) => {
    expect(convert(input, style)).toBe(expected);
  });

  it('is idempotent', () => {
    const once = convert('a long time ago: how to set up kubectl - the built-in way', style);
    expect(convert(once, style)).toBe(once);
  });
});

describe('ignore list', () => {
  const rule = getRule('canadian') as StyleRule;

  it('keeps user words exactly as listed', () => {
    expect(toTitleCase('the frobNicate and widgetd guide', { rule, ignoreTerms: ['widgetd'] }).text).toBe(
      'The frobNicate and widgetd Guide',
    );
  });

  it('keeps a name that ends in an exclamation mark from starting a segment', () => {
    expect(toTitleCase('the yahoo! in us', { rule, ignoreTerms: ['Yahoo!'] }).text).toBe('The Yahoo! in Us');
  });

  it('lets a later list override built-in casing', () => {
    expect(toTitleCase('api guide', { rule, ignoreTerms: [...BUILT_IN_TERMS, 'Api'] }).text).toBe('Api Guide');
  });

  it('treats special characters in user words literally', () => {
    expect(toTitleCase('the a.*b (c) guide', { rule, ignoreTerms: ['a.*b', '(c)'] }).text).toBe('The a.*b (c) Guide');
  });
});

describe('rule registry', () => {
  it('defaults the language to English and cites every style', () => {
    expect(getRule('canadian')).toBe(getRule('canadian', 'en'));
    expect(getRule('canadian', 'fr')).toBeUndefined();
    for (const rule of listRules()) {
      expect(rule.sources.every((source) => source.url.startsWith('https://'))).toBe(true);
    }
  });

  it('accepts another language and uses its casing rules', () => {
    // Turkish makes locale-aware casing observable: i becomes İ.
    registerRule({ ...(getRule('canadian') as StyleRule), id: 'fixture', language: 'tr' });
    const rule = getRule('fixture', 'tr') as StyleRule;
    expect(toTitleCase('istanbul', { rule }).text).toBe('İstanbul');
  });
});
