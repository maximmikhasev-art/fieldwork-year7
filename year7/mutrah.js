// Race times are stored as whole hundredths so the tie at +0.09 s is exact.
(() => {
const time = n=>(n/100).toFixed(2);
function times(penalty){
 const pearl=612+penalty, reef=621;
 const pointer=(x,name,c,y)=>'<g transform="translate('+x+' '+y+')"><rect x="-45" y="-12" width="90" height="24" rx="7" fill="'+c+'"/><text text-anchor="middle" y="5" fill="white" font-size="14" font-weight="bold">'+name+'</text></g>';
 const pos=n=>42+(n-610)*15;
 let axis='';
 for(let n=610;n<=628;n++){
   const x=pos(n);
   axis+='<path d="M'+x+' 67v'+(n%3===1?10:6)+'" stroke="#214855" stroke-width="1.5"/>';
   if(n%3===1)axis+='<text x="'+x+'" y="94" fill="#143942" text-anchor="middle" font-size="12">'+time(n)+'</text>';
 }
 const status=pearl===reef?'A tie at '+time(reef)+' s':(pearl<reef?'Pearl':'Reef')+' leads by '+time(Math.abs(reef-pearl))+' s';
 return '<div class="mt-pair"><div class="mt-chart"><svg role="img" aria-label="Times. Pearl '+time(pearl)+' seconds. Reef 6.21 seconds." viewBox="0 0 354 156"><path d="M42 67H312" stroke="#294752" stroke-width="2"/>'+axis+'<path d="M'+pos(pearl)+' 34V67" stroke="#9c4218" stroke-width="3"/><path d="M'+pos(reef)+' 122V69" stroke="#05625a" stroke-width="3" stroke-dasharray="5 3"/>'+pointer(pos(pearl),'Pearl '+time(pearl),'#98441a',23)+pointer(pos(reef),'Reef 6.21','#05625a',132)+'</svg><p class="fineprint">Each small gap is 0.01 s.</p></div><div class="mt-board"><b>Official times</b><p>Pearl &nbsp; 6.12 + '+time(penalty)+' = <b>'+time(pearl)+' s</b></p><p>Reef &nbsp; <b>6.21 s</b></p><p aria-live="polite">'+status+'</p></div></div>';
}
function position(n){
 return '<div class="mt-chart"><svg role="img" aria-label="Pearl crosses at 6.12 seconds and Reef at 6.21 seconds." viewBox="0 0 352 116"><path stroke="#517780" stroke-width="2" d="M26 65H326"/>'+
 Array.from({length:16},(_,i)=>'<path d="M'+(26+20*i)+' 65v8" stroke="#517780" stroke-width="2"/>'+(i%5===0?'<text x="'+(26+20*i)+'" y="91" font-size="13" text-anchor="middle" fill="#143942">'+time(610+i)+'</text>':'')).join('')+
 '<path d="M66 38V65" stroke="#a4440c" stroke-width="3"/><text x="66" y="28" font-size="15" text-anchor="middle" fill="#963a12" font-weight="bold">Pearl 6.12 s</text><path d="M246 38V65" stroke="#06594c" stroke-width="3"/><text x="246" y="28" font-size="15" font-weight="bold" text-anchor="middle" fill="#06594c">Reef 6.21 s</text>'+
 (n?'<path stroke="#123648" stroke-width="3" d="M66 55h'+(n*20)+'m0 -5v10"/>':'')+'</svg></div>';
}
const near=(a,min,max)=> Math.min(max,Math.max(min,Number(a)||0));
function adjust(k,v,max,what){
 return '<div class="mt-adjust"><p>'+what+' <strong>'+time(v)+' s</strong></p><div class="mt-op"><button type="button" class="btn" data-step="-1" aria-label="Subtract one hundredth" '+(v===0?'disabled':'')+'>−</button><input aria-label="'+what+' in hundredths of a second" type="range" min="0" max="'+max+'" value="'+v+'" step="1" data-race="'+k+'"><button type="button" class="btn" aria-label="Add one hundredth" data-step="1" '+(v===max?'disabled':'')+'>+</button></div></div>';
}
function bind(root,s,update){
 const el=root.querySelector('[data-race]');
 const set=v=>update({[el.dataset.race]:near(v,+el.min,+el.max)});
 el.onchange=()=>set(el.value);
 root.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>set(Number(el.value)+Number(b.dataset.step)));
}
const out=(ok,message)=>({ok:!!ok,message});
register('race',{
  skill:'Decimals and place value',hook:'Who really won the race?',summary:'Two model boats. One disputed result. Use hundredths of a second to settle the race in Mutrah.',
  souvenir:'The Mutrah race report', recap:'One hundredth is 0.01. Moving a time by a single hundredth can change the winner.',
  takeaway:s=>'Pearl crossed first. A '+time(near(s.penalty,0,15))+' s penalty gave Reef the win by 0.01 s.',
  teaching:{title:'Zoom in on a second',idea:'A second splits into ten tenths. Each tenth splits into ten hundredths. The second digit to the right of the point counts hundredths.',picture:'<p>3.25 s = 3 s + 0.2 s + <b>0.05 s</b></p>',question:'What value does the 5 represent?',choices:['0.05 s','5 s'],answer:0,why:'The digit 5 represents five hundredths, so its value is 0.05 s.',clue:'The 5 is two places to the right of the decimal point.'},
  steps:[
  {title:'Measure the gap at the finish',instruction:'Both boats started together. Move the bar from Pearl’s time to Reef’s time. Each small gap is 0.01 seconds.',hint:'Count the gaps between 6.12 and 6.21.',help:'From 6.12 to 6.20 is eight hundredths. Add one more hundredth to reach 6.21.',
   render(s){const n=near(s.gap,0,13);return '<div class="mt-pair">'+position(n)+adjust('gap',n,13,'Time gap')+'</div>';},setup:bind,
   check:s=>out(s.gap===9,s.gap===9?'Pearl crossed 0.09 seconds earlier. That is nine hundredths of a second.':(s.gap||0)<9?'Extend the bar to the right until it meets the green mark.':'Your bar goes past Reef. Try a smaller gap.')},
  {title:'What is the 1 worth?',instruction:'Tap the hundredths digit in Reef’s time. Then enter its value in seconds.',hint:'The first digit after the point is tenths. The second counts hundredths.',help:'One hundredth means 1 divided by 100. Type 0.01 for one hundredth.',
   render(s){return '<div class="mt-pair"><div class="mt-numbers">'+['6','.','2','1'].map((x,i)=>i===1?'<span>.</span>':'<button type="button" aria-pressed="'+(s.digit===i)+'" data-dig="'+i+'">'+x+'</button>').join('')+'<span> s</span></div><label>Value in seconds<input class="line-input" maxlength="12" id="mt-value" inputmode="decimal" value="'+esc(s.val)+'"></label></div>';},
   setup(root,s,update){root.querySelectorAll('[data-dig]').forEach(b=>b.onclick=()=>update({digit:+b.dataset.dig}));root.querySelector('#mt-value').oninput=e=>update({val:e.target.value},false);},
   check(s){const answer=String(s.val||'').replace(',','.').trim();if(s.digit!==3)return out(false,'Choose the second digit to the right of the decimal point.');if(Number(answer)===1)return out(false,'You found the right digit. Its position makes it one hundredth. Try writing that as a decimal.');return /^0*\.010*$/.test(answer)?out(true,'The digit is 1. Its value is 0.01 seconds.'):out(false,'Write one hundredth of a second as a decimal. The tenths digit is zero.');}},
  {title:'Settle the disputed finish',instruction:'The judge adds 0.10 s to Pearl’s time for touching a marker. Apply the penalty. Pick the headline that matches the official result.',hint:'Move the slider. Try 0.08, 0.09 and 0.10 seconds. The shorter official time wins.',help:'With the penalty, Pearl’s time becomes 6.22 s. Reef’s stays at 6.21 s. Compare the hundredths.',
   render(s){const n=near(s.penalty,0,15);return times(n)+adjust('penalty',n,15,'Pearl’s penalty')+choices(s,'headline',['Pearl wins by 0.09 s','Reef wins by 0.01 s','Both boats tie']);},setup:bind,
   check(s){if(s.penalty!==10)return out(false,s.penalty===9?'You found a tie. The judge adds one more hundredth.':'Set the judge’s penalty to 0.10 s.');return out(s.headline===1,s.headline===1?'Reef wins by one hundredth. Pearl crossed first, but the penalty changed the result.':'Compare the official times after the penalty. A lower time is faster.');},action:'Check my report'}
  ],
  reviews:[
  {question:'In 7.43 m, what is the value of the digit 3?',options:['3 m','0.3 m','0.03 m'],correct:2,why:'The 3 is in the hundredths column. It represents three hundredths of a metre.'},
  {question:'What is the difference between 3.4 litres and 3.36 litres?',options:['0.04 litres','0.32 litres','0.4 litres'],correct:0,why:'Write 3.4 as 3.40. Then subtract 3.36 to get 0.04.'},
  {question:'One parcel weighs 1.47 kg and another 1.52 kg. Add 0.08 kg to the first parcel. Which is heavier now?',options:['The second by 0.05 kg','The first by 0.03 kg','They weigh the same'],correct:1,why:'1.47 + 0.08 = 1.55. That is 0.03 kg more than 1.52.'}
  ]
});
})();
