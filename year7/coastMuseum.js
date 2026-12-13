// The archive, people and dates are fictional. Each caption is also the
// accessible text equivalent of the drawings. Both story orders are valid.
const coastMuseum = (() => {
  const ink='#123243', paper='#fff1ca', gold='#ffce70', coral='#ff885c';
  const many=(n,paint)=>Array.from({length:n},(_,i)=>paint(i)).join('');
  const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
  const disc=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const line=(d,c,w=1)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const label=(x,y,s,size=16,colour=ink)=>`<text text-anchor="middle" fill="${colour}" font-size="${size}" font-weight="700" x="${x}" y="${y}">${s}</text>`;
  const at=(x,y,scale,art)=>`<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
  const scene=(art,caption)=>`<svg viewBox="0 0 400 190" aria-hidden="true" focusable="false" style="display:block;width:100%;height:auto;max-height:240px;border-radius:14px">${art}</svg><p style="margin-top:.65em">${caption}</p>`;
  const result=(ok,message)=>({ok,message});
  const wave='<path d="M-23 3Q-17 -4 -10 1T3 1T17 1L23 3M-23 9Q-17 2 -10 7T3 7T17 7L23 9" stroke="currentColor" fill="none" stroke-width="3" stroke-linecap="round"/>';
  const sun=disc(0,3,7,ink)+many(8,i=>`<path transform="rotate(${i*45} 0 3)" d="M0 -7V-11" stroke="${ink}" stroke-width="2.5"/>`);
  const compass=disc(0,4,64,'#071b2b')+disc(0,-67,11,'#d08837')+disc(0,-67,7,ink)+
    disc(0,0,64,'#c67c36')+disc(0,-2,62,'#ffe29a')+disc(0,-1,58,'#a45c2c')+disc(0,0,55,ink)+
    many(48,i=>`<path transform="rotate(${i*7.5})" d="M0 -52V${i%3?-48:-44}" stroke="${i%3?'#9dccca':gold}" stroke-width="1.6"/>`)+
    many(8,i=>`<g transform="rotate(${i*45}) scale(${i%2?.69:1})"><path d="M0 -38L8 0H-8Z" fill="#70b9b4"/><path d="M0 -38L8 0H0Z" fill="#e7eed7"/></g>`)+
    '<g transform="rotate(-27)"><path d="M0 -49L6 0L0 48L-6 0Z" fill="#ff8050"/><path d="M6 0L0 48L-6 0Z" fill="#f7d391"/></g>'+
    disc(0,0,7,'#713d26')+disc(0,0,4.5,gold)+line('M-55 -16Q-43 -50 -11 -55','#fff1c2',3);
  const tag=rect(-40,-12,80,25,gold,7)+at(-16,-2,.65,wave)+label(16,7,'17',20);
  const chart='<path d="M-55 -40H66V42H-55Z" fill="#a6d5c4"/><path d="M-55 -40H-20L-13 -25L9 -20L-2 -8L-33 0L-20 13L-40 20L-55 14ZM66 -6L48 0L32 19L0 25L-5 42H66Z" fill="#edbc6e"/><path d="M-42 30Q7 22 15 -4T54 -20" stroke-dasharray="4 3" stroke="#904023" fill="none" stroke-width="2"/>'+disc(54,-20,4,ink);
  const cards=[
    {mark:'wave',number:71,person:'Ali'},
    {mark:'sun',number:17,person:'Salma'},
    {mark:'wave',number:17,person:'Noor'}
  ];
  const desk=(card,claim)=>{
    const slip=rect(0,0,400,190,ink)+rect(0,0,400,153,'#185254')+
      '<g transform="translate(66 82) rotate(-17) scale(1.65)" opacity=".3">'+chart+'</g>'+
      at(89,79,.93,compass)+at(89,134,1,'<g color="#123243">'+tag+'</g>')+
      rect(187,13,202,137,'#082435',5)+rect(183,9,202,137,paper,5)+
      rect(195,18,178,27,'#f0ce92',3)+label(284,38,'6 May 1932',17)+
      at(252,67,1,'<g color="#123243">'+(card.mark==='wave'?wave:sun)+'</g>')+label(311,77,card.number,24)+
      line('M196 90H372','#ba8957')+label(284,111,'Repair signed by',16)+label(284,134,card.person,22)+
      label(200,178,card.person+' '+claim+' this compass.',17,paper);
    return scene(slip,`<strong>Compass</strong> · wave 17<br><strong>Slip</strong> · ${card.mark} ${card.number} · ${card.person} signed for a repair on 6 May 1932.<br><strong>Your label</strong> · ${card.person} ${claim} this compass.`);
  };
  const claims=['made','repaired','owned'];
  // Both pictures can become the first frame of the story.
  const workshop=rect(0,0,178,125,'#205454')+
    many(10,i=>line(`M${12+i*18} 0v125`,'#276462',1))+
    rect(0,91,178,34,'#9d532c')+rect(0,91,178,5,'#e9a359')+
    '<g transform="translate(31 65) rotate(27)">'+rect(-2,-32,4,66,'#e7e0bf')+rect(-6,-31,12,34,coral,4)+rect(-5,-21,10,4,ink)+'</g>'+
    at(88,66,.62,compass)+at(88,104,.64,'<g color="#123243">'+tag+'</g>')+
    disc(142,48,18,'#fdcf77')+disc(142,48,15,'#87c5be')+line('M148 36Q137 32 131 43',paper,2)+line('M151 63L164 87',gold,7);
  const dhow='<path d="M-53 -5Q-10 8 54 -7L34 10H-35Z" fill="#573326"/><path d="M-47 -1Q-10 10 46 -2" stroke="#f9b76c" stroke-width="3" fill="none"/><path d="M-9 -2L-12 -60M-24 -63L40 -13" stroke="#523632" stroke-width="3"/><path d="M-21 -59L33 -16L-5 -7Z" fill="#fff8dd"/><path d="M-18 -50Q-35 -24 -40 -11L-18 -9Z" fill="#ffd48e"/>';
  const harbour=rect(0,0,178,125,'#8ad6d3')+disc(129,42,21,'#ffe0a1')+
    '<path d="M0 55L35 35L94 64L125 49L178 77V119H0Z" fill="#648996"/><path d="M0 41L53 73L113 65L178 45V89H0Z" fill="#496178"/>'+
    rect(0,78,178,47,'#108889')+many(11,i=>line(`M${i*53%149} ${81+i*31%42}h${7+i%4*4}`,'#71d9bf',2))+
    at(87,91,1.05,dhow);
  const panels=[workshop,harbour];
  const events=['Noor repaired the compass.','A boat captain collected it.'];
  const joins=['That evening','The day before','The next day'];
  const destinations=['map','compass','boat'];
  const words=['الخريطة','البوصلة','القارب'];
  const directions=['إلى اليسار','إلى الأمام','إلى اليمين'];
  const ar=s=>`<bdi dir="rtl" lang="ar" style="font:700 1.25em 'Noto Naskh Arabic',serif">${s}</bdi>`;
  const caption=(order,join,prior)=>{
    const frame=(x,k)=>at(x,12,1,panels[k]+rect(0,0,80,24,ink)+label(40,18,(6+k)+' May',16,paper));
    const board=rect(0,0,400,190,ink)+frame(12,order)+frame(210,1-order)+
       disc(200,76,16,gold)+line('M192 76h16m-7 -7l7 7 -7 7',ink,3)+
       label(200,169,joins[join],19,paper);
    const name=cards[prior?.[0]?.[0]]?.person||'Noor';
    const lead=order?'A boat captain collected the compass.':events[0];
    const end=order?name+' repaired it.':'a boat captain collected it.';
    return scene(board,`6 May · ${name} repaired the compass.<br>7 May · A boat captain collected it.<br><strong>Your caption</strong> · ${lead} ${joins[join]}, ${end}`);
  };
  const halls=[0,2,1]; // Map to the left, boat ahead, compass to the right.
  const gallery=(object,turn,prior)=>{
    const start=prior?.[1]?.[0]===1?2:1;
    const sign=rect(0,0,400,190,'#edd3a0')+
      '<path d="M0 0L129 22V108L0 166ZM400 0L271 22V108L400 166Z" fill="#cb844e"/>'+
      '<path d="M0 142L129 105H271L400 142V190H0Z" fill="#a6d8c7"/>'+
      many(7,i=>line(`M${137+21*i} 105L${-46+82*i} 190`,'#6caea2'))+
      line('M0 150H400M57 126H343M101 114H299','#6caea2')+
      [1,0,2].map((k)=>{
        const x=[65,200,335][k],y=k===1?53:74;
        const exhibit=[at(0,0,.62,chart),at(0,24,.74,dhow),at(0,0,.49,compass)][k];
        return at(x,y,1,'<path d="M-48 43V-7Q-48 -38 0 -48Q48 -38 48 -7V43Z" fill="#183e50" stroke="#ffdf9b" stroke-width="5"/>'+exhibit+
          rect(-54,38,108,7,gold,2)+rect(-47,45,94,4,'#744128'));
      }).join('')+
      '<path d="M200 170L'+[65,200,335][turn]+' '+[135,109,135][turn]+'" fill="none" stroke="#164152" stroke-width="6" stroke-dasharray="3 10" stroke-linecap="round"/>'+
      at([65,200,335][turn],[135,109,135][turn],1,disc(0,0,12,ink)+disc(0,0,7,gold))+
      rect(111,152,178,33,ink,7)+label(200,175,['←','↑','→'][turn]+'  '+destinations[object],19,paper);
    return scene(sign,`<strong>First stop</strong> · ${start===1?'Noor’s repair, at the compass case.':'The captain’s collection, at the boat.'}<br>Map on the left · boat ahead · compass on the right.<br><strong>Your sign</strong> · ${ar(words[object]+' '+directions[turn])} · The visitor reaches the ${destinations[halls[turn]]}.`);
  };
  return [
    {
      subject:'history',title:'The compass with no label',
      question:'Three repair slips survived in our imaginary harbour archive. Match both marks on the compass, then choose what the slip proves.',
      clue:'Read the symbol and the number together. A person can fix a compass without making or owning it.',
      reward:'Matched repair slip',finding:'A wave and the number 17 link this compass to Noor’s repair on 6 May 1932.',
      controls:[{label:'Inspect a slip',choices:['Slip A','Slip B','Slip C']},{label:'What did the signer do?',choices:claims}],
      render:([slip,claim])=>desk(cards[slip],claims[claim]),
      check:([slip,claim])=>{
        if(slip===0)return result(false,'The wave matches. Check the order of the two digits.');
        if(slip===1)return result(false,'The number matches. Compare the sun with the symbol on the compass.');
        if(claim!==1)return result(false,'Both marks match. What job did Noor actually sign for?');
        return result(true,'You linked the right record to the compass. Noor signed for the repair.');
      }
    },
    {
      subject:'english',title:'Tell the story in two frames',
      question:'A new receipt shows that a boat captain collected the compass on 7 May. Start with either scene. Choose the time phrase that keeps both dates true.',
      clue:'Read from left to right. From 6 to 7 May you move forward one day. From 7 to 6 May you go back one day.',
      reward:'Illustrated exhibit',finding:'The same two events can be told in either order if the time phrase shows which happened first.',
      controls:[{label:'Open your story with',choices:['The repair','The collection']},{label:'Link the two scenes',choices:joins}],
      render:([order,join],prior)=>caption(order,join,prior),
      check:([order,join])=>{
        if(join===0)return result(false,'“That evening” keeps both events on the same date. Check the two dates.');
        if(join!==(order?1:2))return result(false,order?'You opened on 7 May. Which phrase takes the reader back to 6 May?':'You opened on 6 May. Which phrase moves the reader forward to 7 May?');
        return result(true,order?'Your flashback takes the reader from the collection back to the repair.':'Your caption takes the reader from the repair to the collection one day later.');
      }
    },
    {
      subject:'arabic',title:'Open the gallery',
      question:'Visitors face the boat. Make an Arabic sign that names the first exhibit in your story and points to it.',
      clue:'الخريطة = map · البوصلة = compass · القارب = boat. اليسار = left · الأمام = ahead · اليمين = right.',
      reward:'Gallery guide',finding:'An exhibit name and a direction help visitors find where your story begins.',
      controls:[{label:'Name the exhibit',choices:words},{label:'Choose a direction',choices:directions}],
      render:([object,turn],prior)=>gallery(object,turn,prior),
      check:([object,turn],prior)=>{
        const start=prior?.[1]?.[0]===1?2:1;
        if(object!==start)return result(false,`Your sign names the ${destinations[object]}. Which word names the ${destinations[start]}?`);
        if(halls[turn]!==start)return result(false,`The name matches. Your visitor reached the ${destinations[halls[turn]]}. Try a different direction.`);
        return result(true,'Your visitor found the '+destinations[start]+'. The gallery is ready to open.');
      }
    }
  ];
})();
