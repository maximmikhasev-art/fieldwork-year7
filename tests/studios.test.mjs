import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import vm from 'node:vm';

const root = new URL('../year7/', import.meta.url);
const studioPacks = [];
const context = vm.createContext({studioPacks});
for (const file of ['sheetMath.js','ownSheet.js','term.js','topicLinks.js']) {
  vm.runInContext(readFileSync(new URL(file, root), 'utf8'), context, {filename: file});
}
for (const file of readdirSync(root).filter(f => /^studio[A-Z].*\.js$/.test(f))) {
  vm.runInContext(readFileSync(new URL(file, root), 'utf8'), context, {filename: file});
}

test('studio identifiers, steps and subject coverage', () => {
  assert.equal(new Set(studioPacks.map(s => s.id)).size, studioPacks.length);
  assert.ok(studioPacks.length >= 58);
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

test('class-only practice separates upcoming lessons and further practice', () => {
  const [mapped, revision] = vm.runInContext("[term.pool('all'),term.review('all')]",context);
  assert.equal(new Set(mapped.map(s=>s.id)).size,50);
  assert.equal(revision.length,48);
  assert.equal(revision.filter(s=>s.subject==='ict').map(s=>s.id).join(' '),
    'ict-cells ict-formulas ict-functions ict-charts');
  assert.ok(!mapped.some(s=>s.subject==='arabic'||['ict-design','ict-files','ict-copy','species-key'].includes(s.id)));
  assert.equal(new Set(mapped.map(s=>s.subject)).size,10);
});

test('written spreadsheet exercises reject constants and test the same formula on different inputs', () => {
  const check = vm.runInContext('ownSheet.check',context);
  let checked=0;
  for(const s of studioPacks.filter(s=>s.subject==='ict')){
    for(let i=0;i<100;i++){
      const q=s.make(i);
      if(!q.formula)continue;
      assert.equal(check(q,q.formula),'',q.formula);
      assert.ok(check(q,'='+q.answer),q.q);
      assert.ok(check(q,String(q.answer)),q.q);
      checked++;
    }
  }
  assert.equal(checked,268);
  const get=id=>studioPacks.find(s=>s.id===id).make(0);
  const times=get('ict-formulas');
  assert.equal(check(times,'=c6*b6'),'');
  assert.equal(check(times,'=PRODUCT(B6:C6)'),'');
  assert.ok(check(times,'=B6×C6'));
  assert.ok(check(times,'=B6+B6+B6'));
  assert.ok(check(get('ict-functions'),'=SUM(B2:B4)'));
  assert.ok(check(get('ict-if'),'=IF(B2>10,"Yes","No")'));
  assert.ok(check(get('ict-lookup'),'=VLOOKUP(D2,A2:B4,2,FALSE)'));
});
