// Survey a fictional wadi, analyse its suspended sediment and restore a pool.
// The small samples and light readings are classroom model data. A different
// downhill route changes the sample, so later stages use the saved evidence.
const coastWater=(()=>{
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const line=(d,c,w=2,extra='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
 const shape=(d,c)=>`<path d="${d}" fill="${c}"/>`;
 const tag=(x,y,label,w=60)=>`<rect x="${x-w/2}" y="${y-16}" width="${w}" height="24" rx="6" fill="#123245"/><text x="${x}" y="${y+1}" fill="#fff8e4" font-size="15" font-weight="700" text-anchor="middle">${label}</text>`;
 const scene=(body,note)=>`<svg viewBox="0 0 400 190" width="100%" style="display:block;max-height:240px;border-radius:12px" aria-hidden="true">${body}</svg><p>${note}</p>`;
 const sky='<rect width="400" height="190" fill="#afe2ed"/>'+circle(341,33,24,'#fff7c5')+
   shape('M0 47L46 14 98 39 133 28 184 51 228 19 263 32 286 11 346 53 400 32V190H0Z','#9da8ac')+
   shape('M0 51L23 41 74 58 140 40 216 56 298 36 325 55 376 27 400 41V190H0Z','#dc9563');
 const verdict=(ok,message)=>({ok,message});

 // All paths share a source and a destination. No pipes or pumps are modelled.
 const upper=[26,18,13],lower=[20,15,11];
 const heights=([a,b])=>[24,upper[a],lower[b],10];
 const barrier=h=>h.findIndex((z,i)=>i>0&&z>=h[i-1]);
 function profile(v){
   const h=heights(v),stop=barrier(h);
   const p=h.map((z,i)=>[40+i*106,177-z*5]);
   const ridge='M0 '+p[0][1]+'L'+p.map(pt=>pt.join(' ')).join(' ')+ 'H400V190H0Z';
   const tracks=p.slice(1).map(([x,y],i)=>{
     const [a,b]=p[i],flow=stop<0||i+1<stop;
     const d=`M${a} ${b}L${x} ${y}`;
     return line(d,'#5e493e',12)+line(d,flow?'#23c4dc':'#ffda91',7)+
       (flow?line(d,'#d9fbff',2,'class="bay-current" stroke-dasharray="7 11"'):line(d,'#643e37',2,'stroke-dasharray="5 7"'));
   }).join('');
   const marks=p.map(([x,y],i)=>circle(x,y,8,'#14394a')+
     circle(x,y,5,stop<0||i<stop?'#88f6f6':'#ffce74')+
     tag(x,y-20,h[i]+' m')+tag(x,173,['Spring','Upper','Lower','Pool'][i],74)).join('');
   const water=stop<0?'#32c9da':'#c99163';
   return scene(sky+shape(ridge,'#efbb80')+
     '<g transform="translate(0 14)">'+shape(ridge,'#bd714c')+'</g>'+
     '<g transform="translate(0 39)">'+shape(ridge,'#8d5140')+'</g>'+
     shape('M0 57Q17 32 40 57Z','#42cbe1')+
     shape('M340 128H400V142Q359 154 340 128Z',water)+tracks+marks,
     'Heights along your route are '+h.join(' m → ')+' m. '+
     (stop<0?'Water reaches the pool.':'Flow stops before the '+['','upper bend','lower bend','pool'][stop]+'.'));
 }

 // Drainage survey samples contain 1 mm sand and 0.02 mm silt, plus dissolved salt.
 const sample=([a,b]=[1,1])=>({sand:a===2?7:5,silt:b===2?8:6});
 const filters=['Open pipe','Coarse screen','Fine filter'];
 function grain(x,y){return shape(`M${x-5} ${y}l4 -5 6 2 1 6 -5 2 -6 -2Z`,'#895327')+circle(x,y-1,2,'#f2bd73');}
 function speck(x,y){return circle(x,y,2.7,'#68492d');}
 function sediment([f],prior){
   const {sand,silt}=sample(prior?.[0]);
   const left=f===2?0:silt,grains=f===0?sand:0;
   const water=left?'#dfc78b':'#8ad8e7';
   const jar=(x,colour,count,small)=>`<g transform="translate(${x} 0)">
    <path d="M0 75H100V159Q100 170 89 170H11Q0 170 0 159Z" fill="${colour}"/>
    ${line('M-4 46H0V159Q0 170 11 170H89Q100 170 100 159V46H104','#d5eff2',3)}
    ${line('M7 55V152','#fff',2)}
    ${repeat(small,i=>speck(15+i*43%73,85+i*23%56))}
    ${repeat(count,i=>grain(15+i*12,156-i%2*5))}
    ${repeat(4,i=>line(`M${85-4*i} ${65+16*i}h${9+4*i}`,'#1f6174',1.5))}
   </g>`;
   const screen=f===0?'':line('M147 111H251','#efcc8e',6)+
      line('M147 111H251','#725335',3,f===1?'stroke-dasharray="4 7"':'stroke-dasharray="2 2"');
   return scene('<rect width="400" height="190" fill="#255063"/>'+
     tag(65,26,'Stream',94)+tag(200,26,filters[f],136)+tag(335,26,'Outflow',94)+
     jar(15,'#dfc78b',sand,silt)+jar(285,water,grains,left)+
     line('M115 63H199V150H271','#a6dae5',7)+line('M263 142L271 150 263 158','#a6dae5',4)+
     shape('M134 79H264L225 132H173Z','#c0e5e8')+
     shape('M140 87H258L234 110H165Z','#dfc78b')+
     line('M134 79L173 132H225L264 79','#f4f9fa',3)+screen+
     (f>0?repeat(sand,i=>grain(158+i*13,102)): '')+
     (f===2?repeat(silt,i=>speck(155+i*12,91)):''),
     'Your channel carried '+sand+' sand grains and '+silt+' silt particles. The outflow has '+grains+' sand and '+left+' silt. Only solid particles are shown.');
 }

 // The meter uses a simplified light transmission model with rounded readings.
 function light([depth,shade],prior){
   const count=prior?.[1]?.[0]===2?0:sample(prior?.[0]).silt;
   const transmission=100-3*count;
   const reading=Math.round(transmission*[.4,.9,.6][depth]*(1-.25*shade));
   return {count,reading};
 }
 function pond(v,prior){
   const [depth,shade]=v,{count,reading}=light(v,prior);
   const bed=[169,99,138][depth],leaves=reading>=45;
   const canopy=shade*100,ray=reading>55?'#fee698':'#c6edd9';
   const weed=(x,h,green)=>`<g transform="translate(${x} ${bed}) scale(${h})">
    ${line('M0 0Q-6 -10 1 -22',green,3)}
    ${shape('M0 -8Q-1 -20 -17 -16Q-13 -7 0 -8M-1 -12Q0 -24 16 -23Q13 -14 -1 -12M0 -20Q-3 -25 3 -31Q10 -25 0 -20',green)}
    </g>`;
   const fish=shade?'<g transform="translate(49 111)" class="bay-fish">'+shape('M-13 0Q2 -17 21 0Q3 17 -13 0L-25 10V-10Z','#ffb660')+
     circle(12,-1,2,'#20334a')+shape('M-4 -8L4 -14 6 -7Z','#ffb660')+'</g>':'';
   return scene(sky+shape('M0 53H400V190H0Z',count?'#50989d':'#197e99')+
     '<g opacity=".38">'+repeat(5,i=>shape(`M${210+41*i} 54h25l-57 120h-42Z`,ray))+'</g>'+
     (shade?shape(`M0 54H${canopy}L${canopy-26} 190H0Z`,'#195569')+
     shape(`M0 37H${canopy}V51H0Z`,'#25554b')+
     repeat(shade*6,i=>line(`M${5+i*16} 39l5 9`,'#6dac71',6)):'')+
     line('M0 54H400','#efffff',2)+
     repeat(count,i=>speck(24+i*107%365,66+i*23%78))+
     shape(`M0 162L42 147 112 166H171L218 ${bed}H400V190H0Z`,'#cd9966')+
     repeat(9,i=>circle(220+i*21,bed+4+i%2*6,3+i%4,'#a66548'))+
     repeat(4,i=>weed(236+36*i,leaves?1.1:.62,leaves?'#affa94':'#e4ce8d'))+
     fish+tag(295,26,reading+' light units',152)+tag(66,26,shade*25+'% shade',111),
     (count?count+' silt particles remain. ':'The fine filter caught all the silt. ')+
     'The plant gets '+reading+' light units. '+shade*25+'% of the pool is shaded.');
 }
 return [
   {
     subject:'geography',title:'Follow the spring',reward:'Channel map',
     question:'The wadi pool is dry. Can you choose two bends so the water runs downhill all the way from the spring?',
     clue:'Read the heights from left to right. Each height must be lower than the one before it.',
     finding:'Water flowed downhill at every bend. It also carried sand and fine mud called silt.',
     controls:[{label:'Upper bend',choices:['26 m','18 m','13 m']},{label:'Lower bend',choices:['20 m','15 m','11 m']}],
     render:profile,
     check(v){
       const h=heights(v),i=barrier(h);
       return i<0?verdict(true,'Your stream reached the pool. What made the water cloudy?'):
         verdict(false,'Water would have to climb from '+h[i-1]+' m to '+h[i]+' m. Choose a smaller height at the '+(i===1?'upper':'lower')+' bend.');
     }
   },
   {
     subject:'chemistry',title:'The invisible passenger',reward:'Sediment sample',
     question:'The stream carries sand, silt and salt. Catch all the sand. What can pass through both filters without being seen?',
     clue:'Sand grains are larger than silt. Neither filter can trap salt dissolved in water. Clear water can still be unsafe to drink.',
     finding:'A filter can trap solid grains while dissolved salt passes through. Silt left in the stream blocks some sunlight.',
     controls:[{label:'Test a filter',choices:filters},{label:'Dissolved substance in the outflow',choices:['Sand','Silt','Salt']}],
     render:sediment,
     check([f,answer]){
       if(f===0)return verdict(false,'Count the large grains in the outflow. Try a screen to trap them.');
       if(answer!==2)return verdict(false,answer===0?'The filter caught the sand as solid grains. What can dissolve in water?':'Silt is made of tiny solid particles. Look for a substance you cannot see.');
       return verdict(true,f===1?'The screen trapped the sand. Silt and dissolved salt passed through. Will the pool get enough light?':'Both kinds of solid were trapped. Dissolved salt passed through. How will clearer water affect the plants?');
     }
   },
   {
     subject:'biology',title:'Bring the pool to life',reward:'Living pool',
     question:'Our model plant needs at least 45 light units for growth. Can you give it enough light and shade at least 25% of the pool for fish?',
     clue:'Plants use light for photosynthesis. Try a shallower planting shelf. The shade panels also reduce the light reaching the plant in this model.',
     finding:'The plant got enough light for growth and the fish gained shelter. Depth, silt and shade all affect light in this model.',
     controls:[{label:'Planting depth',choices:['Deep','Shallow','Middle']},{label:'Shade for fish',choices:['None','25%','50%']}],
     render:pond,
     check(v,prior){
       const {reading}=light(v,prior);
       if(!v[1])return verdict(false,'The fish still need shelter. Cover at least a quarter of the pool.');
       if(reading<45)return verdict(false,'The plant needs '+(45-reading)+' more light units. '+(v[0]!==1?'Move it closer to the surface.':'Keep some shade but reduce the cover.'));
       return verdict(true,'The plant gets '+reading+' light units and the fish have '+v[1]*25+'% shade. The wadi pool is back!');
     }
   }
 ];
})();
