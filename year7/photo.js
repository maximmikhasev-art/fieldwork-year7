function readRaceDraft(s){
 const r={};
 r.page=['decision','first','newcase','maker','report'].includes(s?.page)?s.page:'first';
 r.trials=Array.isArray(s?.trials)?[...new Set(s.trials.filter(v=>[8,9,10].includes(v)))]:[];
 for(const k of ['penalty','limit'])r[k]=[8,9,10].includes(s?.[k])?s[k]:null;
 for(const k of ['guess','second','verdict'])r[k]=['A tie','Pearl','Reef'].includes(s?.[k])?s[k]:null;
 for(const k of ['tie','official','mytime','rtime','padd'])r[k]=typeof s?.[k]==='string'?s[k].slice(0,8):'';
 r.revealed=!!s?.revealed;r.hiding=!!s?.hiding;
 return r;
}
addMission('race',{
 title:'Photo finish',description:'Judge a model boat race in Mutrah. Can a single hundredth of a second change the winner?',
 init:()=>({}),clean:r=>({signed:!!r?.signed,tested:readRaceDraft({trials:r?.tested}).trials,rematch:r?.rematch===true}),
 check:s=>({ok:s.signed&&s.tested.length>0}),
 summary:s=>'I judged '+(s.rematch?'two races':'a close race')+' and tested '+s.tested.length+(s.tested.length===1?' penalty.':' penalties.')+' One hundredth separated a tie from a win.'
});
function openPhoto(replay=false,exhibit=false){
 const f=fairData();
 const pending=f.drafts.race&&!exhibit&&f.race?readRaceDraft(f.race):null;
 transition('fair','<div class="narrow fp-narrow"><div class="actionbar"><button class="back" data-fair-group="mathematics">'+icon('back')+'My fair</button><button id="fp-stop" class="textbtn">'+icon('pause')+'Save and leave</button></div><div id="ff-host"></div>'+localNote()+'</div>','Photo finish');
 const host=byId('ff-host'),shadow=host.attachShadow({mode:'open'});
 const contrast=()=>host.classList.toggle('hc',!!state.options.contrast);
 const observer=new MutationObserver(contrast);observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-contrast']});contrast();
 shadow.innerHTML="<style>\n\n:host{--ink:#172f39;--green:#095e55;--pale:#e4f3ea;--line:#d0dcd6;--muted:#4d6667;--paper:#f8f8f2;--sun:#ffdb87;font:100%/1.46 \"DM Sans\",Arial,sans-serif;color:var(--ink);background:var(--paper);font-variant-numeric:tabular-nums;-webkit-text-size-adjust:100%}\n*{box-sizing:border-box}\nmain,nav{width:100%;margin:auto}\n:host,p,h1,h2,h3,figure{margin:0}\n[hidden]{display:none!important}\nheader{background:white;border-bottom:1px solid var(--line)}\nnav,.row,.tools,.time,.trail,.triplet,.foot,.actions,.brand{display:flex;align-items:center;gap:10px}\nnav{min-height:62px;justify-content:space-between}\n.brand{font:700 1.28rem Fraunces,Georgia,serif;color:var(--green);letter-spacing:-.03em;gap:6px}\nnav button,.subtle{border:none;background:none;color:var(--green)}\nmain{padding:0}\n.trail{font-size:.9rem;font-weight:700;gap:3px}\n.trail span{border-top:4px solid #c7d4cf;padding:7px 0;flex:1;color:var(--muted)}\n.trail .current,.trail .done{border-color:var(--green);color:var(--green)}\n.trail .current{border-color:#d99422}\nh1,h2{font-family:Fraunces,Georgia,serif;font-weight:400;letter-spacing:-.035em;line-height:1.16;scroll-margin-top:12px}\nh1{font-size:clamp(2rem,4.1vw,2.7rem);margin:10px 0 8px}\nh2{font-size:1.6rem}\n.intro{font-size:1.08rem;max-width:68ch}\nfigure,.box{background:white;border:1px solid var(--line);border-radius:16px;overflow:hidden;margin:17px 0}\nfigure{border-color:#b4cfc7}\nfigure svg{display:block;width:100%;height:auto}\nfigcaption{padding:13px 19px}\n.row,.tools,.foot{justify-content:space-between;flex-wrap:wrap}\n.time{gap:5px}\n.time b{width:5em;text-align:center;color:var(--green)}\n.times{display:flex;justify-content:space-between;gap:6px;align-items:center;margin-bottom:10px;font-size:1.06rem}\n.times b{display:inline-flex;align-items:center;gap:8px}\n.times b:before{content:'';width:15px;height:15px;background:#c54e19;transform:rotate(45deg);border-radius:3px}\n.times b:nth-child(2):before{border-radius:50%;background:#1471ae}\nbutton,input,select{font:inherit;color:inherit;min-height:46px;min-width:46px;touch-action:manipulation;border:1.5px solid #97ada9;background:white;border-radius:9px;font-weight:700;padding:8px 14px}\nbutton,summary,select{cursor:pointer}\nbutton:disabled{cursor:default;opacity:.44}\nbutton:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid #a24512;outline-offset:3px}\n[tabindex=\"-1\"]:focus{outline:none}\nbutton:hover:enabled{border-color:var(--green)}\nbutton[aria-pressed=true],.primary{color:#fff;background:var(--green);border-color:var(--green)}\n.primary{padding:11px 20px}\n.alt{background:var(--pale);border-color:#9bcdc4;color:var(--green)}\n.time button{font-size:1.4rem;padding:0}\n.small,.note,footer{font-size:.9rem;color:var(--muted);line-height:1.45}\n.note{margin-top:8px}\n.box{padding:clamp(16px,3vw,26px)}\n.box h2+p,.box p+p,.box p+.triplet{margin-top:8px}\n.line{border-top:1px solid var(--line);margin-top:17px;padding-top:16px}\n.label{display:block;font-size:1.08rem;font-weight:700;margin:0 0 8px}\n.triplet>button{flex:1}\n.triplet+.label,.group+.group,.actions{margin-top:18px}\n.actions{flex-wrap:wrap}\nsummary{font-weight:700;color:var(--green);padding:12px 0}\ndetails{margin-top:6px}\n.message{border-left:4px solid #d48132;background:#fff4da;padding:15px;margin-top:16px;border-radius:3px 10px 10px 3px}\n.good{background:var(--pale);border-color:var(--green)}\n.message p{margin-top:4px}\n.outcome{margin:15px 0 7px;display:grid;gap:9px}\n.outcome div{padding:9px 14px;background:#f4f7f5;border-radius:8px;display:flex;justify-content:space-between;gap:5px;flex-wrap:wrap}\n.outcome b{min-width:5ch}\n#reveal{margin-top:18px}\ninput{width:7.3rem;margin-right:6px;font-size:1.13rem}\ninput::placeholder{font-weight:400;color:#576963}\nstrong{font-weight:700}\nfooter{text-align:center;margin-top:22px}\n.kicker{letter-spacing:.1em;text-transform:uppercase;font-size:.8rem;color:var(--green);font-weight:700}\n.medal{display:inline-flex;gap:12px;align-items:center}\n#report{border-top:7px solid #ebb852}\n#report h1{margin:12px 0}\n#report .tools{gap:16px}\n#trials{margin:6px 0}#photo svg{display:block;width:100%;border-radius:11px;margin:14px 0 4px}#photo{font-size:.9rem;color:var(--muted)}.outcome div b:first-child{color:var(--green)}\n#trials div{padding:8px 0;display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line);flex-wrap:wrap}\n.pill{display:inline-flex;gap:6px;align-items:center;background:#fef1ce;padding:4px 12px;border-radius:9px;font-weight:700}\n#saveStatus{font-size:.92rem}\n#maker .times,#newcase .times{background:var(--paper);padding:12px;margin:15px 0;border-radius:9px;flex-wrap:wrap}\n#maker label{display:block;font-weight:700}\n#maker .set{display:flex;gap:16px;flex-wrap:wrap;margin:17px 0}\n#maker select{display:block;min-width:8rem;margin-top:6px}\n#maker h2{margin-top:16px}\n@media(max-width:570px){\nnav{min-height:54px}.brand{font-size:1.15rem}.brand svg{width:28px}nav button{font-size:.91rem;padding:5px}\n.trail{font-size:.81rem}main{padding-top:13px}.intro{font-size:1rem}\nfigure,.box{margin:13px 0}figcaption{padding:12px}.times{font-size:.94rem}.times b:before{width:11px;height:11px}.times b{gap:5px}\n.tools{gap:7px}.time{gap:4px}.time b{width:3.65em}.tools button{padding:6px 8px}.time button{padding:0}.triplet{gap:7px}\n.triplet>button{padding:9px 3px}.label{font-size:1.02rem}.group+.group,.actions{margin-top:14px}\n.primary{flex:1 0 100%}.actions{gap:5px}.actions button{width:100%}.outcome div{padding:9px}.foot{gap:7px}\n}\n@media(max-width:360px){.times,.tools{font-size:.85rem}.time b{width:3.4em}.trail{font-size:.79rem}.tools{justify-content:center}}\n@media print{header,.trail,.actions,footer,#saveStatus,button,.tiny{display:none!important}:host{background:white}main{width:97%;max-width:650px}figure,.box{break-inside:avoid}#photo svg{max-width:390px}#report{border-color:#ddb260}.outcome div{border:1px solid #bbb}}\n:host{display:block}.trail{margin-top:8px}nav{min-height:46px}header{background:none}.brand{display:none}h1{font-size:clamp(1.9rem,3.7vw,2.35rem)}:host(.hc) .box,:host(.hc) button{border:2px solid #071827}:host(.hc){--green:#004239;--ink:#06121c;--muted:#132e3b}#saveStatus{margin:1rem 0}</style><header><nav aria-label=\"Race controls\"><button id=\"saved\" hidden>My race report</button><span id=\"tag\" class=\"kicker\">Mutrah · Race 01</span></nav></header>\n<main>\n<div class=\"trail\" aria-label=\"Progress\"><span>1 · Predict</span><span>2 · Decide</span><span>3 · Report</span></div>\n<section id=\"first\">\n<h1 tabindex=\"-1\">Photo finish</h1>\n<p class=\"intro\">Pearl crossed first but touched a marker. You’re the judge. Find out how a time penalty can change the winner.</p>\n<figure id=\"track\">\n<svg id=\"water\" role=\"img\" viewBox=\"0 0 760 208\" aria-label=\"Two model boats racing to the right. The bow of each boat crosses the chequered line at its recorded time.\">\n<defs>\n<linearGradient id=\"sea\" x2=\"1\" y2=\".4\"><stop stop-color=\"#114554\"/><stop offset=\".54\" stop-color=\"#146773\"/><stop offset=\"1\" stop-color=\"#198784\"/></linearGradient>\n<linearGradient id=\"wash\"><stop stop-color=\"white\" stop-opacity=\"0\"/><stop offset=\"1\" stop-color=\"#cdfaf2\" stop-opacity=\".74\"/></linearGradient>\n<linearGradient id=\"glaze\" x2=\"1\" y2=\".7\"><stop stop-color=\"#092938\"/><stop offset=\".5\" stop-color=\"#69a8b5\"/><stop offset=\".55\" stop-color=\"#1a4650\"/><stop offset=\"1\" stop-color=\"#032431\"/></linearGradient>\n<linearGradient id=\"shine\" x1=\"0\" x2=\"0\" y2=\"1\"><stop stop-color=\"#fff\" stop-opacity=\".6\"/><stop offset=\".5\" stop-color=\"#fff\" stop-opacity=\"0\"/><stop offset=\"1\" stop-color=\"#061b30\" stop-opacity=\".54\"/></linearGradient>\n<pattern id=\"checkers\" width=\"18\" height=\"18\" patternUnits=\"userSpaceOnUse\"><path fill=\"#fffbec\" d=\"M0 0h18v18H0z\"/><path fill=\"#112c36\" d=\"M0 0h9v9H0ZM9 9h9v9H9z\"/></pattern>\n<g id=\"hull\">\n<path d=\"M-124 -12 Q-183 -43 -310 -49 L-255 -23 L-146 0 L-266 28 L-310 50 Q-169 38 -124 12Z\" fill=\"url(#wash)\"/>\n<path d=\"M-245 -35 Q-180 -29 -122 -10 M-219 2 L-151 -1 M-250 39 Q-186 31 -132 12\" fill=\"none\" stroke=\"#fff\" opacity=\".58\" stroke-width=\"2\"/>\n<path d=\"M-136 -18 Q-58 -35 0 0 Q-57 34 -136 18Z\" transform=\"translate(-2 5)\" fill=\"#052e39\" opacity=\".64\"/>\n<path d=\"M-145 -9h17v18h-17z\" fill=\"#153441\" stroke=\"#99aeb2\"/>\n<path d=\"M-136 -18 Q-58 -35 0 0 Q-57 34 -136 18Z\" fill=\"currentColor\" stroke=\"#fff9e4\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/>\n<path d=\"M-136 -18 Q-58 -35 0 0 Q-57 34 -136 18Z\" fill=\"url(#shine)\"/>\n<path d=\"M-132 -13 L-82 -19 L-123 -9 L-95 -5Z M-132 13 L-82 19 L-123 9 L-95 5Z\" fill=\"#fff7dd\"/>\n<path d=\"M-104 -7 Q-71 -22 -46 -8 L-40 0 L-46 8 Q-71 22 -104 7Z\" fill=\"url(#glaze)\" stroke=\"#fffaef\" stroke-width=\"2\"/>\n<path d=\"M-125 0H-99 M-42 -1H-9\" stroke=\"white\" stroke-width=\"3\"/>\n</g>\n</defs>\n<path fill=\"url(#sea)\" d=\"M0 0h760v208H0z\"/>\n<g id=\"ripples\"></g>\n<path stroke=\"#a8e8de\" stroke-width=\"1.5\" stroke-dasharray=\"12 10\" d=\"M0 104H760\" opacity=\".72\"/>\n<path fill=\"url(#checkers)\" d=\"M540 0h18v208h-18z\"/>\n<path stroke=\"#fff\" stroke-width=\"1.8\" d=\"M540 0v208\"/>\n<g id=\"pearl\"><use href=\"#hull\" color=\"#f86a25\"/></g>\n<g id=\"reef\"><use href=\"#hull\" color=\"#2599ec\"/></g>\n<g fill=\"#fff\" font-family=\"DMSans, sans-serif\" font-weight=\"700\" font-size=\"26\">\n<rect x=\"5\" y=\"29\" width=\"147\" height=\"46\" fill=\"#0d3a49\" rx=\"8\"/><rect x=\"5\" y=\"133\" width=\"147\" height=\"46\" fill=\"#0d3a49\" rx=\"8\"/>\n<path d=\"M28 41l11 11-11 11-11-11Z\" fill=\"#ff9e60\"/><circle cx=\"28\" cy=\"156\" r=\"11\" fill=\"#68c3ff\"/>\n<text x=\"48\" y=\"61\">Pearl</text><text x=\"48\" y=\"165\">Reef</text>\n<text x=\"574\" y=\"112\" font-size=\"22\" letter-spacing=\"2\">FINISH</text>\n</g>\n</svg>\n<figcaption>\n<div class=\"times\"><b>Pearl · 6.12 s</b><b>Reef · 6.21 s</b></div>\n<div class=\"tools tiny\"><button id=\"play\" class=\"alt\">Replay finish</button><div class=\"time\"><button id=\"minus\" aria-label=\"Go back one hundredth of a second\">−</button><b id=\"clock\">6.21 s</b><button id=\"plus\" aria-label=\"Go forward one hundredth of a second\">+</button></div></div>\n<p class=\"note tiny\" id=\"clockNote\" role=\"status\"></p>\n</figcaption>\n</figure>\n<div id=\"game\" class=\"box\">\n<div class=\"group\"><span class=\"label\" id=\"pickLabel\">Add a penalty to Pearl’s time</span><div class=\"triplet\" id=\"penalty\" role=\"group\" aria-labelledby=\"pickLabel\"></div></div>\n<div class=\"group\"><span class=\"label\" id=\"predLabel\">Who wins after the penalty?</span><div class=\"triplet\" id=\"guess\" role=\"group\" aria-labelledby=\"predLabel\"></div></div>\n<div class=\"actions\"><button id=\"judge\" class=\"primary\">Check my prediction</button><button class=\"subtle\" id=\"idea\">Give me a clue</button></div>\n<div id=\"clue\" class=\"message\" hidden><strong>Count in hundredths</strong><p>6.12 s means 6 seconds and 12 hundredths. Add the penalty to those 12 hundredths. Compare the result with 21 hundredths. The shorter time wins.</p></div>\n<p id=\"choose\" role=\"status\"></p>\n<div id=\"reveal\" tabindex=\"-1\" hidden>\n<div class=\"kicker\">Official result</div>\n<div class=\"outcome\" id=\"totals\"></div>\n<h2 id=\"win\"></h2>\n<div class=\"message\" id=\"why\"></div>\n<div class=\"actions\"><button class=\"primary\" id=\"toDecision\">Make the ruling</button><button class=\"alt\" id=\"other\">Try another penalty</button></div>\n</div>\n<div id=\"tested\" hidden class=\"line\"><b>Your test results</b><div id=\"trials\"></div></div>\n</div>\n</section>\n<section id=\"decision\" hidden class=\"box\">\n<div class=\"kicker\">Judge’s decision · Race 01</div>\n<h1 tabindex=\"-1\">When does Reef win?</h1>\n<p>At the finish Pearl took 6.12 s and Reef took 6.21 s. We can add whole hundredths of a second to Pearl’s time.</p>\n<div class=\"line\">\n<label class=\"label\" for=\"tie\">What penalty makes a tie?</label>\n<input inputmode=\"decimal\" id=\"tie\" autocomplete=\"off\" placeholder=\"0.00\" maxlength=\"8\"> seconds\n</div>\n<div class=\"group line\"><span id=\"limitLabel\" class=\"label\">What is the smallest penalty that lets Reef win?</span><div class=\"triplet\" id=\"limit\" role=\"group\" aria-labelledby=\"limitLabel\"></div></div>\n<div class=\"actions\"><button class=\"primary\" id=\"publish\">Sign my report</button><button class=\"subtle\" id=\"back\">Test another penalty</button></div>\n<div id=\"msg\" role=\"status\" class=\"message\" hidden></div>\n</section>\n<section id=\"report\" hidden class=\"box\">\n<div class=\"medal\"><svg width=\"50\" height=\"55\" viewBox=\"0 0 50 55\" aria-hidden=\"true\"><path d=\"M11 28L4 54l13-7 7 7 5-25 M39 28l7 26-13-7-7 7-5-25\" fill=\"#0b6057\"/><circle cx=\"25\" cy=\"21\" r=\"20\" fill=\"#e8a331\"/><circle cx=\"25\" cy=\"21\" r=\"16\" fill=\"#ffdc80\" stroke=\"#fff5c8\" stroke-width=\"2\"/><path d=\"M15 20l8 8 13-15\" stroke=\"#584123\" fill=\"none\" stroke-width=\"4\"/></svg><div><div class=\"kicker\">Mutrah · Official race report</div><b id=\"edition\">Race 01 · Signed</b></div></div>\n<h1 tabindex=\"-1\">One hundredth decides the race</h1>\n<p>You found the exact penalty where the lead changes. Pearl crossed first. Reef takes the win when Pearl gets a 0.10 s penalty.</p><div id=\"photo\"></div>\n<div id=\"art\"></div>\n<div class=\"outcome\" id=\"final\"></div>\n<div id=\"transferSeal\"></div>\n<p id=\"saveStatus\"></p>\n<div class=\"actions\"><button class=\"primary\" id=\"next\">Judge a new race</button><button id=\"create\" class=\"primary\" hidden>Set a race for a friend</button><button class=\"alt\" id=\"print\">Print report</button><button id=\"seeFair\" class=\"alt\">See my fair</button><button class=\"subtle\" id=\"again\">Back to Race 01</button></div>\n</section>\n<section id=\"newcase\" hidden class=\"box\">\n<div class=\"kicker\">Race 02 · New evidence</div>\n<h1 tabindex=\"-1\">The boats swap places</h1>\n<p>This time, Reef touched the marker. Add a penalty of 0.08 s to Reef’s time.</p>\n<div class=\"times\"><b>Pearl · 8.02 s</b><b>Reef · 7.95 s</b></div>\n<label for=\"official\" class=\"label\">What is Reef’s official time?</label>\n<input id=\"official\" inputmode=\"decimal\" placeholder=\"0.00\" autocomplete=\"off\" maxlength=\"8\"> seconds\n<div class=\"line\"><span class=\"label\" id=\"secondLabel\">Who gets the win?</span><div class=\"triplet\" id=\"second\" role=\"group\" aria-labelledby=\"secondLabel\"></div></div>\n<div class=\"actions\"><button id=\"confirm\" class=\"primary\">Check the result</button><button class=\"subtle\" id=\"return\">Back to report</button></div>\n<div id=\"result\" class=\"message\" role=\"status\" hidden></div>\n</section>\n<section class=\"box\" id=\"maker\" hidden>\n<div class=\"kicker\">Extra challenge · Two players, one screen</div>\n<h1 tabindex=\"-1\">Design a finish</h1>\n<div id=\"design\">\n<p>Pearl finishes in 5.98 s. Pick Reef’s time and a penalty for Pearl. Can you create a surprise for the next judge?</p>\n<div class=\"set\">\n<label>Reef’s time <select id=\"rtime\"></select></label>\n<label>Pearl’s penalty <select id=\"padd\"></select></label>\n</div>\n<div class=\"message good\" role=\"status\" id=\"preview\"></div>\n<p class=\"note\">You can set up a tie, a win for Pearl or a win for Reef. Keep the result to yourself.</p>\n<div class=\"actions\"><button id=\"cover\" class=\"primary\">Hide the result</button></div>\n</div>\n<div id=\"solve\" hidden>\n<p>Hand the screen to the new judge. Take your time. A smaller official time wins.</p>\n<div class=\"times\" id=\"pair\"></div>\n<label class=\"label\" for=\"mytime\">What is Pearl’s official time?</label>\n<input inputmode=\"decimal\" id=\"mytime\" maxlength=\"8\" placeholder=\"0.00\" autocomplete=\"off\"> seconds\n<div class=\"line\"><span class=\"label\" id=\"jury\">Who wins?</span><div class=\"triplet\" id=\"verdict\" role=\"group\" aria-labelledby=\"jury\"></div></div>\n<div class=\"actions\"><button id=\"compare\" class=\"primary\">Check my ruling</button></div>\n<div class=\"message\" id=\"peer\" role=\"status\" hidden></div>\n<div class=\"actions\"><button id=\"swap\" class=\"alt\">Set another race</button></div>\n</div>\n<div class=\"actions line\"><button class=\"subtle\" id=\"fromDesigner\">Back to saved report</button></div>\n</section>\n</main>";

'use strict';
const el=id=>shadow.getElementById(id),show=(id,yes=true)=>el(id).hidden=!yes;
const fmt=n=>(n/100).toFixed(2);
const parse=id=>{const v=el(id).value.trim().replace(/[,٫]/g,'.').replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632));return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)?Number(v)*100:NaN};
const correct=(n,m)=>Math.abs(n-m)<1e-7;

