// One landscape, assembled from each pupil's three chapter records.
// The same view is used as an illustration and as a replayable story.
const coastArt=(()=>{
 let instance=0;
 return ([water,solar,museum],film=-1,flags=[])=>{
  const uid='cv'+(++instance)+'-';
  const lit=solar===3, green=water===3, open=museum===3;
  const loop=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const fill=c=>c[0]==='@'?'url(#'+uid+c.slice(1)+')':c;
  const p=(c,d,a='')=>`<path d="${d}" fill="${fill(c)}" ${a}/>`;
  const line=(c,d,w=1,a='')=>p('none',d,`stroke="${c}" stroke-width="${w}" ${a}`);
  const dot=(x,y,r,c,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill(c)}" ${a}/>`;
  const use=(id,x,y,s=1)=>`<use href="#${uid+id}" transform="translate(${x} ${y}) scale(${s})"/>`;
  const grad=(id,colors,radial=false)=>`<${radial?'radialGradient':'linearGradient x1="0" y1="0" x2="0" y2="1"'} id="${uid+id}">${colors.split(' ').map((c,i,a)=>`<stop offset="${Math.round(100*i/(a.length-1))}%" stop-color="#${c.slice(0,6)}" stop-opacity="${c.length>6?c.slice(6):1}"/>`).join('')}</${radial?'radialGradient':'linearGradient'}>`;
  const yellow='#ffe491',shadow='#1a3448';
  const bunting=flags.some(Boolean)?
   line('#4f322f','M442 229Q510 271 602 302',1.7)+flags.map((colour,i)=>{
     const t=(i+.5)/9,x=442+136*t+24*t*t,y=229+84*t-11*t*t;
     return colour?p(colour,`M${x-7} ${y-3}l14 6 -13 14Z`,'stroke="#492e39" stroke-width="1"'):'';
   }).join(''):'';
  const flagCount=flags.filter(Boolean).length;
  const desc=[
    ['Dry wadi','Spring found','Water flowing','Green pool and palm grove'][water],
    ['Stone tower','Solar panels installed','Lantern fitted','Beacon lit'][solar],
    ['Quiet harbour','Museum built','Compass exhibit in place','Museum open'][museum]
  ].join('. ')+'.'+(bunting?' The dhow carries '+flagCount+' subject flag'+(flagCount===1?'':'s')+'.':'')+(green&&lit&&open?' A sea turtle swims alongside the dhow.':'');
  const palm=(x,y,s=1,flip=false)=>`<g transform="translate(${x} ${y}) scale(${s*(flip?-1:1)} ${s})">${use('palm',0,0)}</g>`;
  const windows=(x,y,count,gap,w,h,inside)=>loop(count,j=>{
    const a=x+j*gap;
    return p(inside,`M${a} ${y}v-${h}q0 -5 ${w/2} -8q${w/2} 3 ${w/2} 8v${h}Z`);
  });
  const sky=lit?'17294c 414b84 d0889e ffc48a':'3187aa 7fc7cc ffb775 ffd887';
  const glow=lit?'fce9bb.6 ffb578.15 ffd0800':'fffed4.96 ffc372.7 ffb4680';
  const scene=`
  <defs>
   ${grad('sky',sky)}${grad('halo',glow,true)}
   ${grad('sun','fff8cf ffd681')}${grad('lamp','fffedf ffd04f.65 fca639.16 f6a4330',true)}
   ${grad('water',lit?'6e7394 3d6892 185573 0c344c':'54bbbf 318dab 107698 123c59')}
   ${grad('wall','fff3cf f1b670 d0844e')}${grad('stone','da8a57 84515b 343e57')}
   ${grad('sail','fff5ce fff6d3 e9a665')}${grad('shade','40586a 203649')}
   ${grad('mist','c7ffff0 ffffff.7')}
   <g id="${uid}palm">
     ${p('#492f32','M-5 0Q8 -46 2 -86H8Q13 -46 4 0Z')}
     ${line('#e48b46','M3 -2Q13 -58 6 -84',2)}
     ${loop(7,i=>line('#241e27','M'+(i>2?1:-1)+' '+(-9-i*10)+'l8 3',1.6))}
     <g transform="translate(5 -79)">
     ${loop(10,i=>`<g transform="scale(${i%2?1:-1} 1) rotate(${-48+Math.floor(i/2)*23+(i%2)*6}) scale(${[.55,.89,1,.86,.7][Math.floor(i/2)]} 1)">
      ${p(['#6d9347','#236256','#133f40','#446f35','#123d3c'][Math.floor(i/2)],'M0 0C12 -24 41 -18 52 6L42 1 39 -5 40 0 30 -3 27 -10 28 -3 21 -4 17 -9 18 -3Z')}
      ${line('#eac55c','M0 0Q28 -29 52 6',1.3)}
     </g>`)}
     ${dot(7,2,4,'#bd703a')}${dot(-1,5,5,'#984521')}
     </g>
   </g>
   <g id="${uid}bird">${p('#233548','M-16 -5Q-7 -6 0 0Q6 -9 14 -8Q5 -4 1 3L-2 3Q-7 -2 -16 -5Z')}</g>
   <g id="${uid}skiff">
    ${p('#993f29','M-24 -8Q-4 -3 26 -12L17 -1H-16Z')}
    ${line('#ffe49d','M-24 -8Q-4 -3 26 -12',2)}
    ${p('#fef6cf','M-7 -11V-44L17 -14Z')}
    ${line('#5a3530','M-7 -5V-44',1.5)}
   </g>
   <g id="${uid}pot">${p('#d97d39','M-6 0L-10 -9Q-11 -15 -4 -17V-21H4V-17Q11 -15 10 -9L6 0Z')}${line('#ffda8b','M-10 -10H10M-4 -20H4',2)}</g>
  </defs>
  <g class="cv-camera">
   <path fill="url(#${uid}sky)" d="M0 0H1024V229H0Z"/>
   ${dot(697,139,214,'@halo')}
   <g class="cv-sun">${dot(697,lit?72:141,lit?20:39,lit?'#fff8ea':'@sun')}
    ${lit?dot(689,65,19,'#6c6190'):''}</g>
   ${lit?`<g class="cv-stars">${loop(49,i=>dot((i*181+10)%1024,(i*67+i*i)%92,(i%3+1)*.46,'#fff6d8'))}</g>`:''}
   <g opacity="${lit?.23:.67}">
    ${p('#ffe2b1','M0 32L171 46 78 42 111 49 220 58 0 50Z M203 75L327 71 302 65 421 79Z M850 29L1024 17V27L924 32 956 27Z M554 108L634 99 661 98 636 103 793 102Z M650 152L793 139 719 149 740 151Z')}
   </g>
   ${p(lit?'#76658a':'#e4a07a','M0 100L109 68 174 116 213 107 303 164 381 142 414 145 463 172 498 149 550 153 602 174 676 157 699 164 796 99 827 102 889 65 915 82 971 54 1024 61V234H0Z')}
   ${p(lit?'#564f78':'#bf7466','M0 92L87 95 120 124 171 117 201 165 213 154 240 154 302 181 342 153 368 157 387 144 393 159 456 191 578 163 629 175 688 195 796 136 839 123 894 85 917 108 1024 70V228H0Z')}
   ${p('#fbc482','M300 183L342 153 368 157 386 145 360 170 345 160Z M749 163L796 136 839 123 893 86 848 127 859 131 821 133Z')}
   ${p(lit?'#3d476c':'#8a5764','M0 47L64 66 106 126 150 99 203 127 242 174 279 173 345 214 409 189 459 181 643 211 699 215 750 185 811 156 875 105 961 119 1024 82V227H0Z')}
   ${p('#44546a','M0 116L121 150 208 187 262 190 323 214 354 217 428 192 623 213 687 220 776 201 834 143 867 147 946 91 1000 104 1024 89V225H0Z')}
   ${p('#bc7063','M842 139L947 91 927 107 900 124 871 152 887 129Z M982 122L1024 89V112Z M68 71L105 126 151 99 202 127 147 108 173 144 128 123 112 140Z')}
   ${line('#e5a170','M0 46L64 65 105 126 150 99 203 128M899 116L946 91 986 101M511 216H794',1.4)}
   <g class="cv-flock">${use('bird',291,97,.8)}${use('bird',323,84,1.1)}${use('bird',338,101,.56)}${use('bird',280,121,.48)}</g>
   <path fill="url(#${uid}water)" d="M0 223H1024V400H0Z"/>
   ${loop(48,i=>p(lit?'#e9b0bd':'#fff0b9',`M${691+Math.round(Math.sin(i*6.74)*i)-i*.5} ${223+i*3.2}l${35+i%7*6} -2 -17 3 -40 1Z`,`opacity="${.72-i*.013}"`))}
   ${loop(92,i=>p(i%3?'#89f2ef':'#053e5d',`M${(i*271)%1024} ${231+(i*47)%166}l${15+i%6*9} -1 -14 2 -25 .5Z`,'opacity=".38"'))}
   ${use('skiff',352,250,.53)}${use('skiff',787,255,.65)}
   <!-- Beacon headland -->
   ${p('#1a4862','M296 254L590 241 686 250 609 257 625 263 541 261 562 267 396 264 426 259Z')}
   ${p('@stone','M309 253L347 236 391 187 459 168 530 165 572 175 619 222 648 235 658 249 506 257Z')}
   ${p('#473950','M322 250L397 188 460 168 510 196 497 211 529 241 514 257Z')}
   ${p('#9b5b4b','M400 198L465 172 440 196 458 194 386 235Z M489 230L513 196 525 223Z M335 248L377 213 358 245Z')}
   ${p('#f0a064','M490 170L573 176 620 222 588 205 598 218 570 191 523 191Z M640 243L600 224 583 218 591 230Z')}
   ${line('#edb475','M623 238L610 226 578 217 565 207 532 202 544 196 515 190',3)}
   ${p('#b7784d','M427 184V150H493V182Z')}
   ${p('#ffd188','M427 154V147H498V155Z M426 150v-9h9v9h12v-9h9v9h12v-9h9v9Z')}
   ${windows(436,173,3,19,6,7,shadow)}
   ${p('@wall','M464 169L475 94H532L543 169Z')}
   ${p('#af6249','M464 169L475 94H508L504 169Z')}
   ${p('#653e3b','M475 99H532L534 109H473Z')}
   ${p('#ffcc83','M467 92H540V101H467Z M467 92V82H477V92H488V82H498V92H509V82H519V92H530V82H540V92Z')}
   ${windows(484,133,3,17,5,11,shadow)}
   ${solar>=2?`<path fill="#273746" d="M483 83V53L503 38 524 53V83Z"/>
    <path fill="${lit?'#ffd355':'#8bbec8'}" d="M486 57H521V79H486Z"/>
    ${line('#374a55','M495 56V80M512 56V80M479 54H528M503 38V29',3)}
    ${dot(503,29,3,yellow)}`:''}
   ${solar>=1?`<g transform="translate(417 165)">
     ${line('#43353c','M-14 37L-10 8M49 20V42',4)}
     ${p('#114c7d','M-48 28L-26 -6 61 -6 38 28Z','stroke="#ffc987" stroke-width="3"')}
     ${loop(5,i=>line('#89e3ef','M'+(-12+i*15)+' -5l-21 32',1.3))}
     ${line('#b2d9e0','M-33 5H53M-40 16H45',1.5)}
     ${lit?line('#fffa91','M-4 29V35H47V10L64 5V-27L73 -36',2,'class="cv-charge"'):''}
    </g>`:''}
   ${lit?`<g class="cv-ignite">
    <g class="cv-ray">${p('#ffdc7e','M503 67L904 37 898 137Z','opacity=".18"')}${p('#ffefab','M503 67L837 76 856 101Z','opacity=".3"')}</g>
    ${dot(503,67,64,'@lamp')}${dot(503,67,9,'#fffade')}
    ${loop(6,i=>dot(543+i*17,193+i*8,3,yellow))}</g>`:''}
   ${p('#183449','M292 254L354 232 373 234 401 223 436 231 473 230 512 251 560 237 589 242 662 239 686 249 494 258Z')}
   <!-- Spring -->
   ${p('@stone','M0 107L66 144 103 135 167 156 192 174 207 214 270 225 296 267 322 291 282 316 0 330Z')}
   ${p('#512e3b','M0 97L58 145 91 140 51 171 82 162 61 238 155 172 147 203 183 192 176 219 135 255 0 285Z')}
   ${p('#d78451','M0 98L59 142 100 134 168 157 190 174 113 147 152 180 89 148 53 158Z M186 193L206 214 270 226 197 229Z')}
   ${p('#182f3c','M-1 219L72 211 115 237 94 245 172 268 218 252 278 277 319 304 180 323 -1 316Z')}
   ${water?`<ellipse cx="162" cy="208" rx="28" ry="7" fill="#84efdc"/>${dot(160,202,22,'@mist')}`:''}
   ${water>=2?`<g class="cv-stream">
    ${p('#55ceca','M147 208Q152 229 119 252L141 264Q185 238 181 208Z M119 248Q100 264 145 270L200 276 204 299H242Q239 269 221 266L155 254Z')}
    ${line('#c4fff9','M170 210Q164 243 138 255L209 271Q223 275 224 300',3)}
    ${line('#a0eee8','M154 209Q154 226 123 252L206 276 214 300',2,'class="cv-flow"')}
    ${p(green?'#63cfa7':'#47c3b9','M105 313L186 289 257 290 348 312 267 316 308 319 167 320Z')}
    ${loop(10,i=>dot(191+i*7,295+i%3*3,6-i%3,'#aaf7ee'))}</g>`:''}
   ${green?`<g class="cv-grove">
    ${loop(22,i=>dot(4+i*8+(i>=13?136:0),265+Math.floor(Math.sin(i*2)*9),13+i%6,i%2?'#307858':'#a2be56'))}
    ${palm(54,277,1.39,true)}${palm(93,269,.83)}${palm(232,260,.64,true)}${palm(268,278,.83)}
   </g>`:''}
   ${p('#173846','M0 247L107 266 161 278 195 299 0 321Z M237 277L280 269 344 295 251 301Z')}
   ${green?`<g class="cv-reeds">
    ${loop(10,i=>`<g transform="translate(${130+i*7+(i>4?104:0)} ${306+i%3*3}) scale(${.48+i%4*.16})">
     ${p('#6fb442','M0 0Q-10 -1 -18 -19L-6 -8 -4 -32 3 -7 15 -21Q9 -2 0 0Z')}
     ${line('#c8da4b','M1 0L3 -17',2)}${dot(3,-19,3,'#ee9852')}
    </g>`)}
    ${line('#b7ffe0','M144 313h34m-6 4h11m73 -11h54m-40 7h12',2)}
   </g>`:''}
   <!-- Waterfront museum -->
   ${p('#193342','M700 292L819 255 1024 263V329L838 324 884 313 728 309 790 296Z')}
   ${p('#e09855','M700 292L758 269H1024V287L789 290Z')}
   ${p('#93524a','M700 292H1024V304L702 300Z')}
   ${palm(980,263,1.18)}${palm(761,272,.68,true)}
   ${museum?`<g>
    ${p('@wall','M777 271V207H955V271Z M824 216V175H908V216Z')}
    ${p('#b4684a','M777 207L789 201V272H777Z M904 176L915 185V204H904Z M944 204L960 215V272H944Z')}
    ${p('#ffe2a0','M771 212V202H960V212Z M817 172H914V181H817Z')}
    ${loop(9,i=>p('#ffcf87','M'+(820+10*i)+' 172v-6h8v6Z'))}
    ${windows(838,199,4,16,8,8,open?yellow:shadow)}
    ${windows(790,271,6,26,19,31,shadow)}
    ${p('#e0a05e','M841 271V213H890V271Z')}
    ${windows(849,271,1,34,33,37,open?'@sun':shadow)}
    ${line('#ffdf9d','M770 217H956M775 271H955',3)}
    ${museum>=2?[799,825,903,929].map(x=>use('pot',x,269,.72)).join(''):''}
    ${museum>=2?`<g class="cv-compass">
     ${dot(865,202,18,'#d79039')}${dot(865,202,16,'#ffe39c')}${dot(865,202,14,shadow)}
     ${p('#ffe7a3','M852 202L865 199 878 202 865 205Z')}
     ${p('#f57646','M859 190L869 200 862 204Z')}${p('#ffdef1','M869 200L871 214 862 204Z')}
     ${dot(865,202,2,yellow)}
    </g>`:''}
    ${open?`<g class="cv-festival">
     ${line('#452837','M748 195Q806 247 864 151Q926 240 988 182',1.6)}
     ${loop(19,i=>p(['#e44c41','#ffe69c','#18a992'][i%3],'M'+(748+Math.min(i,9)*116/9+Math.max(0,i-9)*124/9)+' '+Math.round(i<9?195+104*i/9-148*(i/9)**2:151+178*(i-9)/9-147*((i-9)/9)**2)+'l9 -1 -5 12Z'))}
     ${[792,842,890,938].map(x=>dot(x,231,22,'@lamp')+dot(x,231,3,yellow)).join('')}
     ${dot(865,246,41,'@lamp')}
    </g>`:''}
   </g>`:p('#8a5551','M782 267V232L820 239 838 253V267Z M856 268V252L900 239 924 249 935 268Z')}
   ${loop(7,i=>p('#432f35','M'+(735+i*44)+' 303v-20h6v20Z'))}
   ${open?loop(7,i=>dot(738+i*44,282,3,yellow)+line(yellow,'M'+(733+i*44)+' 310h12l-17 6h10',1.5)):''}
   ${use('skiff',923,338,.95)}
   <!-- Sewn dhow, foredeck and lateen sail -->
   <g class="cv-dhow">
   ${p('#0b4053','M379 344L560 326 619 338 571 346 596 350 493 359 425 352Z')}
   ${line('#a1e3df','M335 340L459 335 511 341 595 332 643 332M437 350L514 353 574 348',2)}
   ${line('#4f322f','M507 238V324M442 229L575 307',4)}
   ${p('@sail','M450 237Q434 286 456 307Q506 308 566 305Z')}
   ${p('#ffd781','M521 273L580 305 536 295Z')}
   ${line('#bc7555','M449 243L536 306M448 261L513 307M447 278L478 307',1.1)}
   ${line('#733631','M411 316L442 230 506 244 602 302M472 310L507 270',1.2)}
   ${p('#ab3d2f','M507 235L480 232 488 240 482 244 507 246Z')}
   ${bunting}
   ${p('#ffb555','M432 302H473V319H432Z M431 297H469L480 304H423Z')}
   ${windows(440,317,3,10,6,4,shadow)}
   ${p('#67312a','M400 309Q548 332 610 295L578 331Q522 356 429 338Z')}
   ${p('#ae5234','M414 316Q523 346 604 304L593 313Q531 348 425 328Z')}
   ${line('#ffd37b','M397 307Q540 334 611 294M414 322Q520 350 599 309',3)}
   ${loop(9,i=>dot(438+16*i,334-Math.pow(i-3.5,2)*.46,1.9,'#fcba5f'))}
   </g>
   ${p('#142f3d','M0 276L65 293 91 321 154 337 183 371 250 384 275 400H0Z M733 400L780 382 819 388 856 372 904 387 969 341 1024 349V400Z')}
   ${p('#8f5350','M0 290L62 294 87 320 46 300Z M64 331L153 336 183 370 104 345Z M838 388L855 372 905 386 865 384Z M896 378L969 340 1024 348 956 351Z')}
   ${green&&lit&&open?`<g class="cv-turtle">
    ${line('#99dbdb','M671 370q-46 4 -85 -1M749 365l-16 3M661 360l-48 -1',2)}
    ${p('#147b78','M698 357Q666 344 660 352L678 360Z')}
    ${p('#65c796','M702 366Q714 348 725 351Q736 355 731 363L718 366Z')}
    ${dot(724,356,2,'#113554')}
    ${p('#eec579','M647 364Q676 330 714 365Q687 373 647 364Z')}
    ${p('#328a72','M651 363Q676 334 710 364Z')}
    ${line('#9db04e','M675 347l-3 9 8 7 9 -7 -5 -8 M672 356l-11 1 -2 6 M689 356l8 -1 4 8',2)}
    ${p('#46af93','M702 366Q690 388 659 382L687 365Z','class="cv-fin"')}
    ${line('#90efdd','M645 365l30 1M700 367l38 -2M658 383l20 1',2)}
   </g>`:''}
   ${palm(3,377,1.34)}${palm(1018,397,.93,true)}
  </g>`;
  return `<div class="coast-art" data-film="${film}"><svg viewBox="0 0 1024 400" role="img" aria-label="${desc}" xmlns="http://www.w3.org/2000/svg">${scene}</svg></div>`;
 };
})();
