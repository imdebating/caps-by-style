import { describe, expect, it } from 'vitest';
import { checkHeadings, MAX_LINT_LENGTH, toTitleCase } from '../../src/core/engine';
import { getExtractor, registerExtractor } from '../../src/core/extractors';
import { BUILT_IN_TERMS } from '../../src/core/ignoreList';
import { getRule } from '../../src/core/rules';
import type { HeadingExtractor, StyleRule } from '../../src/core/types';

const options = { rule: getRule('canadian') as StyleRule, ignoreTerms: BUILT_IN_TERMS };
const extractor = (id: string): HeadingExtractor => getExtractor(id) as HeadingExtractor;
const headings = (id: string, text: string): string[] => extractor(id).extract(text).map((heading) => heading.text);
const expected = (id: string, text: string): string[] => checkHeadings(text, extractor(id), options).map((finding) => finding.expected);

describe('Markdown headings', () => {
  it('finds ATX and setext headings at exact offsets', () => {
    const text = '# one\r\n\r\n### two ###\r\n\r\nthree\r\n===\r\n\r\nfour\r\nmore\r\n---\r\n';
    const found = extractor('markdown').extract(text);
    expect(found.map(({ text: value, level }) => [value, level])).toEqual([
      ['one', 1], ['two', 3], ['three', 1], ['four\r\nmore', 2],
    ]);
    found.forEach((heading) => expect(text.slice(heading.start, heading.end)).toBe(heading.text));
  });

  it.each([
    ['fenced code', '```sh\n# not a heading\n```\n~~~\n# nor this\n~~~\n# yes'],
    ['longer fences', '````\n```\n# no\n````\n# yes'],
    ['front matter', '---\ntitle: no\n---\n# yes'],
    ['HTML comments', '<!--\n# no\n-->\n# yes'],
    ['indented code', '    # no\n\n# yes'],
    ['hashtags', '#no\n\n# yes'],
    ['thematic breaks and lists', '- item\n---\n\n***\n\n# yes'],
    ['empty headings', '#\n\n# yes'],
  ])('ignores %s', (_name, text) => {
    expect(headings('markdown', text)).toEqual(['yes']);
  });

  it.each([
    ['# using `the api` and `foo`', 'Using `the api` and `foo`'],
    ['# connecting to `db`', 'Connecting to `db`'],
    ['# the [user guide](docs/the-guide.md "a title") for **new** users', 'The [User Guide](docs/the-guide.md "a title") for **New** Users'],
    ['# release notes :rocket: for the team {#release-notes}', 'Release Notes :rocket: for the Team {#release-notes}'],
    ['# press <kbd>ctrl</kbd> to stop', 'Press <kbd>ctrl</kbd> to Stop'],
    ['# _the_ end', '_The_ End'],
  ])('protects markup in %s', (text, result) => {
    expect(expected('markdown', text)).toEqual([result]);
  });

  it('reports nothing for compliant headings', () => {
    expect(expected('markdown', '# The End of `the` Line\n')).toEqual([]);
  });
});

describe('HTML headings', () => {
  it('finds h1 to h6 at exact offsets and ignores other elements', () => {
    const text = '<header>no</header>\n<h1 class="the a">\n  one two\n</h1><H6>six</H6><h7>no</h7><hr><p>no</p>';
    const found = extractor('html').extract(text);
    expect(found.map(({ text: value, level }) => [value, level])).toEqual([['one two', 1], ['six', 6]]);
    found.forEach((heading) => expect(text.slice(heading.start, heading.end)).toBe(heading.text));
  });

  it('ignores comments and scripts', () => {
    expect(headings('html', '<!-- <h1>no</h1> --><script>"<h1>no</h1>"</script><h2>yes</h2>')).toEqual(['yes']);
  });

  it.each([
    ['<h1>using <code>the api</code> for <em title="a > b">fun</em></h1>', 'Using <code>the api</code> for <em title="a > b">Fun</em>'],
    ['<h2>press <kbd>ctrl</kbd>, <samp>ok</samp>, and <var>x</var></h2>', 'Press <kbd>ctrl</kbd>, <samp>ok</samp>, and <var>x</var>'],
    ['<h2>don&#39;t mix r&eacute;sum&eacute;s &amp; the rest</h2>', 'Don&#39;t Mix R&eacute;sum&eacute;s &amp; the Rest'],
    ['<h3>looking back&mdash;the story</h3>', 'Looking Back&mdash;The Story'],
  ])('protects markup in %s', (text, result) => {
    expect(expected('html', text)).toEqual([result]);
  });
});

describe('limits and extension points', () => {
  it('lints 50,000 characters and skips 50,001', () => {
    const heading = '# the end of it\n';
    const atLimit = heading + 'x'.repeat(MAX_LINT_LENGTH - heading.length);
    expect(atLimit).toHaveLength(50_000);
    expect(expected('markdown', atLimit)).toHaveLength(1);
    expect(expected('markdown', `${atLimit}x`)).toHaveLength(0);
  });

  it('handles hostile input quickly', () => {
    const fragments = ['<h1>', '<!--', '<code>', '<a ', '`a ', '``` ', '[a](', '![', 'a_', 'a-', 'a.', 'a@', '&a', '<h1>a</h1>'];
    for (const text of fragments.map((fragment) => `# <h2>${fragment.repeat(Math.floor(49_000 / fragment.length))}</h2>`)) {
      const started = performance.now();
      expected('html', text);
      expected('markdown', text);
      expect(performance.now() - started, text.slice(0, 20)).toBeLessThan(2_000);
    }
  }, 30_000);

  it('accepts a new format without engine changes', () => {
    registerExtractor({
      languageIds: ['fixture'],
      extract: (text) => [{ start: 0, end: text.length, level: 1, text, protectedRanges: [] }],
      findProtectedRanges: () => [],
    });
    expect(expected('fixture', 'the end')).toEqual(['The End']);
  });

  it('reports change offsets against the original text', () => {
    const text = 'one\nof the many';
    const { changes } = toTitleCase(text, options);
    changes.forEach((change) => expect(text.slice(change.start, change.end)).toBe(change.original));
    expect(changes.map((change) => change.replacement)).toEqual(['One', 'Of', 'Many']);
  });
});
