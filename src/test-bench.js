// These are deterministic classroom models. Each rig changes one independent
// variable and makes its assumptions explicit on the instrument itself.
const number = value => Number(value.toFixed(3));
const format = (value, unit) => String(number(value)) + (unit ? ' ' + unit : '');

const rigs = {
  car: {
    title: 'Wind-tunnel console', control: 'Air speed', inputUnit: 'm/s',
    result: 'Model drag force', outputUnit: 'N', min: 0, max: 30, step: 5, start: 10, chartMax: 18,
    description: 'In this model tunnel, the car shape stays fixed. Double the air speed and the drag force becomes four times as large.',
    calculate: speed => 0.02 * speed ** 2,
    formula: speed => '0.02 × ' + speed + '²',
  },
  space: {
    title: 'Solar-array console', control: 'Panels connected', inputUnit: 'panels', singular: 'panel',
    result: 'Electrical power', outputUnit: 'W', min: 0, max: 8, step: 1, start: 2, chartMax: 100,
    description: 'In this bench test, every panel receives the same light and supplies 12.5 watts. Connect panels to change the total power.',
    calculate: panels => panels * 12.5,
    formula: panels => panels + ' × 12.5',
  },
  drill: {
    title: 'Core-recovery console', control: 'Complete core runs', inputUnit: 'runs', singular: 'run',
    result: 'Length of core recovered', outputUnit: 'm', min: 0, max: 12, step: 1, start: 4, chartMax: 9,
    description: 'This test assumes each run recovers an intact 0.75-metre core. Add runs to see how much material reaches the sample tray.',
    calculate: runs => runs * 0.75,
    formula: runs => runs + ' × 0.75',
  },
  plane: {
    title: 'Wing-load console', control: 'Test mass', inputUnit: 'g',
    result: 'Wingtip deflection', outputUnit: 'mm', min: 0, max: 200, step: 25, start: 50, chartMax: 8,
    description: 'In this small wing model, each 25 grams of added mass bends the tip down by 1 millimetre. Change the mass and measure the bend from the unloaded position.',
    calculate: mass => mass / 25,
    formula: mass => mass + ' ÷ 25',
  },
  undersea: {
    title: 'Pressure-chamber console', control: 'Simulated water depth', inputUnit: 'm',
    result: 'Gauge pressure', outputUnit: 'kPa', min: 0, max: 20, step: 2, start: 6, chartMax: 200,
    description: 'The chamber gauge reads zero at the surface. This model adds 10 kilopascals of water pressure per metre of depth. Change the depth to test the gauge.',
    calculate: depth => depth * 10,
    formula: depth => depth + ' × 10',
  },
  rail: {
    title: 'Braking-test console', control: 'Time after braking starts', inputUnit: 's',
    result: 'Wheel rim speed', outputUnit: 'm/s', min: 0, max: 8, step: 1, start: 2, chartMax: 2,
    description: 'The wheel rim starts at 2 metres per second on this model test stand. Braking reduces its speed by 0.25 metres per second each second. Select a time to see when it stops.',
    calculate: seconds => 2 - 0.25 * seconds,
    formula: seconds => '2 − (0.25 × ' + seconds + ')',
  },
};

export function benchReading(projectId, setting) {
  if (!Object.hasOwn(rigs, projectId)) return null;
  const rig = rigs[projectId];
  const input = typeof setting === 'number' || (typeof setting === 'string' && setting.trim()) ? Number(setting) : NaN;
  const rounded = Number.isFinite(input) ? rig.min + Math.round((input - rig.min) / rig.step) * rig.step : rig.start;
  const selected = Math.min(rig.max, Math.max(rig.min, rounded));
  const value = number(rig.calculate(selected));
  return {
    setting: selected, value,
    inputText: format(selected, selected === 1 && rig.singular ? rig.singular : rig.inputUnit),
    outputText: format(value, rig.outputUnit),
    formula: rig.formula(selected),
  };
}

