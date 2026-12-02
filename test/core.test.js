import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTemplate } from '../src/index.js';

test('empty string produces no segments', () => {
  assert.deepEqual(parseTemplate(''), []);
});

test('plain literal text is a single literal segment', () => {
  assert.deepEqual(parseTemplate('hello world'), [
    { type: 'literal', value: 'hello world' },
  ]);
});

test('single expression with no surrounding text', () => {
  assert.deepEqual(parseTemplate('${name}'), [
    { type: 'expression', value: 'name' },
  ]);
});

test('literal before and after an expression', () => {
  assert.deepEqual(parseTemplate('hello ${name}!'), [
    { type: 'literal', value: 'hello ' },
    { type: 'expression', value: 'name' },
    { type: 'literal', value: '!' },
  ]);
});

test('multiple expressions', () => {
  assert.deepEqual(parseTemplate('${a} and ${b}'), [
    { type: 'expression', value: 'a' },
    { type: 'literal', value: ' and ' },
    { type: 'expression', value: 'b' },
  ]);
});

test('escaped backtick stays in literal', () => {
  assert.deepEqual(parseTemplate('a \\` b'), [
    { type: 'literal', value: 'a ` b' },
  ]);
});

test('escaped dollar before brace stays literal', () => {
  assert.deepEqual(parseTemplate('cost: \\${amount}'), [
    { type: 'literal', value: 'cost: ${amount}' },
  ]);
});

test('escaped backslash stays literal', () => {
  assert.deepEqual(parseTemplate('path\\name'), [
    { type: 'literal', value: 'pathname' },
  ]);
});

test('trailing backslash is kept literally', () => {
  assert.deepEqual(parseTemplate('end\\'), [
    { type: 'literal', value: 'end\\' },
  ]);
});

test('expression containing nested braces', () => {
  assert.deepEqual(parseTemplate('${ {a: 1} }'), [
    { type: 'expression', value: ' {a: 1} ' },
  ]);
});

test('expression containing a string with a closing brace', () => {
  assert.deepEqual(parseTemplate('${"}"}'), [
    { type: 'expression', value: '"}"' },
  ]);
});

test('expression containing a template literal string', () => {
  assert.deepEqual(parseTemplate('${`a${b}c`}'), [
    { type: 'expression', value: '`a${b}c`' },
  ]);
});

test('unterminated expression throws SyntaxError', () => {
  assert.throws(() => parseTemplate('a ${b'), {
    name: 'SyntaxError',
    message: /Unterminated expression/,
  });
});

test('non-string input throws TypeError', () => {
  assert.throws(() => parseTemplate(null), {
    name: 'TypeError',
  });
});
