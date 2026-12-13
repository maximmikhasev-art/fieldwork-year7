// One model beacon test. We assume steady light, an ideal battery and a
// fixed energy cost per pulse. The signal is drawn as a trace, never strobed.
const coastBeacon=(()=>{
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const label=(x,y,text,colour='#fff8e4',size=16,anchor='middle')=>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" font-weight="700" fill="${colour}">${text}</text>`;
 const svg=(body,reading)=>`<svg viewBox="0 0 400 190" aria-hidden="true" width="100%" style="display:block;max-height:240px;border-radius:12px" xmlns="http://www.w3.org/2000/svg">${body}</svg><p style="margin-top:8px">${reading}</p>`;
 // The same headland seen at three times of day.
 function bay(scene,lit=false){
  const day=scene===0,sky=['#419eb7','#485582','#102243'][scene],haze=['#ffde91','#ffaf75','#805587'][scene];
  const path=(d,fill,opacity=1)=>`<path d="${d}" fill="${fill}" opacity="${opacity}"/>`;
  return `<defs>
   <linearGradient id="cbSky${scene}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${haze}"/></linearGradient>
   <linearGradient id="cbBeam${scene}"><stop stop-color="#ffe58b" stop-opacity=".04"/><stop offset="1" stop-color="#ffefad" stop-opacity=".92"/></linearGradient>
  </defs>
  <rect width="400" height="122" fill="url(#cbSky${scene})"/>
  ${day?`<circle cx="66" cy="29" r="34" fill="#fff9c0" opacity=".2"/><circle cx="66" cy="29" r="24" fill="#fff2bf" opacity=".4"/><circle cx="66" cy="29" r="17" fill="#fffddd"/>`:repeat(23,i=>`<circle cx="${(31*i)%400}" cy="${(63*i)%97}" r="${i%3===0?1.1:.6}" fill="#ffeab9"/>`)}
  ${path('M0 96L27 86 47 90 80 69 124 102 144 94 156 97 225 65 249 77 266 72 334 104 400 70V130H0Z',day?'#567985':'#414567',.6)}
  ${path('M225 65L213 87 233 84 226 99 253 82 249 77Z',day?'#e3b67f':'#967483',.7)}
  ${path('M0 108L32 97 69 111 129 120 159 105 193 108 226 95 238 99 274 83 292 87 365 103 400 93V130H0Z',day?'#375f6b':'#323B5A')}
  <rect y="119" width="400" height="71" fill="${['#147587','#1f526a','#163851'][scene]}"/>
  ${repeat(33,i=>`<rect x="${(47*i)%400}" y="${120+(i*17)%67}" width="${5+(i*11)%36}" height="${i%3===0?1.7:.9}" fill="#99e4db" opacity=".43"/>`)}
  ${path('M235 148L275 128 293 103 325 95 344 100 364 90 400 83V190H247Z',day?'#b07752':'#534965')}
  ${path('M260 145L290 119 318 101 304 122 347 103 324 132 400 107V190H260Z',day?'#614c48':'#292E47')}
  <g transform="translate(337 0)">
   ${lit?path('M-10 47L-300 7V88L-10 52Z','url(#cbBeam'+scene+')'):''}
   ${path('M-16 101L-10 57H10L16 101Z','#ffe6b7')}
   ${path('M3 57H10L16 101H3Z','#bb8e87')}
   ${path('M-12 69H12L13 78H-13Z','#d2603f')}
   ${path('M-9 56V42H9V56Z',lit?'#fff5a1':'#9acbd2')}
   ${path('M-14 42L0 30 14 42ZM-16 55H16V59H-16ZM-7 101V88H-1V101Z','#202f44')}
   <path d="M0 30V22M-9 42V55M9 42V55M-14 55V49H-9M14 55V49H9" stroke="#243347" stroke-width="2"/>
   ${lit?'<circle cy="48" r="16" fill="#ffe477" opacity=".33"/><circle cy="48" r="5" fill="#fffdea"/>':''}
  </g>`;
 }
 const tilt=[0,45,90];
 // Rounded output follows the projected illuminated panel area.
 function watts([angle,clear]){
  return Math.round(12*Math.cos((45-tilt[angle])*Math.PI/180)*(clear?1:.5));
 }
 const energy=[12,24,36],budget=[4,6,8];
 const source=prior=>watts(prior?.[0]||[1,1]);
 const allowance=prior=>budget[prior?.[1]?.[1]??1];
 const loops=[2,3,4],patterns=['100','1010','10100'];
 const project=(pattern,n)=>patterns[pattern].repeat(loops[n]);
 const flashes=code=>code.split('1').length-1;
 const stages=[
  {
   subject:'physics',title:'Catch the sunlight',
   question:'Sunlight comes down at 45°. Can you get 12 watts (W) from the panel?',
   clue:'Check the whole panel is in sunlight. Turn it until the rays meet its surface at a right angle.',
   reward:'Solar panel',finding:'In this model the clear panel gives 12 joules each second when the rays hit it at a right angle.',
   controls:[{label:'Panel tilt',choices:['Flat','45°','Vertical']},{label:'Shade screen',choices:['Half covered','Clear']}],
   render(v){
    const [angle,clear]=v,theta=tilt[angle]*Math.PI/180;
    const rays=repeat(5,i=>{
     const x=156+(i-2)*24*Math.cos(theta)-9*Math.sin(theta),y=98-(i-2)*24*Math.sin(theta)-9*Math.cos(theta);
     return `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)})"><path d="M-150 -150L0 0" stroke="#fff0a1" stroke-width="2.6"/><path d="M-14 -22L-10 -10 -22 -14Z" fill="#fff9d9"/></g>`;
    });
    return svg(`${bay(0)}
     <path d="M0 161L41 155 57 161 88 153 166 151 192 159 216 158 256 183V190H0Z" fill="#bc8656"/>
     <path d="M0 168L47 177 67 165 120 184 176 159 203 175 240 178 264 190H0Z" fill="#6c4c44"/>
     <path d="M126 155L156 98 186 155M115 155H197" stroke="#1c354e" stroke-width="8" fill="none"/>
     <g class="bay-panel" transform="translate(156 98) rotate(-${tilt[angle]})">
      <rect x="-60" y="-7" width="120" height="14" rx="3" fill="#182b42" stroke="#d6e5dc" stroke-width="2"/>
      ${repeat(10,i=>`<rect x="${i*12-59}" y="-5" width="10" height="8" fill="#3c82bb" stroke="#90e5ea" stroke-width=".6"/>`)}
      ${clear?'':'<rect x="-60" y="-9" width="60" height="15" fill="#322f48"/><path d="M-60 -10H0" stroke="#f28d4f" stroke-width="4"/>'}
     </g>${rays}
     <rect x="245" y="126" width="145" height="54" rx="8" fill="#0d293c"/>
     ${label(318,150,watts(v)+' W','#fff6bc',21)}
     ${repeat(12,i=>`<rect x="${256+i*10.5}" y="159" width="8" height="10" rx="1" fill="${i<watts(v)?'#87edd4':'#4d6774'}"/>`)}`,
     `${clear?'The whole panel is exposed':'Half the panel is shaded'}. The meter reads <b>${watts(v)} W</b>.`);
   },
   check(v){
    if(!v[1])return {ok:false,message:'The screen blocks half the panel. Move it away and watch the meter.'};
    if(watts(v)<12)return {ok:false,message:'Light is hitting the panel at a slant. Try a tilt between flat and vertical.'};
    return {ok:true,message:'Full power! Each watt means one joule of energy per second. Take the meter reading to the battery.'};
   }
  },
  {
   subject:'mathematics',title:'Share the battery charge',
   question:'Charge for 2 seconds. Set the total energy, then save 6 joules (J) for the clock. How many 3 J flashes can you afford?',
   clue:'Multiply the joules per second by 2. Subtract 6 for the clock. Divide what remains by 3.',
   reward:'Charged battery',finding:'The panel supplies 24 J. After the clock takes 6 J, the remaining 18 J pays for six flashes.',
   controls:[{label:'Total energy collected',choices:energy.map(n=>n+' J')},{label:'Flashes to send',choices:budget.map(n=>n+' flashes')}],
   render([e,f],prior){
    const total=energy[e],used=6+budget[f]*3,balance=total-used;
    const cells=repeat(12,i=>{
     const full=i*3<total,needed=i*3<used;
     const fill=!full?(needed?'#a83926':'#233e53'):i<2?'#8bcbff':needed?'#ffda71':'#7dead0';
     const symbol=!full?(needed?'×':''):i<2?'C':needed?'✦':'+';
     return `<rect x="${24+i*28}" y="86" width="24" height="43" rx="4" fill="${fill}"/>${label(36+i*28,114,symbol,full?'#123347':'white',18)}`;
    });
    return svg(`${bay(1)}
     <rect x="11" y="13" width="276" height="40" rx="9" fill="#142e45"/>
     ${label(149,39,source(prior)+' J per second × 2 seconds','#fff9dc',17)}
     <rect x="13" y="75" width="357" height="65" rx="9" fill="#102738" stroke="#dce7dc" stroke-width="3"/>
     <rect x="370" y="94" width="10" height="27" rx="2" fill="#dce7dc"/>
     ${cells}
     <rect x="13" y="150" width="357" height="31" rx="7" fill="#102738"/>
     ${label(191,171,'C  Clock       ✦  Flash       1 cell = 3 J')}`,
     `Panel reading <b>${source(prior)} J per second</b>. With your estimate of ${total} J, the clock and ${budget[f]} flashes ${balance===0?'use it all':balance>0?'leave '+balance+' J spare':'need '+(-balance)+' J more'}.`);
   },
   check([e,f],prior){
    if(energy[e]!==source(prior)*2)return {ok:false,message:'Start with the panel. It supplies '+source(prior)+' J in the first second and the same again in the next.'};
    const left=energy[e]-6-budget[f]*3;
    if(left)return {ok:false,message:left>0?'There are '+left+' J left. How many more flashes can you fit?':'You need '+(-left)+' J more than you collected. Reduce the number of flashes.'};
    return {ok:true,message:'The clock is powered and the lamp has energy for '+budget[f]+' flashes. Can you turn them into a signal?'};
   }
  },
  {
   subject:'ict',title:'Write the harbour signal',
   question:'Program three pairs of flashes. Leave one dark beat inside each pair and two dark beats after it. Each 1 is a flash and each 0 is a dark beat.',
   clue:'Start with 1, then 0, then 1. Add two zeros to end the pair. Repeat the whole pattern once per pair.',
   reward:'Beacon signal',finding:'A loop repeats a block of instructions. Three runs of 10100 send six flashes in 15 beats.',
   controls:[{label:'Code for one loop',choices:patterns},{label:'Repeat the loop',choices:loops.map(n=>n+' times')}],
   render([p,n],prior){
    const code=project(p,n),cap=allowance(prior),count=flashes(code),len=patterns[p].length;
    let sent=0;
    const strip=repeat(code.length,i=>{
     const on=code[i]==='1',ok=!on||++sent<=cap,x=19+i*18;
     const fill=on?(ok?'#ffda73':'#c44538'):'#345469';
     return `<rect x="${x}" y="${on?113:132}" width="15" height="${on?39:20}" rx="3" fill="${fill}"/>${label(x+7.5,147,ok?code[i]:'×',on&&ok?'#112839':'white',14)}`;
    });
    return svg(`${bay(2,count<=cap)}
     <rect x="11" y="15" width="217" height="38" rx="9" fill="#0d243a"/>
     ${label(119,40,'Repeat '+loops[n]+' × [ '+patterns[p]+' ]','#ffde8b',17)}
     <rect x="10" y="101" width="380" height="80" rx="9" fill="#0d243a"/>
     ${strip}
     ${repeat(loops[n],i=>`<path d="M${19+i*18*len} 158v6h${18*len-3}v-6" stroke="#94e2d0" fill="none" stroke-width="2"/>`)}`,
     `Your battery allows <b>${cap} flashes</b>. The program asks for ${count} in ${code.length} beats. ${count>cap?'The last '+(count-cap)+' cannot light.':''}`);
   },
   check([p,n],prior){
    if(p===0)return {ok:false,message:'Each run sends a single flash. Use a block with two ones to make a pair.'};
    if(p===1)return {ok:false,message:'There is just one dark beat after the second flash. Add one more zero at the end.'};
    if(flashes(project(p,n))!==allowance(prior))return {ok:false,message:n===0?'Two pairs sent. The battery has room for one more pair.':'The last pair exceeds your battery budget. Try fewer repeats.'};
    return {ok:true,message:'Three pairs sent. The harbour now has a working solar beacon!'};
   }
  }
 ];
 return stages;
})();
