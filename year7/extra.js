// Each experiment updates its model from the pupil's saved decisions. All numeric
// controls are discrete so the same models work with touch, keyboard and mouse.
(() => {
  const ok = message => ({ok:true,message});
  const tryAgain = message => ({ok:false,message});
  const clamp = (v,lo,hi) => Math.max(lo,Math.min(hi,v));
  const valid = (v,allowed,initial) => allowed.includes(v) ? v : initial;
  function stepper(key,label,n,step,min,max,unit) {
    const side = d => {
      const limit = n+d*step<min || n+d*step>max;
      return '<button class="btn" type="button" data-xstep="'+key+'" data-dir="'+d+'" aria-label="'+
        (d===1?'Increase ':'Decrease ')+label+' by '+step+unit+'" aria-disabled="'+limit+'">'+(d===1?'+':'−')+'</button>';
    };
    return '<div class="x-stepper" role="group" aria-label="'+label+'">'+side(-1)+
      '<b aria-live="polite">'+n+unit+'</b>'+side(1)+'</div>';
  }
  function bindStepper(parent,value,step,lo,hi,update) {
    parent.querySelectorAll('[data-xstep]').forEach(b=>b.onclick=()=>{
      const next=clamp(value+step*Number(b.dataset.dir),lo,hi);
      if(next!==value)update({[b.dataset.xstep]:next});
    });
  }
  const forceLevels=[20,30,40,50,60,70];
  function model(s,stage) {
    const drive = stage===1 ? 30 : stage===0 ? valid(s.sail,forceLevels,60) : valid(s.drive,forceLevels,50);
    const drag = stage===1 ? valid(s.track,[30,50],30) : stage===0 ? 30 : valid(s.surface,[20,40,60],20);
    const net=drive-drag;
    // A 20 kg model starts at 4 m/s. Assume constant horizontal forces during
    // each two-second run. The lowest allowed resultant brings it just to rest.
    const speed=4+net/10;
    return {drive,drag,speed,net};
  }

  function buggy({drive,drag,speed}) {
    const xLeft=162-drag*2.05, xRight=230+drive*2.05;
    const panel=198-(drive-20)*0.4;
    const sand=drag>=50 ? '#eab475' : drag>=30 ? '#f0c88c' : '#f4d7ac';
    const wheels = [144,253].map(x=>'<g transform="translate('+x+' 167)"><circle r="16" fill="#142e3f"/><circle r="10" fill="#e4e9e6" stroke="#78929b" stroke-width="2"/><path d="M0-9V9M-9 0H9" stroke="#7994a1" stroke-width="2"/><circle r="4" fill="#ee873b"/></g>').join('');
    return `<div class="x-run">
      <svg role="img" aria-label="A sail buggy moves right. Resistance is ${drag} newtons left. Sail force is ${drive} newtons right." viewBox="0 0 392 200">
        <defs><linearGradient id="xb-sky" x1="0" x2="0" y1="0" y2="1">
          <stop stop-color="#c3e6f4"/><stop offset="1" stop-color="#fff3d4"/>
        </linearGradient><linearGradient id="xb-sail"><stop stop-color="#ffb75e"/><stop offset="1" stop-color="#cd5923"/></linearGradient></defs>
        <path d="M0 0H392V170H0Z" fill="url(#xb-sky)"/>
        <circle cx="309" cy="39" r="25" fill="#fff0c3"/>
        <path d="M0 93 36 90 50 85 84 96 122 76 168 98 186 83 230 104 256 89 285 96 317 80 333 89 353 85 392 97V121H0Z" fill="#94b4bd"/>
        <path d="M0 104 57 89 76 98 99 97 158 109 203 98 302 106 339 96 368 101 392 94V124H0Z" fill="#627f90"/>
        <path d="M0 114H392V156H0Z" fill="#52a9b3"/>
        <path d="M39 121h36m212 5h40M0 134h109m119 5h164" stroke="#d5f6f2" stroke-width="2.2"/>
        <path d="M0 140Q151 152 392 142V200H0Z" fill="${sand}"/>
        <path d="M28 168h55m209 3h58M79 189h85m118 0h56" stroke="#946127" stroke-width="2" opacity=".32"/>
        <g fill="#143441" text-anchor="middle" font-family="DM Sans, sans-serif">
          <text x="83" y="31" font-size="17">Resistance</text><text x="83" y="56" font-size="22" font-weight="700">${drag} N</text>
          <text x="309" y="31" font-size="17">Sail force</text><text x="309" y="56" font-size="22" font-weight="700">${drive} N</text>
        </g>
        <path d="M162 71H${xLeft+12}V64L${xLeft} 76L${xLeft+12} 88V81H162Z" fill="#91391a" stroke="#fff" stroke-width="1"/>
        <path d="M230 71H${xRight-12}V64L${xRight} 76L${xRight-12} 88V81H230Z" fill="#005c56" stroke="#fff" stroke-width="1"/>
        <ellipse cx="199" cy="182" rx="94" ry="5" fill="#543d28" opacity=".22"/>
        <path d="M136 166 200 99 256 166Z" fill="none" stroke="#254957" stroke-width="3"/>
        <path d="M209 15V159" stroke="#173444" stroke-width="4.8"/>
        <path d="M207 17Q${panel} 71 ${panel-39} 129L207 120Z" fill="url(#xb-sail)" stroke="#a13f1e" stroke-width="1.4"/>
        <path d="M206 82L${panel-10} 85L${panel-17} 96 206 94M206 106L${panel-25} 109 ${panel-30} 116 206 112" fill="#fff5d4" opacity=".95"/>
        <path d="M207 16v13l-23-6Z" fill="#007771"/>
        <path d="M121 145Q148 141 167 148L194 149 202 139 214 140 217 150 273 159 264 170 136 170Z" stroke="#173444" stroke-width="2" fill="#107468"/>
        <path d="M163 155l46 1 19 6h-58Z" fill="#fbdc8f"/>
        ${wheels}
      </svg>
      <div class="x-reading"><span><i class="x-startmark"></i> Start <b>4 m/s</b> right</span><span>After 2 s · <b>${speed} m/s</b>${speed?' right':''}</span></div>
      <div class="x-ruler" role="img" aria-label="Speed changes from 4 to ${speed} metres per second over two seconds.">
        <i style="width:${speed*100/9}%"></i><span style="left:${4*100/9}%"></span>
      </div>
      <p class="x-caption">20 kg buggy · steady forces · N means newtons</p>
    </div>`;
  }
  const chooseSurface=(key,label,n,levels)=>'<div class="x-ground" role="group" aria-label="'+label+'">'+levels.map(([v,t])=>
    '<button type="button" data-xground="'+key+'" data-r="'+v+'" aria-pressed="'+(n===v)+'">'+t+'<small>'+v+' N</small></button>').join('')+'</div>';
  function experiment(s,stage) {
    const run=model(s,stage);
    const net=run.net;
    const control = stage===1? '' :
      '<b>Sail force</b>'+stepper(stage===0?'sail':'drive','sail force',run.drive,10,20,70,' N');
    const ground = stage===1? '<b class="x-test-title">Test a surface</b>'+chooseSurface('track','Surface',run.drag,[[30,'Firm sand'],[50,'Soft sand']])+choices(s,'motion',['It turns back.','It slows down but still moves right.','It stops straight away.']) :
      stage===2?'<b>Resistance on a new track</b>'+chooseSurface('surface','Resistance',run.drag,[[20,'Smooth'],[40,'Gravel'],[60,'Sand']]):'';
    const status = stage===0?'<div class="x-status" role="status"><b>Resultant force</b><br>'+(!net?'0 N · balanced':Math.abs(net)+' N to the '+(net>0?'right':'left'))+'</div>':'';
    return '<div class="x-flex">'+buggy(run)+'<div class="x-tools">'+control+ground+status+'</div></div>';
  }
  function connect(stage){
    return (root,s,update)=>{
      bindStepper(root,model(s,stage).drive,10,20,70, update);
      root.querySelectorAll('[data-xground]').forEach(b=>b.onclick=()=>update({[b.dataset.xground]:Number(b.dataset.r)}));
    };
  }
  register('physics2',{
    hook:'Can a moving buggy have balanced forces?',
    skill:'Forces and motion',
    summary:'Change the sail and the track to control a buggy on the beach.',
    souvenir:'My sail buggy test',
    recap:'Balanced forces keep velocity constant. A force opposite to the motion slows a moving buggy down while it is still travelling forwards.',
    takeaway(s){
      const run=model(s,2);
      return 'I used '+run.drive+' N of sail force against '+run.drag+' N of resistance. The buggy slowed from 4 m/s to '+run.speed+' m/s in two seconds.';
    },
    teaching:{
      title:'Which force wins?',
      idea:'A resultant force is the combined effect of the forces. For two forces in opposite directions, subtract the smaller from the larger. The resultant points towards the larger force.',
      picture:'<svg viewBox="0 0 320 92" role="img" aria-label="A box with a 10 newton force to the left and a 30 newton force to the right."><rect x="104" y="31" width="60" height="48" rx="5" fill="#ffd180" stroke="#734e19"/><path d="M104 50H70V43L54 55 70 67V60H104Z" fill="#923a1c"/><path d="M164 50H298V43L314 55 298 67V60H164Z" fill="#08645a"/><g text-anchor="middle" font-size="18" fill="currentColor" font-weight="700"><text x="79" y="22">10 N</text><text x="239" y="22">30 N</text></g></svg>',
      question:'What is the resultant force on this box?',
      choices:['20 N to the right','40 N to the right'],answer:0,
      why:'30 N right and 10 N left leave a resultant force of 20 N right.',
      clue:'The arrows point in opposite directions. Take 10 away from 30.'
    },
    steps:[
      {
        title:'Keep the buggy at a steady speed',
        instruction:'The buggy starts at 4 m/s to the right. Adjust the sail force until its speed stays the same for two seconds.',
        hint:'Compare the lengths of the two force arrows. Can you make them equal?',
        help:'Resistance is 30 N to the left. Set the sail to 30 N to the right. The forces cancel and the moving buggy keeps its speed.',
        render:s=>experiment(s,0),setup:connect(0),action:'Check my forces',
        check(s){
          const {net,speed}=model(s,0);
          return net ? tryAgain('After two seconds the speed is '+speed+' m/s. '+(net>0?'The sail force is larger. Reduce it':'Resistance is larger. Increase the sail force')+' until both forces match.') :
            ok('The forces balance. With a resultant force of 0 N, the buggy keeps moving right at 4 m/s.');
        }
      },
      {
        title:'What changes on soft sand?',
        instruction:'Switch from firm to soft sand. The sail force stays at 30 N. What happens to the buggy over the next two seconds?',
        hint:'Look at the speed and direction after two seconds on soft sand.',
        help:'On soft sand the speed falls from 4 m/s to 2 m/s. A positive speed to the right means the buggy is still moving right.',
        render:s=>experiment(s,1),setup:connect(1),
        check(s){
          if(model(s,1).drag!==50)return tryAgain('Select Soft sand to see how its greater resistance affects the speed.');
          if(s.motion===undefined)return tryAgain('Compare the speed at the start and after two seconds. Pick the statement that matches.');
          if(s.motion===0)return tryAgain('The force points left but the buggy was already moving right. Check the direction after two seconds.');
          if(s.motion===2)return tryAgain('At rest the speed would be 0 m/s. The buggy is still travelling at 2 m/s.');
          return s.motion===1 ? ok('50 N left and 30 N right leave 20 N to the left. This slows the buggy but it is still moving right after two seconds.') : tryAgain('Choose the change you see on soft sand.');
        }
      },
      {
        title:'Design a slower run',
        instruction:'Choose a new track and adjust the sail. Make a resultant force of 20 N to the left while the buggy moves right.',
        hint:'Resistance must be bigger than the sail force. Look for a gap of 20 N.',
        help:'Try Gravel with 40 N of resistance. Lower the sail force to 20 N. What other pair of forces gives the same result?',
        render:s=>experiment(s,2),setup:connect(2),action:'Check my run',
        check(s){
          const {drag,drive,net}=model(s,2);
          if(net===-20)return ok(drag+' N left minus '+drive+' N right leaves 20 N left. The buggy slows to 2 m/s. Different pairs of forces can give the same result.');
          if(net===20)return tryAgain('The gap is 20 N, but the larger force points right. Make resistance the larger force.');
          if(drag===20)return tryAgain('The Smooth track has only 20 N of resistance. Choose a track with more resistance so it can exceed the sail force by 20 N.');
          if(net>=0)return tryAgain('The sail force must be less than the resistance to make the resultant point left.');
          return tryAgain('The resultant is '+Math.abs(net)+' N to the left. '+(net<-20?'Increase':'Decrease')+' the sail force to make the difference 20 N.');
        }
      }
    ],
    reviews:[
      {question:'A cyclist travels straight at a constant speed. The forward force is 90 N. What is the total backward force?',options:['0 N','45 N','90 N'],correct:2,why:'Constant velocity means zero resultant force. The total backward force must balance the forward force.'},
      {question:'A lift is moving up. For a moment, its weight is greater than the upward pull. What happens immediately?',options:['It speeds up.','It slows down.','It instantly changes direction.'],correct:1,why:'The resultant force points down. It reduces the lift’s upward speed before it can reverse direction.'},
      {question:'Two pupils pull a rope in opposite directions, one with 80 N left and one with 55 N right. What is the resultant force on the rope?',options:['25 N left','25 N right','135 N left'],correct:0,why:'Subtract the smaller pull from the larger one. The 80 N pull is to the left, so the resultant is 25 N left.'}
    ]
  });

  // A small spreadsheet model. The pupil selects the corners of a range in
  // either order. SUM includes the whole rectangle and is recalculated on edit.
  const beaches=['Qurum','Seeb','Yiti'];
  const cells=['B2','B3','B4','C2','C3','C4'];
  function tableData(s,stage){
    const yiti=stage===2 && Number.isInteger(s.yiti) ? clamp(s.yiti,0,9) : 3;
    return {B2:7,B3:5,B4:3,C2:4,C3:6,C4:yiti};
  }
  function rangeModel(s,stage) {
    const selected=stage===0 ? [s.cell] : stage===1 ? s.tue : s.wed;
    const pair=Array.isArray(selected) ? selected.filter(v=>cells.includes(v)).slice(0,2):[];
    const [first,last]=pair;
    const data=tableData(s,stage);
    if(!last)return {pair,selected:pair,total:null,data};
    const covered=cells.filter(k=>(first[0]!==last[0] || k[0]===first[0]) &&
      Number(k[1])>=Math.min(first[1],last[1]) && Number(k[1])<=Math.max(first[1],last[1]));
    return {pair,selected:covered,total:covered.reduce((sum,k)=>sum+data[k],0),data};
  }
  function chart(t,w) {
    const scale=Math.max(20,t||0,w||0);
    return '<div class="x-chart" role="group" aria-label="New nests by day">'+
      [['Tue',t],['Wed',w]].map(([day,n])=>'<div class="x-barline"><span>'+day+'</span><span class="x-bar"><i style="width:'+Math.round((n||0)*100/scale)+'%"></i></span><b>'+(n??'–')+'</b></div>').join('')+'</div>';
  }
  function sheet(s,stage){
    const {pair,selected,total,data}=rangeModel(s,stage);
    const [first,last]=pair;
    const t=stage===1?total:stage===2?15:null, w=stage===2?total:null;
    const grid='<table class="x-sheet" aria-label="Fictional survey of new turtle nests">'+
      '<thead><tr><td></td><th scope="col">A</th><th scope="col">B</th><th scope="col">C</th></tr></thead>'+
      '<tbody><tr><th scope="row">1</th><td>Beach</td><td>Tue</td><td>Wed</td></tr>'+
      beaches.map((beach,i)=>'<tr><th scope="row">'+(2+i)+'</th><td>'+beach+'</td>'+
        ['B','C'].map(col=>{
          const id=col+(i+2),day=col==='B'?'Tuesday':'Wednesday';
          return '<td><button type="button" aria-label="'+id+', '+beach+', '+day+', '+data[id]+' new nests" aria-pressed="'+selected.includes(id)+'" data-xcell="'+id+'">'+data[id]+'</button></td>';
        }).join('')+'</tr>').join('')+
      '<tr><th scope="row">5</th><td>Total</td><td class="'+(stage===1?'x-target':'')+'">'+(t??'–')+'</td><td class="'+(stage===2?'x-target':'')+'">'+(w??'–')+'</td></tr></tbody></table>';
    let text;
    if(stage===0){
      text=first ? '<b>'+first+' · '+data[first]+' nests</b><br>'+beaches[Number(first[1])-2]+' on '+(first[0]==='B'?'Tuesday':'Wednesday') : 'Select a count to see its cell reference.';
    }else{
      text='<span class="x-formula"><b>'+(stage===1?'B5':'C5')+'</b> =SUM('+(first||'…')+':'+(last||'…')+')</span>'+
        '<span class="x-action">'+(!first?'Select the first count.':!last?'Now select the last count.':'Select a count to start a new range.')+'</span>';
    }
    const formula='<div class="x-status" role="status">'+text+'</div>';
    const intro='<p><b>Read a cell reference</b><br>The column letter comes first. The row number comes second.</p>';
    const tip='<p><b>SUM adds a range.</b><br>A colon means “through”. Include both ends and every cell between them.</p>';
    const editor='<div class="x-editor"><span class="x-label"><b>C4 · Yiti</b><br>First report 3</span>'+stepper('yiti','Yiti Wednesday count',data.C4,1,0,9,'')+'</div>';
    const compare='<div class="x-compare" role="group" aria-label="Day with more new nests">'+
      ['Tuesday','Wednesday'].map((day,index)=>'<button type="button" data-xday="'+index+'" aria-pressed="'+(s.busier===index)+'">'+day+'</button>').join('')+'</div>';
    return '<div class="x-flex x-book"><div><div class="x-caption">New turtle nests · sample data</div>'+grid+'</div><div class="x-tools">'+
      (stage===0?intro+formula:stage===1?tip+formula:editor+formula+chart(t,w)+compare)+'</div></div>';
  }
  function connectSheet(stage) {
    return (root,s,update)=>{
      root.querySelectorAll('[data-xcell]').forEach(b=>b.onclick=()=>{
        const cell=b.dataset.xcell;
        if(stage===0){update({cell});return;}
        const {pair}=rangeModel(s,stage);
        update({[stage===1?'tue':'wed']:pair.length===1 ? [pair[0],cell] : [cell]});
      });
      root.querySelectorAll('[data-xday]').forEach(b=>b.onclick=()=>update({busier:Number(b.dataset.xday)}));
      bindStepper(root,tableData(s,stage).C4,1,0,9,update);
    };
  }
  function rangeProblem(s,stage) {
    const {pair,selected}=rangeModel(s,stage);
    const name=stage===1?'Tuesday':'Wednesday',col=stage===1?'B':'C';
    if(!pair.length)return 'Select the first count in column '+col+' for '+name+'.';
    if(pair.length===1)return 'Select a second cell to complete the range. Choose a count at the other end of the column.';
    if(selected.some(k=>k[0]!==col))return 'Part of this range is from another day. Select both ends again in column '+col+' for '+name+'.';
    if(selected.length!==3)return 'The highlighted range covers '+selected.length+(selected.length===1?' beach.':' beaches.')+' Include all three, from '+col+'2 to '+col+'4.';
    return '';
  }
  register('ict2',{
    hook:'Which day had more turtle nests?',
    skill:'Spreadsheets and charts',
    summary:'Build formulas for a beach survey, fix a report and see the chart update.',
    souvenir:'My turtle survey spreadsheet',
    recap:'A cell reference gives the column and row. SUM adds a range of cells and updates its result when a value in the range changes.',
    takeaway(s) {
      const r=rangeModel(s,2);
      return 'My formula =SUM('+r.pair.join(':')+') counted '+r.total+' nests on Wednesday. We counted 15 on Tuesday, so Wednesday had '+(r.total-15)+' more.';
    },
    teaching:{
      title:'Read across, then down',
      idea:'The letter tells you which column to use. Find the row by its number. The formula =SUM(B2:B4) adds cells B2, B3 and B4.',
      picture:'<table class="x-sheet x-mini" aria-label="Practice spreadsheet"><thead><tr><td></td><th>A</th><th>B</th></tr></thead><tbody><tr><th>1</th><td>Pen</td><td>Count</td></tr><tr><th>2</th><td>Blue</td><td>2</td></tr><tr><th>3</th><td>Red</td><td>5</td></tr><tr><th>4</th><td>Black</td><td>4</td></tr></tbody></table>',
      question:'What will =SUM(B2:B4) show?',
      choices:['6','11'],answer:1,
      why:'The range includes every cell from B2 to B4. Adding 2, 5 and 4 gives 11.',
      clue:'Six is the sum of the two ends. Include the middle cell B3 as well.'
    },
    steps:[
      {
        title:'Find a survey record',
        instruction:'This sheet lists new turtle nests. Select cell B3 to find its count.',
        hint:'Use the letters at the top and the row numbers on the left.',
        help:'Start under B, which is Tuesday. Move down to row 3, which is Seeb. Select the cell where they meet.',
        render:s=>sheet(s,0), setup:connectSheet(0), action:'Check the cell',
        check(s){
          if(!cells.includes(s.cell))return tryAgain('Select one of the six counts. The letter and number will tell you which cell you chose.');
          if(s.cell==='B3')return ok('B means Tuesday in this sheet. Row 3 is Seeb. Together B3 points to 5 new nests.');
          return s.cell[0]==='B'? tryAgain('You found column B. Now look for row 3 on the left.') :
            tryAgain('Your cell is in column C. Look one column to the left, under B, and find row 3.');
        }
      },
      {
        title:'Build a total that stays up to date',
        instruction:'Build a SUM formula in B5 for Tuesday. Select the first and last counts to include all three beaches.',
        hint:'Tuesday’s counts are in column B. Look for the first and last beach in that column.',
        help:'Select B2, then B4. The range B2:B4 also includes B3, so all three counts are added.',
        render:s=>sheet(s,1), setup:connectSheet(1),action:'Check my formula',
        check(s){
          const problem=rangeProblem(s,1);
          return problem?tryAgain(problem):ok('Your range includes 7, 5 and 3. The total in B5 is 15. If one count changes, the formula will use the new value.');
        }
      },
      {
        title:'Can one correction change the result?',
        instruction:'Total Wednesday’s counts in C5. Add four more nests to Yiti’s first report in C4, then choose the day with more nests.',
        hint:'Select both ends of Wednesday’s counts. Change the Yiti number using + or − and watch the chart update.',
        help:'Select C2, then C4. Raise the first report of 3 to 7. Compare the new Wednesday total of 17 with Tuesday’s 15.',
        render:s=>sheet(s,2), setup:connectSheet(2),action:'Check the report',
        check(s){
          const problem=rangeProblem(s,2);
          if(problem)return tryAgain(problem);
          if(s.yiti!==7)return tryAgain(s.yiti===4?'Four is the increase. Add it to the original three nests.':'Yiti’s first report was 3 nests. Add four to that number using the C4 controls.');
          if(s.busier===undefined)return tryAgain('Both totals are ready. Choose the day with the longer bar.');
          return s.busier===1 ? ok('The Wednesday total rose from 13 to 17. Your corrected chart shows two more nests on Wednesday than on Tuesday.') :
            tryAgain('Tuesday has 15. Check the updated total in C5 after the correction.');
        }
      }
    ],
    reviews:[
      {question:'A table shows book titles in column A, authors in B and prices in C. Which cell holds the price for row 6?',options:['C6','B6','6C'],correct:0,why:'Start with the price column C, then follow it to row 6.'},
      {question:'A sports club records five team scores in D3, D4, D5, D6 and D7. Which formula adds all five?',options:['=D3+D7','=SUM(D3:D6)','=SUM(D3:D7)'],correct:2,why:'The range D3:D7 includes both endpoints and all three scores in between.'},
      {question:'A chart uses the total =SUM(B2:B5). B3 changes from 4 to 9. The other cells stay the same. What happens to the total?',options:['It stays the same.','It rises by 5.','It rises by 9.'],correct:1,why:'B3 is inside the range. The new value replaces 4, so the sum rises by 9 − 4 = 5.'}
    ]
  });
})();
