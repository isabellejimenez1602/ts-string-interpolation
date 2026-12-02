# ts-string-interpolation

Parses JavaScript template literal strings into literal segments and expression placeholders for custom interpolation.

```js
import { parseTemplate } from './src/index.js';

const segments = parseTemplate('Hello ${name}, you have ${count} messages');

console.log(segments);
// [
//   { type: 'literal', value: 'Hello ' },
//   { type: 'expression', value: 'name' },
//   { type: 'literal', value: ', you have ' },
//   { type: 'expression', value: 'count' },
//   { type: 'literal', value: ' messages' }
// ]
```

## Why this exists

Template literals are convenient, but once they are passed around as strings you lose the boundary between text and interpolated values. This library recovers that boundary without pulling in a parser generator or a full JavaScript AST tool. The trade-off is deliberate: the scanner understands nested braces and quoted strings inside expressions, but it does not evaluate or validate the expression syntax. It also treats a backslash as an escape character in literal segments, matching the common template-literal behaviour, which means a literal backslash must be written as `\\` in the source passed to `parseTemplate`.

## Edge case to know

An expression must be closed. If the input ends while an expression is still open, `parseTemplate` throws a `SyntaxError` with the message `Unterminated expression in template literal`. Passing a non-string value throws a `TypeError`.

## API

### `parseTemplate(source)`

- `source` (string): the template literal contents, without the surrounding backticks.
- Returns an array of segments. Each segment is either `{ type: 'literal', value: string }` or `{ type: 'expression', value: string }`.
- Throws `TypeError` if `source` is not a string.
- Throws `SyntaxError` if an expression is not terminated.
