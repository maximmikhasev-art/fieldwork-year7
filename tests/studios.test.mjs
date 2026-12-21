import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import vm from 'node:vm';

const root = new URL('../year7/', import.meta.url);
const studioPacks = [];
const context = vm.createContext({studioPacks});
for (const file of readdirSync(root).filter(f => /^studio[A-Z].*\.js$/.test(f))) {
  vm.runInContext(readFileSync(new URL(file, root), 'utf8'), context, {filename: file});
}

test('studio identifiers, steps and subject coverage', () => {
  assert.equal(new Set(studioPacks.map(s => s.id)).size, studioPacks.length);
  assert.ok(studioPacks.length >= 44);
  const subjects = new Set(studioPacks.map(s => s.subject));
  assert.equal(subjects.size, 11);
  for (const subject of subjects)
    assert.ok(studioPacks.filter(s => s.subject === subject).length >= 3, subject);
  for (const s of studioPacks) {
    assert.ok(s.title && s.goal && s.criteria.length && s.steps.length >= 2, s.id);
    for (const [name, detail] of s.steps) assert.ok(name && detail, s.id);
  }
});

test('each combination of controls renders a complete model', () => {
  for (const s of studioPacks) {
    const render = values => {
      if (values.length < s.controls.length) {
        s.controls[values.length].choices.forEach((_, i) => render([...values, i]));
        return;
      }
      const html = s.model(values);
      assert.ok(html.length > 30, s.id);
      assert.doesNotMatch(html, /NaN|undefined|Infinity|\[object Object\]/, s.id + ' ' + values);
    };
    render([]);
  }
});

test('replay questions have explanations, valid keys and distinct first rounds', () => {
  for (const s of studioPacks) {
    const first = new Set();
    for (let n = 0; n < 250; n++) {
      const q = s.make(n);
      const key = s.id + ' example ' + n;
      assert.ok(q.q && q.hint && q.why, key);
      if (q.options) {
        assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, key);
        assert.equal(new Set(q.options.map(String)).size, q.options.length, key);
      } else assert.ok(Number.isFinite(q.answer), key);
      if (n < 6) first.add(JSON.stringify([q.q, q.options]));
      assert.doesNotMatch(JSON.stringify(q), /NaN|undefined|Infinity|\[object Object\]/, key);
    }
    assert.equal(first.size, 6, s.id);
  }
});