let report=replay?null:made('race')?.data,saved=!!report;
let stageName='first',signed=!!report;
const storeReport=()=>{
 recordProject('race',report,signed);signed=true;
 f.race=null;saved=storageOK;save();
};
function view(id){stageName=id;
 stop();
 ['first','decision','report','newcase','maker'].forEach(k=>show(k,k===id));
 el('first').previousElementSibling.hidden=(id==='newcase'||id==='maker');
 const stage=['first','decision','report','newcase','maker'].indexOf(id);
 shadow.querySelectorAll('.trail span').forEach((v,n)=>{v.className=n===stage?'current':n<stage?'done':'';if(n===stage)v.setAttribute('aria-current','step');else v.removeAttribute('aria-current')});
 show('saved',!!report&&id!=='report');show('tag',el('saved').hidden);el('tag').textContent=id==='report'?'Mutrah · Signed':'Mutrah · Race 01';
 el(id).querySelector('h1').focus({preventScroll:true});
 window.scrollTo(0,0);
}
const choice={penalty:null,guess:null,limit:null,second:null};
const data=[8,9,10],names=['Pearl','A tie','Reef'];
function group(id,values,describe){
 const g=el(id);
 for(const v of values){
  const b=document.createElement('button');b.type='button';b.textContent=describe(v);b.setAttribute('aria-pressed','false');
  b.onclick=()=>{
   choice[id]=v;sync(id);
   if(id==='penalty'||id==='guess'){show('reveal',false);el('choose').textContent='';if(id==='penalty'){choice.guess=null;sync('guess')}}
   else show(id==='limit'?'msg':id==='verdict'?'peer':'result',false)
  };
  g.appendChild(b);
 }
}
function sync(id){const values=id==='limit'||id==='penalty'?data:names;[...el(id).children].forEach((b,i)=>b.setAttribute('aria-pressed',String(choice[id]===values[i])))}
group('penalty',data,v=>'+'+fmt(v)+' s');
group('guess',names,v=>v);
group('limit',data,v=>fmt(v)+' s');
group('second',names,v=>v);
function alertBox(id,txt){let p=el(id);p.textContent=txt;show(id);p.scrollIntoView({block:'nearest'})}
function answer(n){return n===9?'A tie':n<9?'Pearl':'Reef'}
function result(n){return n===9?'A tie at 6.21 s':answer(n)+' wins by 0.01 s'}
function table(n){return '<div><b>Pearl</b><span>6.12 + '+fmt(n)+' = <b>'+fmt(612+n)+' s</b></span></div><div><b>Reef</b><b>6.21 s</b></div>'}
let tested=new Set();
el('idea').onclick=()=>{show('clue',el('clue').hidden);el('idea').textContent=el('clue').hidden?'Give me a clue':'Hide clue';el('idea').setAttribute('aria-expanded',String(!el('clue').hidden));if(!el('clue').hidden)el('clue').scrollIntoView({block:'nearest'})};
el('judge').onclick=()=>{
 const {penalty:n,guess}=choice;
 if(!n||!guess){alertBox('choose',!n?'Pick one penalty for Pearl.':'Choose Pearl, a tie or Reef.');return}
 tested.add(n);show('reveal');show('tested');el('totals').innerHTML=table(n);
 el('trials').innerHTML=[...tested].sort((a,b)=>a-b).map(x=>'<div><span class="pill">+'+fmt(x)+' s</span><strong>'+result(x)+'</strong></div>').join('');
 el('win').textContent=result(n);
 const good=guess===answer(n);el('why').className='message'+(good?' good':'');
 el('why').innerHTML='<strong>'+(good?'Your prediction fits.':'Check the two official times.')+'</strong> '+(n===9?'Both times now match.':n===8?'Pearl still has the shorter time.':'Reef now has the shorter time.')+' The penalty changes the recorded time. The boats crossed in the same order.';
 el('reveal').focus({preventScroll:true});el('reveal').scrollIntoView({block:'nearest'});
};
function experiment(){
 view('first');choice.penalty=null;choice.guess=null;sync('penalty');sync('guess');show('reveal',false);show('clue',false);el('idea').textContent='Give me a clue';el('idea').setAttribute('aria-expanded','false');el('choose').textContent='';
 el('penalty').children[0].focus({preventScroll:true});el('game').scrollIntoView({block:'nearest'});
}
el('other').onclick=el('back').onclick=experiment;
el('toDecision').onclick=()=>view('decision');
el('tie').oninput=()=>show('msg',false);
el('publish').onclick=()=>{
 const n=parse('tie'),v=choice.limit;
 if(!correct(n,9)){alertBox('msg',!Number.isFinite(n)?'Write a decimal in seconds.':correct(n,900)?'You found nine hundredths. Write it in seconds by dividing nine by 100.':correct(n,621)?'6.21 s is the time both boats need to tie. Write just the extra time Pearl needs.':'Count from 6.12 to 6.21 in steps of 0.01 s. How many steps is that in seconds?');el('tie').focus();return}
 if(v!==10){alertBox('msg',!v?'You found the tie. Pick the smallest penalty that gives Reef the win.':v===9?'This penalty ties the boats. Add one more hundredth to put Reef ahead.':'At 0.08 s, Pearl is still ahead. Start at the tie and go one step further.');return}
 report={signed:true,tested:[...new Set([...(report?.tested||[]),...tested])],rematch:!!report?.rematch};storeReport();openReport()
};
function openReport(){
 if(!report)return;
 view('report');const trials=report.tested;
 if(!el('ff-stars'))el('seeFair').insertAdjacentHTML('beforebegin','<p id="ff-stars"></p>');
 el('ff-stars').textContent='★ '+pathStars('race')+' of 12 path stars';
 if(!el('ff-path')){
   const back=document.createElement('button');
   back.id='ff-path';back.textContent='My learning path';back.type='button';
   back.onclick=()=>learningPath('race');
   el('seeFair').after(back);
 }
 const still=el('water').cloneNode(true);
 still.querySelector('#pearl').setAttribute('transform','translate(648 52)');
 still.querySelector('#reef').setAttribute('transform','translate(540 156)');
 still.removeAttribute('id');
 still.setAttribute('aria-label','At 6.21 seconds Reef reaches the line. Pearl has already crossed.');
 for(const part of still.querySelectorAll('[id]')){
   const old=part.id;
   part.id='still-'+old;
   for(const node of still.querySelectorAll('[fill],[href]')){
     for(const attr of ['fill','href']){
       const val=node.getAttribute(attr);
       if(val==='#'+old||val==='url(#'+old+')')node.setAttribute(attr,val.replace('#'+old,'#still-'+old));
     }
   }
 }
 el('photo').replaceChildren(still,document.createTextNode('Race 01 at 6.21 s · Before the penalty'));

 el('edition').textContent=report.rematch?'Races 01 and 02 · Signed':'Race 01 · Signed';
 el('art').innerHTML='<div class="line"><b>Penalties you tested</b><div class="outcome">'+trials.map(n=>'<div><b>+'+fmt(n)+' s</b><span>'+result(n)+'</span></div>').join('')+'</div></div>';
 el('final').innerHTML='<div class="line"><b>Official times at +0.10 s</b></div>'+table(10)+'<p><b>Your ruling</b> &nbsp; At +0.09 s the boats tie. Add one more hundredth and Reef wins by 0.01 s.</p>';
 el('saveStatus').textContent=saved?'Exhibit saved. Your race report is in My journal.':'Your report is here while the page stays open. Print it to keep a copy.';
 el('transferSeal').innerHTML=report.rematch?'<div class="message good"><b>Race 02 · Ruling confirmed</b><p>Reef’s 7.95 s + 0.08 s makes 8.03 s. Pearl wins with 8.02 s, a lead of 0.01 s.</p></div>':'';
 show('next',!report.rematch);show('create',report.rematch)
}
el('saved').onclick=el('return').onclick=openReport;
el('next').onclick=()=>view('newcase');
el('official').oninput=()=>show('result',false);
el('confirm').onclick=()=>{
 if(!correct(parse('official'),803)){alertBox('result','Add 8 hundredths to 95 hundredths. Each 100 hundredths makes a whole second. Write the new time in seconds.');el('official').focus();return}
 if(choice.second!=='Pearl'){alertBox('result','You found Reef’s official time. Compare it with 8.02 s. Who has the smaller time?');return}
 report.rematch=true;storeReport();openReport()
};
el('again').onclick=()=>{signed=false;report=null;tested.clear();show('tested',false);el('official').value='';choice.second=null;sync('second');show('result',false);experiment();choice.limit=null;sync('limit');el('tie').value='';show('msg',false);window.scrollTo(0,0);el('first').querySelector('h1').focus({preventScroll:true})};
el('print').onclick=()=>window.print();
// The two bows use an equal display speed. Only their crossing times are race data.
let frame=621,anim=0;
function draw(t,say=true){
 frame=Math.round(t);
 for(const [name,finish,y] of [['pearl',612,52],['reef',621,156]])el(name).setAttribute('transform','translate('+(540+12*(t-finish))+' '+y+')');
 el('clock').textContent=fmt(frame)+' s';
 el('minus').disabled=frame<=607;el('plus').disabled=frame>=623;
 if(say)el('clockNote').textContent=(frame<612?'Both boats are approaching.':frame===612?'Pearl crosses first.':frame<621?'Pearl has crossed. Reef is approaching.':frame===621?'Reef crosses second.':'Both boats have crossed.')+' Each step is 0.01 s.';
}
let seed=29;function random(){seed=seed*16807%2147483647;return seed/2147483647}
for(let n=0;n<120;n++){const x=random()*760,y=random()*208;el('ripples').insertAdjacentHTML('beforeend','<path stroke="#afe3d4" stroke-opacity="'+(.08+random()*.22)+'" fill="none" d="M'+x+' '+y+'l'+(10+random()*36)+' -1"/>')}
function stop(){if(anim)cancelAnimationFrame(anim);anim=0;el('play').textContent='Replay finish'}
el('minus').onclick=()=>{stop();draw(Math.max(607,frame-1))};
el('plus').onclick=()=>{stop();draw(Math.min(623,frame+1))};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function motion(){stop();show('play',!reduce.matches);draw(frame)}
el('play').onclick=()=>{
 if(anim){stop();draw(frame);return}
 if(reduce.matches)return;
 const start=performance.now();el('play').textContent='Pause replay';el('clockNote').textContent='Slow motion · The crossing times stay the same.';
 const tick=now=>{const n=Math.min(Math.max(0,now-start)/190,16);if(n>=16){stop();draw(623)}else{draw(607+n,false);anim=requestAnimationFrame(tick)}};
 anim=requestAnimationFrame(tick);
};
if(reduce.addEventListener)reduce.addEventListener('change',motion);else reduce.addListener(motion);
const pauseClip=()=>{if(document.hidden){stop();draw(frame)}};
document.addEventListener('visibilitychange',pauseClip);
// A finished investigation opens an optional challenge designed by the pupil.
group('verdict',names,v=>v);
for(let n=599;n<=610;n++)el('rtime').add(new Option(fmt(n)+' s',String(n)));
for(let n=1;n<=12;n++)el('padd').add(new Option('+'+fmt(n)+' s',String(n)));
el('rtime').value='603';el('padd').value='6';
function own(){
 const r=Number(el('rtime').value),t=Number(el('padd').value),p=598+t;
 const win=p===r?'A tie':p<r?'Pearl':'Reef';
 return {r,t,p,win,line:'Pearl takes 5.98 + '+fmt(t)+' = '+fmt(p)+' s. Reef takes '+fmt(r)+' s. '+(win==='A tie'?'They tie.': win+' wins by '+fmt(Math.abs(r-p))+' s.')};
}
function preview(){el('preview').textContent=own().line;}
el('padd').onchange=el('rtime').onchange=preview;
function configure(){
 show('design');show('solve',false);el('maker').querySelector('h1').textContent='Design a finish';view('maker');preview();
}
el('create').onclick=el('swap').onclick=configure;
el('fromDesigner').onclick=openReport;
el('cover').onclick=()=>{
 const s=own();el('pair').innerHTML='<b>Pearl · 5.98 s + '+fmt(s.t)+' s</b><b>Reef · '+fmt(s.r)+' s</b>';
 el('mytime').value='';choice.verdict=null;sync('verdict');show('peer',false);show('design',false);show('solve');
 el('maker').querySelector('h1').textContent='Your turn to judge';view('maker');
};
el('mytime').oninput=()=>show('peer',false);
el('compare').onclick=()=>{
 const s=own();const f=el('peer');f.className='message';
 if(!correct(parse('mytime'),s.p)){alertBox('peer','Start at 5.98 s. It takes two hundredths to reach 6.00 s. Check how many hundredths to add.');el('mytime').focus();return}
 if(choice.verdict!==s.win){alertBox('peer','You have the time. Compare it with '+fmt(s.r)+' s. If the two times match, the result is a tie.');return}
 f.className='message good';alertBox('peer','Ruling confirmed. '+s.line+' You can swap roles or finish here.');
};


 el('seeFair').onclick=()=>fairView();
 byId('fp-stop').onclick=()=>home();
 const capture=()=>{
   if(!host.isConnected||f!==fairData())return;
   if(stageName==='report'){
    if(!exhibit){delete f.drafts.race;if(f.last==='race')f.last='';f.race=null;save();}
    return;
   }
   f.last='race';f.pick='mathematics';f.drafts.race={data:{},clue:false};
   const vals=Object.fromEntries(['tie','official','mytime','rtime','padd'].map(k=>[k,el(k).value]));
   f.race=readRaceDraft({...choice,...vals,page:stageName,trials:[...tested],revealed:!el('reveal').hidden,hiding:!el('solve').hidden});save();
 };
 const teardown=()=>{stop();observer.disconnect();document.removeEventListener('visibilitychange',pauseClip);if(reduce.removeEventListener)reduce.removeEventListener('change',motion);else reduce.removeListener(motion);};
 cleanup=teardown;
 motion();view('first');
 if(pending){
   const r=pending;
   if(r.page==='first'||r.page==='decision'){signed=false;report=null;show('saved',false);}
   tested=new Set(r.trials);
   for(const k of Object.keys(choice)){choice[k]=r[k];sync(k);}
   el('tie').value=r.tie;el('official').value=r.official;
   if(choice.guess&&choice.penalty&&r.revealed)el('judge').click();
   if(r.page==='decision'&&tested.size)view('decision');
   if(r.page==='newcase'&&report)view('newcase');
   if(r.page==='maker'&&report?.rematch){
     if([...el('rtime').options].some(o=>o.value===r.rtime))el('rtime').value=r.rtime;
     if([...el('padd').options].some(o=>o.value===r.padd))el('padd').value=r.padd;
     configure();
     if(r.hiding){
       el('cover').click();el('mytime').value=r.mytime;
       choice.verdict=r.verdict;sync('verdict');
     }
   }
 }else if(report)openReport();
 for(const e of ['click','input','change'])shadow.addEventListener(e,capture);
 capture();
}
