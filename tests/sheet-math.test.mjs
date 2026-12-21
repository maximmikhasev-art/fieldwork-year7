import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

// Run the same standalone code used in the offline and web editions.
const file=new URL('../year7/sheetMath.js',import.meta.url);
const context=vm.createContext({});
const {run,shift}=vm.runInContext(readFileSync(file,'utf8')+'\nsheetMath',context);
const cells={
 A1:'Key',B1:'Input',C1:'Value',D1:'Answer',
 A2:'R1',B2:12,C2:3,D2:'R2',
 A3:'R2',B3:'4',C3:2,D3:'',
 A4:'R3',B4:0,C4:1,D4:'',
 A5:'R4',B5:'',C5:5,D5:''
};
const refs=f=>[...run(f,cells).refs];
const value=f=>run(f,cells).value;

test('spreadsheet arithmetic uses references and produces working',()=>{
 const result=run(' =  b2 * $c$2 ',cells,'D2');
 assert.equal(result.formula,'=B2*$C$2');
 assert.equal(result.how,'12 × 3 = 36');
 assert.equal(result.op,'*');
 assert.equal(result.fn,'');
 assert.equal(result.value,36);
 assert.deepEqual([...result.refs],['B2','C2']);
 assert.equal(run(result.formula,{...cells,B2:229,C2:7}).value,1603);
 assert.equal(run('=B8/C8',{B8:941,C8:50},'D8').value,18.82);
 for(const [operator,expected] of [['+',15],['-',9],['*',36],['/',4],['^',1728]]){
  assert.equal(value('=B2'+operator+'C2'),expected);
 }
 assert.equal(value('=B2+B3+B4'),16);
 assert.equal(value('=B2+C2*2'),18);
 assert.equal(value('=(B2+C2)*2'),30);
 assert.equal(value('=-2^2'),4);
 assert.equal(value('=2^3^2'),64);
 assert.equal(value('=0.1+0.2'),0.3);
 assert.equal(value('=12.5%'),0.125);
 assert.equal(value('=2^(-2)'),0.25);
});

test('aggregates include zero, skip labels and blanks, and expand every referenced cell',()=>{
 for(const [fn,n] of [['SUM',16],['MIN',0],['MAX',12],['COUNT',3],['AVERAGE',16/3],['PRODUCT',0]]){
  const r=run('='+fn+'(B1:B5)',cells);
  assert.equal(r.fn,fn);
  assert.ok(Math.abs(r.value-n)<1e-12,fn);
  assert.deepEqual([...r.refs],['B1','B2','B3','B4','B5']);
 }
 assert.equal(value('=PRODUCT(B2:C2)'),36);
 assert.equal(value('=Product(b2;C2)'),36);
 assert.equal(value('=AVERAGE(B2:B3)'),8);
 assert.equal(value('=COUNT(B5)'),0);
 assert.equal(value('=SUM(2,B2,B3:C4)'),21);
 assert.deepEqual(refs('=SUM(B2:C3,$B$2)'),['B2','C2','B3','C3','B2']);
 assert.deepEqual(refs('=SUM(B4:B2)'),['B2','B3','B4']);
 assert.equal(value('=SUM(B2:B4)/COUNT(B2:B4)'),value('=AVERAGE(B2:B4)'));
 assert.match(run('=AVERAGE(A1:A5)',cells).error,/number/i);
});

test('IF handles equality, alternatives, iPad quotes and unused error branches',()=>{
 const r=run('= if (b2>=12; “On track”; “Not yet”)',cells);
 assert.equal(r.formula,'=IF(B2>=12,"On track","Not yet")');
 assert.equal(r.value,'On track');
 assert.equal(r.fn,'IF');
 assert.equal(value('=IF(B2>12,"Yes","No")'),'No');
 assert.equal(value('=IF(A2="r1",B2/B3,B2/B4)'),3);
 assert.equal(value('=IF(B2<>12,"No","He said ""Yes""")'),'He said "Yes"');
 assert.equal(value('=IF(B4<=B5,10,20)'),10);
 assert.equal(value('=IF(C4>=60%,"Launch","Charge")'),'Launch');
 assert.equal(value('=IF(B2<B3,B3,B2)'),12);
 assert.match(run('=IF(C4>0)',cells).error,/three/);
});

test('VLOOKUP uses the first column and exact matching, including the zero case',()=>{
 const r=run('=vlookup(D2,$A$2:$B$5,2,false)',cells);
 assert.equal(r.value,4);
 assert.equal(r.fn,'VLOOKUP');
 assert.deepEqual([...r.refs],['D2','A2','B2','A3','B3','A4','B4','A5','B5']);
 assert.equal(value('=VLOOKUP("r3",A2:B5,2,0)'),0);
 assert.equal(value('=VLOOKUP("R2",A2:C5,3,FALSE)'),2);
 assert.match(run('=VLOOKUP("R9",A2:B5,2,FALSE)',cells).error,/^#N\/A/);
 assert.match(run('=VLOOKUP("R1",A2:B5,2,TRUE)',cells).error,/FALSE/);
 assert.match(run('=VLOOKUP("R1",A2:B5,3,FALSE)',cells).error,/column/);
});

test('mistakes get actionable feedback and expressions stay within the practice sheet',()=>{
 for(const [f,pattern] of [
  ['B2*C2',/start/i],['=B2×C2',/\*/],['=B2xC2',/\*/],['=B2÷C2',/divide/],
  ['=B2/B4',/zero/i],['=B2/B5',/zero/i],['=B2+',/missing/i],
  ['=SUM(B2:)',/range/],['=SUM(B2:B4',/bracket/],['=B2:D2',/function/],
  ['=Z2+1',/outside/],['=B2+\$D\$3',/itself/],['=SUM(B2:D4)',/itself/],
  ['=SUM(A1:Z99999)',/smaller/],['=A1*2',/text/i],['=0^0',/zero/i],
  ['=2^10000',/finite/],['=SUM(B2 B3)',/bracket/],['=B 2',/address/],
  ['=IF(B2=12,1,3',/bracket/],['=IF(B2=12,"Yes,"No")',/quote/i]
 ])assert.match(run(f,cells,'D3').error,pattern,f);
 for(const f of ['=unknown(B2)','=x=3','=B2+globalThis.fail()','=other!A1','=constructor(1)','=A1'+'+1'.repeat(1000)]){
  assert.ok(run(f,cells).error,f);
 }
 assert.equal(context.x,undefined);
});

test('copy adjusts relative parts of references, including ranges, and leaves text intact',()=>{
 assert.equal(shift('=B2*C2',1),'=B3*C3');
 assert.equal(shift('=$B$2+C2',1),'=$B$2+C3');
 assert.equal(shift('=SUM($B2:C$5)',1,1),'=SUM($B3:D$5)');
 assert.equal(shift('=IF(A1=B1,"B2","C4")',2,2),'=IF(C3=D3,"B2","C4")');
 assert.equal(shift('=Z1',1,1),'=AA2');
 assert.equal(shift('=A1',-1),'=#REF!');
});