// Charts use fixed axes for the entire trial so changing a control or pinning
// a reference never rescales a measurement.
// Pupil-selected experiments. A record holds only input settings. Displayed
// measurements are regenerated from the rig so a backup cannot change the maths.
// The 'guess' is the dial setting whose output matches the pupil's prediction.
const experiments = {
  car: {
    inputs:[15,20],
    prompt:'Can you spot how the drag changes as the air moves faster?',
    goal:'Find the fastest available air speed that keeps drag at least 3 N below your first test.',
    select:(a,b) => a.value-b.value >= 3, prefer:'highest'
  },
  space: {
    inputs:[3,5],
    prompt:'All the panels get the same light. What happens if you connect more?',
    goal:'Use the fewest panels that give at least 20 W more than your first test.',
    select:(a,b) => b.value-a.value >= 20, prefer:'lowest'
  },
  drill: {
    inputs:[5,7],
    prompt:'Each complete run adds the same length of core. How much will the tray hold?',
    goal:'Find the fewest runs that recover at least 2 m more core than your first test.',
    select:(a,b) => b.value-a.value >= 2, prefer:'lowest'
  },
  plane: {
    inputs:[100,150],
    prompt:'Each extra mass bends the model wing by the same amount. How far will the tip move?',
    goal:'Find the largest test mass that keeps the bend at or below half your first reading.',
    select:(a,b) => b.value*2 <= a.value, prefer:'highest'
  },
  undersea: {
    inputs:[8,12],
    prompt:'The gauge reads zero at the surface. What will it read further down?',
    goal:'Find the shallowest setting where the gauge reads at least 50 kPa above your first test.',
    select:(a,b) => b.value-a.value >= 50, prefer:'lowest'
  },
  rail: {
    inputs:[3,4],
    prompt:'The wheel starts at 2 m/s and slows by the same amount every second. How fast will it turn?',
    goal:'Find the first whole second at which the wheel rim speed is at most half your first reading.',
    select:(a,b) => b.value*2 <= a.value, prefer:'lowest'
  }
};

export function predictions(id, input) {
  if (!Object.hasOwn(experiments,id) || !experiments[id].inputs.includes(input)) return [];
  const rig = rigs[id];
  const choices = [-1,0,1].map(i=>benchReading(id,input+i*rig.step));
  const rotation = (input / rig.step + Object.keys(rigs).indexOf(id)) % choices.length;
  return choices.slice(rotation).concat(choices.slice(0,rotation));
}

export function cleanTrial(id, value) {
  if (!value || typeof value!=='object' || Array.isArray(value)) return null;
  const {input,guess,comparison} = value;
  if (!predictions(id,input).some(option=>option.setting===guess)) return null;
  const record = {input,guess};
  if (comparison!==undefined) {
    if (!Number.isFinite(comparison) || comparison===input || benchReading(id,comparison).setting!==comparison) return null;
    record.comparison = comparison;
  }
  return record;
}

export function trialReport(id,value) {
  const trial=cleanTrial(id,value);
  if (!trial) return null;
  const spec=experiments[id], rig=rigs[id];
  const first=benchReading(id,trial.input), prediction=benchReading(id,trial.guess);
  const result={first,prediction,goal:spec.goal,second:null,met:false,message:''};
  if (trial.comparison===undefined) return result;
  const second=benchReading(id,trial.comparison);
  const chosen=spec.select(first,second);
  // Test the neighbour in the direction of improvement. All six constraints
  // are monotone across these discrete classroom dial settings.
  const direction=spec.prefer==='highest'?1:-1;
  const next=benchReading(id,second.setting+rig.step*direction);
  const best=chosen && (next.setting===second.setting || !spec.select(first,next));
  const amount=number(Math.abs(second.value-first.value));
  const difference=format(amount,rig.outputUnit)+(second.value>first.value?' higher':' lower')+' than your first result.';
  const advice=best?'Your setting meets the goal. One more step would miss the limit.':
    chosen?'Inside the limit. Try one step '+(direction>0?'up':'down')+' on the dial.':
    'Outside the limit. Try moving the dial '+(direction>0?'down':'up')+'.';
  return {...result,second,met:best,message:difference+' '+advice};
}

// Shared visual experiments use the same values as the feedback engine.
export function trialDefinition(projectId){
  if(!Object.hasOwn(experiments,projectId))throw new RangeError('Unknown experiment');
  return {rig:rigs[projectId],spec:experiments[projectId]};
}
