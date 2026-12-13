import test from 'node:test';
import assert from 'node:assert/strict';
import {
  freshState, startSession, unitProgress, projectCredits, currentQuestion, markHint,
  submitAnswer, revealSolution, nextQuestion, exportProgress, importProgress
} from '../src/engine.js';
import { unitsA } from '../src/units-a.js';
import { unitsB } from '../src/units-b.js';
import { benchReading, predictions, cleanTrial, trialReport } from '../src/test-bench.js';

const units=[...unitsA,...unitsB];
const restored=s=>importProgress(exportProgress(s),units);

function run(unit,pace,strategy,count=20,focus=null){
  let state=freshState();
  state.settings.pace=pace;
  startSession(state,unit,'practice',pace,focus);
  const skills=[],milestones=[];
  for (let i=1;i<=count;i++) {
    const session=state.session;
    const q=currentQuestion(state,unit);
    const item=session.items[session.index];
    skills.push(item.skill);
    if (strategy==='reveal') revealSolution(state,unit);
    else {
      if (strategy==='hint') markHint(state);
      if (strategy==='corrected') {
        assert.equal(submitAnswer(state,unit,'9999999').correct,false);
        assert.equal(submitAnswer(state,unit,'9999999').correct,false);
      }
      const result=submitAnswer(state,unit,q.answer);
      assert.equal(result.correct,true);
      if (result.unlockedStage) milestones.push(i);
    }
    // Simulate reloading at both a solved and an unanswered checkpoint.
    state=restored(state);
    nextQuestion(state,unit);
    state=restored(state);
  }
  return {skills,milestones,state};
}

test('20-task review scenario preserves correct-answer rewards and rotates through all six skills',()=>{
  for(const strategy of ['hint','corrected','reveal','alone']){
    const {state,skills,milestones}=run(units[0],3,strategy);
    assert.equal(new Set(skills).size,6);
    assert.equal(unitProgress(state,units[0]).mastered,strategy==='alone'?6:0);
    assert.equal(projectCredits(state,'car'),strategy==='reveal'?0:20);
    assert.deepEqual(milestones,strategy==='reveal'?[]:[5,10,15,20]);
    for (let i=2;i<skills.length;i++) {
      assert.ok(skills[i]!==skills[i-1] || skills[i-1]!==skills[i-2]);
    }
  }
});

test('one supported example crosses pace and profile restore boundaries in every unit',()=>{
  for(const unit of units) for(const pace of [1,3,5,8]){
    const {skills}=run(unit,pace,'hint',2*unit.skills.length);
    assert.deepEqual(skills,unit.skills.flatMap((_,i)=>[i,i]));
    assert.deepEqual(run(unit,pace,'hint',8,1).skills,Array(8).fill(1));
  }
});

test('both experimental setups on each rig allow a unique optimal comparison and survive transfer',()=>{
  const setups={
    car:[15,20],space:[3,5],drill:[5,7],plane:[100,150],undersea:[8,12],rail:[3,4]
  };
  let s=freshState();
  const trials=s.projects.trials={};
  for (const [id,inputs] of Object.entries(setups)){
    for (const input of inputs) {
      const choices=predictions(id,input);
      assert.equal(new Set(choices.map(r=>r.value)).size,3);
      assert.equal(choices.filter(r=>r.setting===input).length,1);
      const guess=choices.find(r=>r.setting!==input).setting;
      const first={input,guess};
      assert.deepEqual(cleanTrial(id,first),first);
      assert.equal(trialReport(id,first).second,null);
      const matches=new Set();
      for (let n=0;n<=200;n++){
        const comparison=benchReading(id,n).setting;
        const report=trialReport(id,{input,guess,comparison});
        if(report?.met)matches.add(comparison);
      }
      assert.equal(matches.size,1,id);
      trials[id]={...first,comparison:[...matches][0]};
      s.projects.credits[id]=20;
      const record=restored(s);
      assert.deepEqual(record.projects.trials[id],trials[id]);
      assert.equal(trialReport(id,record.projects.trials[id]).met,true);
    }
  }
  assert.equal(trialReport('car',{input:20,guess:10}),null);
  assert.equal(trialReport('car',{input:20,guess:20,comparison:15}).met,true);
  assert.equal(trialReport('car',{input:20,guess:20,comparison:10}).met,false);
});

test('legacy saves keep their exact schema and trial imports reject invalid settings',()=>{
  const old=freshState();
  assert.deepEqual(restored(old),old);
  for (const trials of [
    {car:{input:21,guess:20}}, {car:{input:20,guess:20,comparison:11}},
    {car:{input:20,guess:20,comparison:20}}, {car:{input:'20',guess:20}},
    {unknown:{input:20,guess:20}}, {constructor:{}}, null
  ]) {
    const state=freshState();
    state.projects.trials=trials;
    assert.throws(()=>restored(state));
  }
});
