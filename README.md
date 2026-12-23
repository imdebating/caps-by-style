# Caps by Style

A VS Code extension that converts and checks title case with The Canadian Style or MLA. VS Code's built-in "Transform to Title Case" capitalizes every word. Caps by Style keeps minor words lowercase and preserves terms such as `JavaScript` and `kubectl`.

| Input | Built-in transform | The Canadian Style | MLA |
| --- | --- | --- | --- |
| `a room with a view` | `A Room With A View` | `A Room With a View` | `A Room with a View` |
| `using kubectl with JavaScript API` | `Using Kubectl With Javascript Api` | `Using kubectl With JavaScript API` | `Using kubectl with JavaScript API` |

## Commands

| Command | ID | Behaviour |
| --- | --- | --- |
| Caps by Style: Transform Selection to Title Case | `capsByStyle.transformSelection` | Converts every selection in one undo step. Each selected line is a separate title. |
| Caps by Style: Preview Title Case for Selection | `capsByStyle.previewSelection` | Lists `Original → Proposed` for each selection. Enter applies the checked changes, and Escape cancels. |

Neither command has a default keyboard shortcut.

## Heading checks

Markdown headings (`#` and underlined) and HTML `<h1>` to `<h6>` elements are checked as you type. Documents over 50,000 characters are not checked, but the commands still work in them.

Each problem offers these Quick Fixes:

- Convert the heading to the active style.
- Add a word to the ignore list, in Workspace or User settings.

Code, link targets, HTML tags, URLs, file names, and identifiers are never changed.

## Settings

| Setting | Default | Description |
| --- | --- | --- |
| `capsByStyle.style` | `"canadian"` | `"canadian"` or `"mla"`. |
| `capsByStyle.language` | `"en"` | Rule language. Only English is available. |
| `capsByStyle.linting.enabled` | `true` | Check Markdown and HTML headings. |
| `capsByStyle.linting.severity` | `"information"` | `"error"`, `"warning"`, `"information"`, or `"hint"`. |
| `capsByStyle.useBuiltInIgnoreList` | `true` | Keep the standard casing of common coding terms. |
| `capsByStyle.ignoreWords` | `[]` | More words whose exact casing is kept. |

```json
{
  "capsByStyle.style": "mla",
  "capsByStyle.ignoreWords": ["GitOps", "fooctl"]
}
```

Settings apply without a window reload. The built-in, User, and Workspace ignore lists are combined. Matching ignores case, so `Javascript` is corrected to `JavaScript`. If two entries differ only by case, Workspace wins over User, and User wins over built-in. See the [built-in list](https://github.com/imdebating/caps-by-style/blob/main/src/core/ignoreList.ts).

## Style rules

| Rule | The Canadian Style | MLA |
| --- | --- | --- |
| First and last word | Capitalized | Capitalized |
| Articles | Lowercase | Lowercase |
| Conjunctions | `and`, `but`, `for`, `nor`, `or`, `so`, `yet` are lowercase | Same |
| Prepositions | `as`, `at`, `by`, `in`, `of`, `off`, `on`, `per`, `to`, `up`, `via` are lowercase | Lowercase at any length, from a fixed list |
| Infinitive "to" | Lowercase | Lowercase |
| Phrasal verbs | Particle capitalized for listed pairs: "How to Set Up a Server" | Particle lowercase: "How to Set up a Server" |
| New title segment | After `:`, `.`, `—`, ` - `, and ` – ` | After `:`, `—`, ` - `, and ` – ` |
| Hyphenated compounds | First and last parts capitalized, inner minor words lowercase: "Over-the-Counter" | Same |

### Sources

Pages were accessed on 2026-12-22.

| Style | Type | Source |
| --- | --- | --- |
| The Canadian Style | Primary | [Writing Tips Plus, headings](https://our-languages.canada.ca/writing-tips-plus/capitalization-headings) |
| The Canadian Style | Primary | [Writing Tips Plus, publications and works of art](https://our-languages.canada.ca/writing-tips-plus/capitalization-publications-and-works-of-art) |
| The Canadian Style | Primary | [Writing Tips Plus, compounds](https://our-languages.canada.ca/writing-tips-plus/capitalization-compounds) |
| MLA | Primary | [MLA Style Center, prepositions in titles](https://style.mla.org/two-word-prepositions-in-titles/) |
| MLA | Primary | [MLA Style Center, capitalization of titles](https://style.mla.org/capitalization-of-titles/) |
| MLA | Secondary | [Title Case Converter, rules](https://titlecaseconverter.com/rules/) |

The MLA Handbook, 9th edition, was not consulted. MLA rules for articles, conjunctions, infinitive "to", and compounds rely on the secondary source and are unverified against the Handbook.

### Known deviations

The Canadian Style:

- The guide uses title case for centred headings and sentence case for left-aligned headings. This extension treats every heading as title case, because source files do not reliably show alignment.
- Phrasal verbs come from a fixed list of adjacent pairs. Unlisted or separated pairs, such as "set it up", keep a lowercase particle.
- The minor-word list is fixed. Other short conjunctions and prepositions, such as "if" and "out", are capitalized.
- The last part of a compound is always capitalized ("Built-In"), although the guide lowercases short prepositions there.

MLA:

- Words are matched without grammatical analysis. A listed preposition used as an adverb, conjunction, or phrasal-verb particle is lowercase.
- Multi-word prepositions are covered only when each word is listed. "According to" is covered, and "other than" is not.
- The last part of a compound is always capitalized, although secondary sources lowercase prepositions there.
- Prefix exceptions, such as "Co-operation", are not applied.

## Privacy

The extension collects no telemetry and makes no network requests.

## Development

Requires Node.js 24.5 or later. The extension supports VS Code 1.90 and later.

```sh
npm install
npm run build
npm run test:unit
npm run test:integration
npm run package
```

The integration tests download VS Code 1.90.0 and 1.151.1. On Linux without a display, use `xvfb-run -a npm run test:integration`.

- `src/core` has no VS Code dependency. It holds the engine, style rules, and heading extractors.
- `src/extension` connects the core to VS Code.
- To add a style, create a rule file in `src/core/rules`, register it in `index.ts`, and add its ID to `capsByStyle.style` in `package.json`.
- To add a format, create an extractor in `src/core/extractors`, register it in `index.ts`, and add an `onLanguage` activation event in `package.json`.

## License

[MIT](LICENSE)
