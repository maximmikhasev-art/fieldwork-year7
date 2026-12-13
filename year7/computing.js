(() => {
  const moves = {
    U: {word:'Up',    dx: 0, dy:-1, angle:0},
    R: {word:'Right', dx: 1, dy: 0, angle:90},
    D: {word:'Down',  dx: 0, dy: 1, angle:180},
    L: {word:'Left',  dx:-1, dy: 0, angle:270}
  };
  const levels = [
    {key:'reefPlan', length:5, goal:'D1', coral:['B2','A1','E3']},
    {key:'reefFix', length:5, goal:'D1', coral:['C2','A1','E2']},
    {key:'reefLoop', length:3, goal:'E1', coral:['A2','B1','D3']}
  ];
  const original = 'RURRR';
  const cellName = (x,y) => 'ABCDE'[x] + (y+1);
  const cellX = x => 53 + 61*x;
  const cellY = y => 49 + 60*y;

  // Both the trace and the assessment run this interpreter, including the first blocked move.
  function run(index, state) {
    const level = levels[index];
    let code = state[level.key];
    if (typeof code !== 'string' || !/^[URDL]*$/.test(code) || code.length > level.length) code = '';
    if (index === 1 && code.length !== level.length) code = original;
    const repeat = index === 2 && [2,3].includes(state.reefTimes) ? state.reefTimes : 1;
    const complete = code.length === level.length;
    const commands = code.repeat(complete ? repeat : 1);
    let x = 0, y = 2, heading = 90, issue = '';
    const trail = [[x,y]];
    for (const letter of commands) {
      const move = moves[letter];
      const nx = x + move.dx;
      const ny = y + move.dy;
      if (nx < 0 || nx >= 5 || ny < 0 || ny >= 3) {
        issue = 'Move ' + trail.length + ' goes off the map.';
        break;
      }
      if (level.coral.includes(cellName(nx,ny))) {
        issue = 'Move ' + trail.length + ' hits coral at ' + cellName(nx,ny) + '.';
        break;
      }
      x = nx;
      y = ny;
      heading = move.angle;
      trail.push([x,y]);
    }
    const at = cellName(x,y);
    return {level, code, repeat, complete, trail, x, y, heading, issue, at,
      arrived: !issue && complete && at === level.goal};
  }

  const coral = `<g stroke-linecap="round">
    <ellipse cy="15" rx="23" ry="7" fill="#96ccc3"/>
    <path d="M-21 14 Q-16 5 -8 11 Q-2 15 2 9 Q13 3 21 14 Q9 20 -21 14" fill="#b98a6c" stroke="#75513e"/>
    <g fill="none" stroke="#a03e2b" stroke-width="6">
      <path d="M-4 11 Q-6 -1 -2 -9 L-3 -17 M-4 3 Q-18 1 -17 -8 M-12 -1 L-10 -13 M-3 -6 L5 -9 L8 -17 M5 11 Q5 0 16 -1 L18 -10 M8 3 L7 -2"/>
    </g>
    <path d="M-4 11 Q-6 -1 -2 -9 L-3 -17 M-4 3 Q-18 1 -17 -8 M-12 -1 L-10 -13 M-3 -6 L5 -9 L8 -17 M5 11 Q5 0 16 -1 L18 -10 M8 3 L7 -2" fill="none" stroke="#f67c52" stroke-width="3.5"/>
    <circle cx="-1" cy="12" r="4" fill="#ffa86d"/><circle cx="12" cy="11" r="3.5" fill="#e7b583"/>
  </g>`;
  const turtle = `<g stroke="#154d43" stroke-linejoin="round" stroke-width="1.3" fill="#75b965">
    <path d="M-6 -9 Q-24 -13 -26 10 Q-17 1 -9 3 M6 -9 Q24 -13 26 10 Q17 1 9 3"/>
    <path d="M-9 7 Q-19 15 -13 21 L-5 12 M9 7 Q19 15 13 21 L5 12"/>
    <path d="M-3 -9 Q-10 -22 0 -24 Q10 -22 3 -9 Z"/>
    <circle cx="-4" cy="-19" r="1" fill="#142e35"/><circle cx="4" cy="-19" r="1" fill="#142e35"/>
    <path d="M0 -15 C-18 -14 -17 10 0 18 C17 10 18 -14 0 -15Z" fill="#c6d872"/>
    <path d="M0 -12 C-14 -11 -13 9 0 15 C13 9 14 -11 0 -12 Z" fill="#337459"/>
    <path d="M0 -8 L6 -4 L6 3 L0 8 L-6 3 L-6 -4 Z M0 -8 V-13 M0 8 V14 M-6 -4 L-10 -6 M6 -4 L10 -6 M-6 3 L-10 5 M6 3 L10 5" fill="#528f50" stroke="#e0e098" stroke-width="1"/>
  </g>`;
  const flag = `<g stroke="#67461b" stroke-linejoin="round">
    <ellipse cx="-4" cy="16" rx="16" ry="4" fill="#f8d890" stroke-width="1.2"/>
    <path d="M-7 15 V-17" stroke-width="3"/><path d="M-6 -17 L19 -9 L-6 -1 Z" fill="#ffc94c" stroke-width="1.6"/>
  </g>`;

  function drawMap(model) {
    const {level,trail,x,y,at,heading,arrived} = model;
    const names = level.coral.join(', ');
    const description = 'Reef grid. Columns A to E go right, rows 1 to 3 go down. Start A3. Flag ' +
      level.goal + '. Coral at ' + names + '. Turtle now at ' + at + '.';
    let grid = '';
    for (let col = 0; col < 5; col++) {
      grid += `<text x="${cellX(col)}" y="14">${'ABCDE'[col]}</text>`;
      for (let row = 0; row < 3; row++) {
        const cell = cellName(col,row);
        const fill = (col+row)%2 ? '#d0eee7' : '#dcf4ed';
        grid += `<g transform="translate(${cellX(col)} ${cellY(row)})">
          <rect x="-30" y="-29.5" width="60" height="59" fill="${fill}"/>
          <path d="M-23 -17 q4 -4 8 0 t8 0 M8 19 q4 -4 8 0 t8 0" fill="none" stroke="#b8e1d8" stroke-width="1.3"/>
          ${level.coral.includes(cell) ? coral : ''}
          ${cell===level.goal && !arrived ? flag : ''}
          ${cell==='A3' && at!=='A3' ? '<circle r="8" fill="white" stroke="#195e7d" stroke-width="3"/>' : ''}
        </g>`;
      }
    }
    const points = trail.map(([px,py]) => cellX(px)+','+cellY(py)).join(' ');
    const trace = trail.length > 1
      ? `<polyline points="${points}" fill="none" stroke="white" stroke-width="9" stroke-linejoin="round"/>
         <polyline points="${points}" fill="none" stroke="#185d7d" stroke-width="4.5" stroke-dasharray="4 6" stroke-linecap="round"/>` : '';
    return `<svg class="reef-map" viewBox="0 0 334 205" role="img" aria-label="${description}">
      <rect x="22" y="18" width="307" height="182" rx="2" fill="#699b9a"/>
      ${grid}
      <text x="10" y="53">1</text><text x="10" y="113">2</text><text x="10" y="173">3</text>
      ${trace}
      <g transform="translate(${cellX(x)} ${cellY(y)}) rotate(${heading})">
        ${arrived ? '<circle r="26" fill="#ffeca7" stroke="#ac7910" stroke-width="2.2"/>' : ''}
        ${turtle}
      </g>
    </svg>`;
  }

  function arrow(letter) {
    return `<svg height="21" width="21" viewBox="0 0 24 24" aria-hidden="true">
      <path transform="rotate(${moves[letter].angle} 12 12)" d="M12 21 V3 M4 11 L12 3 L20 11" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.6"/>
    </svg>`;
  }
  function selectedSlot(state) {
    return Number.isInteger(state.reefEdit) && state.reefEdit>=0 && state.reefEdit<5 ? state.reefEdit : -1;
  }
  function controls(index,state,model) {
    const {code, level, issue, trail, repeat, complete} = model;
    const repair = index===1;
    const selected = selectedSlot(state);
    const full = repair ? selected===-1 : complete;
    const slots = [];
    for (let i=0; i<level.length; i++) {
      const letter = code[i];
      const label = 'Command '+(i+1)+', '+(letter ? moves[letter].word : 'empty');
      const fault = issue && (trail.length-1)%level.length===i;
      const slotClass = 'reef-slot' + (fault ? ' reef-blocked' : '');
      const slotText = `<span>${i+1}</span>${letter ? arrow(letter) : '<span class="reef-empty">·</span>'}`;
      slots.push(repair
        ? `<button type="button" class="${slotClass}" data-reef-slot="${i}" aria-label="Edit ${label}${fault?', blocked':''}" aria-pressed="${selected===i}">${slotText}</button>`
        : `<span class="${slotClass}" role="img" aria-label="${label}">${slotText}</span>`);
    }
    const directions = Object.entries(moves).map(([letter,m]) =>
      `<button type="button" data-reef-move="${letter}" ${full?'disabled':''}>${arrow(letter)}${m.word}</button>`).join('');
    const repeatControl = index===2
      ? `<div class="reef-count" role="group" aria-label="Number of runs">
        <strong>Run block</strong>
        ${[1,2,3].map(n=>`<button type="button" data-reef-times="${n}" aria-pressed="${n===repeat}" aria-label="${n} ${n===1?'time':'times'}">${n}×</button>`).join('')}
      </div>` : '';
    const editing = selected===-1 ? 'Choose a command to replace' : 'Replace command '+ (selected+1);
    const caption = repair ? editing : index===2 ? 'Commands in the block' : 'Your commands';
    const tools = repair
      ? '<button type="button" data-reef-reset>Restore original</button>'
      : `<button type="button" data-reef-undo ${!code?'disabled':''}>Undo</button>
         <button type="button" data-reef-reset ${!code?'disabled':''}>Clear</button>`;
    return `<div class="reef-controls">
      <strong class="reef-caption">${caption}</strong>
      <div class="reef-slots" role="group" aria-label="Command sequence">${slots.join('')}</div>
      <div class="reef-directions" role="group" aria-label="Directions">${directions}</div>
      ${repeatControl}
      <div class="reef-tools">${tools}</div>
    </div>`;
  }
  function render(index,state) {
    const model = run(index,state);
    const {at, issue, arrived, level, complete, repeat, code} = model;
    let status = 'Turtle at ' + at + '. Flag at ' + level.goal + '.';
    if (index===2 && complete) status += ' ' + repeat*code.length + ' moves.';
    if (arrived) status='You reached the flag at ' + at + ' in ' + (model.trail.length-1) + ' moves.';
    if (issue) status = issue + ' Stopped at ' + at + '.';
    return `<div class="reef-lab">
      <div class="reef-chart">${drawMap(model)}
        <p class="reef-status" role="status">${status}</p>
      </div>
      ${controls(index,state,model)}
    </div>`;
  }
  function setup(index,root,state,update) {
    const {code,level} = run(index,state);
    const repair = index===1;
    const selected = selectedSlot(state);
    root.querySelectorAll('[data-reef-slot]').forEach(button => {
      button.onclick = () => update({reefEdit:Number(button.dataset.reefSlot)});
    });
    root.querySelectorAll('[data-reef-move]').forEach(button => {
      const letter = button.dataset.reefMove;
      button.onclick = () => {
        if (repair) {
          if (selected<0) return;
          const fixed = original.slice(0,selected) + letter + original.slice(selected+1);
          update({reefFix:fixed});
        } else if (code.length<level.length) {
          update({[level.key]:code+letter});
        }
      };
    });
    root.querySelectorAll('[data-reef-times]').forEach(button => {
      button.onclick = () => update({reefTimes:Number(button.dataset.reefTimes)});
    });
    if (!repair) root.querySelector('[data-reef-undo]').onclick = () => update({[level.key]:code.slice(0,-1)});
    root.querySelector('[data-reef-reset]').onclick = () => update(repair
      ? {reefFix:original,reefEdit:-1}
      : {[level.key]:'',reefTimes:1});
  }
  function assess(index,state) {
    const {issue,arrived,complete,code,repeat,at,level} = run(index,state);
    if (index===1 && code===original) {
      return {ok:false, message:'The turtle stops at B2. Select command 3, then choose a direction that avoids C2.'};
    }
    if (issue) {
      const fix = index===1 ? 'Try replacing command 3 in the original route.' :
        index===2 && repeat===3 ? 'Check what happens after two runs.' :
        'Undo moves back to the blocked command and try another direction.';
      return {ok:false,message:issue+' '+fix};
    }
    if (!complete) return {ok:false,message:'The turtle is at '+at+'. Fill the remaining command slots to reach '+level.goal+'.'};
    if (index===2 && repeat===1) {
      return {ok:false,message:'One run uses three moves. How many runs give six moves?'};
    }
    if (!arrived) return {ok:false,message:'The route ends at '+at+'. Compare its column and row with '+level.goal+' and adjust your arrows.'};
    return {ok:true,message:[
      'Your sequence gets the turtle to D1. Each command starts where the last one ended.',
      'You changed command 3 to Up. From B2 the turtle now reaches B1 and passes above the coral. Finding and fixing a mistake is called debugging.',
      'Three commands run twice made six moves. Repeating the same block of instructions is called a loop.'
    ][index]};
  }
  const content = [
    {
      title:'Plan a route',
      instruction:'Use five arrows to guide the turtle from A3 to the flag at D1. Each arrow moves one square, and the orange coral blocks the way.',
      action:'Check my route',
      hint:'Count how many columns to the right and how many rows up you need to move.',
      help:'Move right twice to C3. From there, look for a way to reach the top row without touching coral.'
    },
    {
      title:'Repair the route',
      instruction:'The route to D1 stops at coral. Choose one numbered command, then pick a replacement arrow. Each fix changes one command in the original route.',
      action:'Check my fix',
      hint:'Follow the path from A3. Right then Up puts you at B2. Where does the next arrow try to go?',
      help:'C2 is blocked. Changing the third command to Up takes the turtle to B1, where both remaining Right moves are safe.'
    },
    {
      title:'Make three commands do six moves',
      instruction:'Reach E1 from A3 using a block of three arrows. Choose how many times to run it. The block repeats once all its slots are filled.',
      action:'Check my loop',
      hint:'The whole journey needs four moves right and two up. What would half of those moves be?',
      help:'Try two Right arrows and one Up arrow. Choose 2× to run that same block twice. Can you find another order that also works?'
    }
  ];
  register('computing',{
    steps:content.map((item,index)=>({
      ...item,
      render:state=>render(index,state),
      setup:(root,state,update)=>setup(index,root,state,update),
      check:state=>assess(index,state)
    })),
    souvenir:'A turtle route written as a loop',
    recap:'A sequence runs in order. Debugging fixes a mistake. A loop runs the same block again.',
    takeaway(state){
      const {code,repeat} = run(2,state);
      return code.split('').map(ch=>moves[ch].word).join(', ')+' — '+repeat+' runs from A3 to E1.';
    },
    reviews:[
      {
        question:'A dancer repeats the block “clap, step, step” three times. How many steps does the dancer take?',
        options:['3 steps','6 steps','9 steps'],correct:1,
        why:'There are two steps in each block. Three runs give six steps and three claps.'
      },
      {
        question:'A printer should print a page before folding it. Its program says “fold, print, stack”. Which fix puts the actions in the right order?',
        options:['Print, fold, stack','Stack, fold, print','Fold, stack, print'],correct:0,
        why:'Swapping the first two commands puts printing before folding and leaves stacking last.'
      },
      {
        question:'A light flashes blue, blue, gold, blue, blue, gold. Which block produces this pattern when run twice?',
        options:['Blue, gold','Blue, gold, blue','Blue, blue, gold'],correct:2,
        why:'The first three colours repeat in the same order. One run ends with gold and the next starts with blue.'
      }
    ]
  });
})();
