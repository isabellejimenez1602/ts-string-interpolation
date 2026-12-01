/**
 * Parses a JavaScript template literal string into literal segments and
 * expression placeholders.
 *
 * The parser treats backslash as an escape character only inside literal
 * segments. A backslash escapes the next character, including a backtick or
 * dollar sign that would otherwise start special syntax. This matches the
 * JavaScript template literal grammar closely enough for interpolation
 * tooling while keeping the scanner small and dependency-free.
 *
 * @param {string} source - The template literal source, without surrounding backticks.
 * @returns {Array<{type: 'literal', value: string} | {type: 'expression', value: string}>}
 */
export function parseTemplate(source) {
  if (typeof source !== 'string') {
    throw new TypeError('source must be a string');
  }

  const segments = [];
  let literal = '';
  let i = 0;

  const flushLiteral = () => {
    if (literal !== '') {
      segments.push({ type: 'literal', value: literal });
      literal = '';
    }
  };

  while (i < source.length) {
    const ch = source[i];

    if (ch === '\\') {
      // Escape the next character into the literal, if present.
      if (i + 1 < source.length) {
        literal += source[i + 1];
        i += 2;
      } else {
        // A trailing backslash is literal; there is nothing to escape.
        literal += ch;
        i += 1;
      }
      continue;
    }

    if (ch === '$' && source[i + 1] === '{') {
      flushLiteral();
      i += 2;

      let depth = 1;
      let expr = '';
      let inString = null;
      let stringEscape = false;

      while (i < source.length && depth > 0) {
        const c = source[i];

        if (stringEscape) {
          expr += c;
          stringEscape = false;
          i += 1;
          continue;
        }

        if (inString !== null) {
          if (c === '\\') {
            expr += c;
            stringEscape = true;
            i += 1;
            continue;
          }
          if (c === inString) {
            inString = null;
          }
          expr += c;
          i += 1;
          continue;
        }

        if (c === '"' || c === "'" || c === '`') {
          inString = c;
          expr += c;
          i += 1;
          continue;
        }

        if (c === '{') {
          depth += 1;
          expr += c;
          i += 1;
          continue;
        }

        if (c === '}') {
          depth -= 1;
          if (depth === 0) {
            i += 1;
            break;
          }
          expr += c;
          i += 1;
          continue;
        }

        expr += c;
        i += 1;
      }

      if (depth !== 0) {
        throw new SyntaxError('Unterminated expression in template literal');
      }

      segments.push({ type: 'expression', value: expr });
      continue;
    }

    literal += ch;
    i += 1;
  }

  flushLiteral();
  return segments;
}
