(() => {
  const no = message => ({ok:false, message});
  const yes = message => ({ok:true, message});

  // Readers construct a case, then re-evaluate it in one of two possible endings.
  const passage = [
    'The clock in the cottage struck three.',
    'Sami reached behind it and pulled out a hidden key.',
    'A kettle hissed on the stove.',
    '“Mind the loose tile under that rug,” he warned.'
  ];
  const claims = [
    'Sami has visited the cottage before.',
    'Sami took a key from behind the clock.',
    'Sami built the cottage himself.'
  ];
  const kinds = ['Stated fact','Possible inference','Unsupported guess'];
  const endings = [
    {name:'The envelope',text:[
      'Sami unfolded a plan his aunt had sent him before our trip.',
      'The plan marked both the key and the loose tile.',
      'On the back was a recipe for date cake.'
    ],line:1,claim:0,
    takeaway:'The plan could explain how Sami knew both secrets. His first visit is still possible.'},
    {name:'The album',text:[
      'A photo showed Sami on that very rug in the cottage last year.',
      'His aunt turned the page of the album.',
      'A faded bus ticket fell out.'
    ],line:0,claim:2,
    takeaway:'The photograph places Sami inside the cottage last year. His claim to be a first-time visitor is doubtful.'}
  ];
  const quoteButton = (line,i,marked,key) =>
    '<button type="button" class="fw-quote" id="fw-'+key+'-'+i+'" data-fw-'+key+'="'+i+'" aria-pressed="'+marked+'"><span aria-hidden="true">'+(marked?'✓':i+1)+'</span><span>'+esc(line)+'</span></button>';
  const pins = s => Array.isArray(s.lines) ? [...new Set(s.lines.filter(i=>Number.isInteger(i) && i>=0 && i<passage.length))].slice(-2) : [];
  const verdict = s => (s.end===0 || s.end===1) ? endings[s.end] : null;
  register('english2',{
    skill:'Inference and evidence',
    hook:'Is this really Sami’s first visit?',
    summary:'Mark clues in a mystery, choose an ending and decide what the evidence supports.',
    souvenir:'My cottage investigation',
    recap:'A writer may give clues without stating a conclusion. New evidence can strengthen an inference or suggest another explanation.',
    takeaway(s){const ending=verdict(s);return ending?ending.name+'. '+ending.takeaway:'Read the evidence before deciding.';},
    teaching:{
      title:'Read between the lines',
      idea:'A stated fact appears in the text. An inference is an idea you can support using clues. A guess without a clue is harder to defend.',
      picture:'<p>“Nura folded her <b>wet umbrella</b>. Drops rolled down the handle.”</p>',
      question:'Which idea has support in the text?',choices:['Nura missed the bus.','It may have been raining.'],answer:1,
      why:'The water on the umbrella suggests rain. “May” allows for other explanations.',
      clue:'Look at the wet umbrella. Does the writer give any clues about a bus?'
    },
    steps:[
      {
        title:'Is this really Sami’s first visit?',
        instruction:'Read the opening. Mark the two lines that show Sami knows about things he cannot see.',
        hint:'Which lines describe what Sami does or says?',
        help:'A hidden key and a tile under a rug are hard to see. Mark the lines that mention them.',
        action:'Check my clues',
        render(s){
          const picked=pins(s);
          return '<div class="fw-page"><div class="fw-kicker"><b>The cottage</b><span aria-live="polite">'+picked.length+' of 2 marked</span></div>'+
            '<p class="fw-opening">“I’ve never been inside this cottage,” said Sami.</p><div class="fw-lines" role="group" aria-label="Mark two clues">'+
            passage.map((line,i)=>quoteButton(line,i,picked.includes(i),'line')).join('')+'</div><div class="fw-small">Select a marked line again to clear it.</div></div>';
        },
        setup(root,s,update){
          root.querySelectorAll('[data-fw-line]').forEach(b=>b.onclick=()=>{
            const picked=pins(s), i=Number(b.dataset.fwLine);
            update({lines:picked.includes(i)?picked.filter(k=>k!==i):[...picked.slice(-1),i]});
          });
        },
        check(s){
          const picked=pins(s);
          if(picked.length!==2)return no('Select two different lines. Look for things hidden from view.');
          if(picked.includes(0))return no('The chime tells us the time. Which line shows that Sami knows where to reach?');
          if(picked.includes(2))return no('The kettle makes a sound anyone could hear. What does Sami know about the floor?');
          return yes('Sami knows two hidden details. A previous visit could explain that, but another explanation might fit too.');
        }
      },
      {
        title:'How certain can you be?',
        instruction:'Sort each statement by the evidence in the opening. A possible inference has a clue to support it.',
        hint:'One action is described directly. Another idea is plausible. A third idea has no supporting clue.',
        help:'We see Sami take the key. His knowledge suggests a visit. There is no evidence about who built the cottage.',
        action:'Check the evidence',
        render(s){
          return '<div class="fw-page"><p class="fw-opening">'+esc(passage[1])+' '+esc(passage[3])+'</p></div>'+
            '<div class="fw-sort">'+claims.map((v,i)=>'<label><span>'+esc(v)+'</span><select id="fw-kind-'+i+'" data-fw-kind="'+i+'"><option value="">Choose a label</option>'+
            kinds.map((k,j)=>'<option value="'+j+'"'+(s['type'+i]===j?' selected':'')+'>'+k+'</option>').join('')+'</select></label>').join('')+'</div>';
        },
        setup(root,s,update){
          root.querySelectorAll('[data-fw-kind]').forEach(el=>el.onchange=()=>update({['type'+el.dataset.fwKind]:el.value===''?null:Number(el.value)},false));
        },
        check(s){
          if(![s.type0,s.type1,s.type2].every(x=>kinds[x]))return no('Give each statement a label. Start with the one that repeats an action in the passage.');
          if(s.type1!==0)return no('The writer tells us Sami pulled out the key. You can point directly to those words.');
          if(s.type0!==1)return no('Sami knows about the tile, so a visit is plausible. The writer has not confirmed it.');
          if(s.type2!==2)return no('The writer tells us what Sami knows about the cottage. Is there a clue about the builder?');
          return yes('You separated the action on the page from a possible explanation. A new clue could change your explanation.');
        }
      },
      {
        title:'Does the new clue change your mind?',
        instruction:'Choose an ending. Mark its strongest line of evidence and choose the conclusion it supports.',
        hint:'Which line connects Sami to a source of information or to a previous visit?',
        help:'A plan showing both secrets could teach Sami where to look. A photograph of him inside last year is evidence of a previous visit.',
        action:'Check my conclusion',
        render(s){
          const story=verdict(s);
          return '<div class="fw-endings" role="group" aria-label="Choose an ending">'+endings.map((e,i)=>'<button type="button" class="btn" id="fw-end-'+i+'" aria-pressed="'+(s.end===i)+'" data-fw-end="'+i+'">'+esc(e.name)+'</button>').join('')+'</div>'+
            (story?'<div class="fw-finale"><div class="fw-page"><div class="fw-lines" role="group" aria-label="Mark the strongest evidence">'+story.text.map((line,i)=>quoteButton(line,i,s.proof===i,'proof')).join('')+'</div></div>'+
            choices(s,'claim',['Sami could know the secrets without visiting.','Sami must have built the cottage.','There is strong evidence of a previous visit.'])+'</div>':
            '<div class="fw-page"><p class="fw-opening">“I’ve never been inside this cottage,” said Sami.</p><p>How did he know about the key and the tile?</p></div>');
        },
        setup(root,s,update){
          root.querySelectorAll('[data-fw-end]').forEach(el=>el.onclick=()=>{
            const end=Number(el.dataset.fwEnd);
            if(end!==s.end)update({end,proof:null,claim:null});
          });
          root.querySelectorAll('[data-fw-proof]').forEach(el=>el.onclick=()=>update({proof:Number(el.dataset.fwProof)}));
        },
        check(s){
          const ending=verdict(s);
          if(!ending)return no('Choose the envelope or the album. Each one reveals a different possible ending.');
          if(s.proof!==ending.line)return no(s.end===0?'Mark the line that shows exactly what Sami could learn from the plan.':'Mark the line that puts Sami inside the cottage at an earlier date.');
          if(!Number.isInteger(s.claim))return no('You found the key line. Now choose a conclusion that fits it.');
          if(s.claim===1)return no('Does the ending tell you who built the cottage? Use only the evidence it gives.');
          if(s.claim!==ending.claim)return no(s.end===0?'If he had the plan already, would he need to visit to find the key?':'The photo shows where Sami was last year. How does that affect his claim?');
          return yes(ending.takeaway);
        }
      }
    ],
    reviews:[
      {question:'“Before reading her poem, Layla unfolded the paper with shaking hands.” Which idea is best supported?',options:['She forgot to write the poem.','She may be nervous about reading.','She writes every day.'],correct:1,why:'Shaking hands can suggest nerves. The writer does not tell us how often Layla writes.'},
      {question:'Which sentence gives the strongest evidence that someone used the workshop recently?',options:['Tools hung above the bench.','A window faced the street.','The paint on the bench was still wet.'],correct:2,why:'The word “still” suggests that not enough time has passed for the paint to dry.'},
      {question:'“A bell rang. Omar ran towards the gate.” Which statement is directly stated?',options:['Omar ran towards the gate.','Omar was late.','Omar wanted to catch a bus.'],correct:0,why:'The text gives his action. It leaves the reason open.'}
    ]
  });

  // These invented station readings are for practising graph interpretation only.
  const months='January February March April May June July August September October November December'.split(' ');
  const temp=[19,21,24,29,33,35,34,33,31,28,24,21];
  const rain=[16,18,14,6,3,1,0,1,2,7,9,14];
  const index=(s,key)=>Number.isInteger(s[key]) && s[key]>=0 && s[key]<12?s[key]:0;
  const dateSummary=i=>months[i]+' · '+temp[i]+' °C · '+rain[i]+' mm';
  const xMonth=i=>35+i*27;
  const yTemp=v=>140-3*v;
  const yRain=v=>140-6*v;
  function climateGraph(i){
    const grid=[0,5,10,15,20].map(v=>'<path d="M22 '+yRain(v)+'h324" stroke="#cdd6da"/><text x="16" y="'+(yRain(v)+4)+'" text-anchor="end" fill="#145687">'+v+'</text><text x="352" y="'+(yRain(v)+4)+'" fill="#943c17">'+(v*2)+'</text>').join('');
    const bars=rain.map((v,j)=>'<rect x="'+(xMonth(j)-7)+'" y="'+yRain(v)+'" width="14" height="'+(6*v)+'" fill="'+(j===i?'#165785':'#397da0')+'" rx="1.5"/>').join('');
    const dots=temp.map((v,j)=>'<circle cx="'+xMonth(j)+'" cy="'+yTemp(v)+'" r="'+(j===i?5:3.5)+'" fill="#ad4614" stroke="white" stroke-width="1.1"/>').join('');
    const labels=months.map((name,j)=>'<text x="'+xMonth(j)+'" y="156" text-anchor="middle" font-weight="'+(j===i?700:400)+'">'+name[0]+'</text>').join('');
    return '<svg viewBox="0 0 370 163" role="img" aria-label="Climate graph with rainfall bars and a temperature line. Use the month control to read exact values." fill="currentColor" font-size="12">'+
      '<rect x="'+(xMonth(i)-12)+'" y="15" width="24" height="147" rx="5" fill="#ffebad"/>'+grid+bars+
      '<polyline points="'+temp.map((t,j)=>xMonth(j)+','+yTemp(t)).join(' ')+'" fill="none" stroke="#ad4614" stroke-width="2.5" stroke-linejoin="round"/>'+dots+labels+'</svg>';
  }
  function selector(s,key){
    const i=index(s,key);
    return '<div class="fw-weather"><figure class="fw-graph"><figcaption><span>Rain bars · mm</span><span>Temperature line · °C</span></figcaption>'+climateGraph(i)+
      '<p class="fw-small">Oman · Imaginary station · Invented 30-year averages</p></figure><div class="fw-reader">'+
      '<div class="fw-date"><button type="button" data-fw-month="-1" aria-label="Previous month">−</button><select id="fw-'+key+'" aria-label="Choose month">'+
      months.map((m,j)=>'<option value="'+j+'"'+(i===j?' selected':'')+'>'+m+'</option>').join('')+
      '</select><button type="button" data-fw-month="1" aria-label="Next month">+</button></div>'+
      '<div class="fw-stats" aria-live="polite" aria-atomic="true"><span><small>Mean rain</small><b>'+rain[i]+' mm</b></span><span><small>Mean temp.</small><b>'+temp[i]+' °C</b></span></div>';
  }
  function bindMonth(root,s,key,update){
    root.querySelector('#fw-'+key).onchange=e=>update({[key]:Number(e.target.value)});
    root.querySelectorAll('[data-fw-month]').forEach(b=>b.onclick=()=>update({[key]:(index(s,key)+12+Number(b.dataset.fwMonth))%12}));
  }
  const trialRain=s=>Number.isInteger(s.mm) && s.mm>=0 && s.mm<=48?s.mm:0;
  const sampleLabel = v => v+' millimetres. Mean '+((24+v)/3)+' millimetres.';
  function rainStats(v){
    return '<p><b>Three-year sample</b> · Invented data</p><div class="fw-sample">'+[0,24,v].map((r,i)=>'<div><b>'+r+' mm</b><span><i style="height:'+r/48*100+'%"></i></span>Feb '+(i+1)+'</div>').join('')+'</div>'+
      '<p class="fw-mean">Mean = (0 + 24 + '+v+') ÷ 3 = <b>'+Number(((24+v)/3).toFixed(1))+' mm</b></p>';
  }
  register('geography2',{
    skill:'Weather and climate graphs',
    hook:'Can a dry month have a wet average?',
    summary:'Explore a climate graph, change one February and choose a month for an outdoor exhibition.',
    souvenir:'My outdoor exhibition plan',
    recap:'Climate averages describe a long-term pattern. A particular day or month can be very different.',
    takeaway(s){return dateSummary(index(s,'trip'))+'. Both climate targets fit. I would check the forecast closer to the date.';},
    teaching:{
      title:'Two scales on one graph',
      idea:'Read the height of a rain bar against the scale in millimetres. Read each dot on the temperature line against the scale in degrees Celsius.',
      picture:'<svg viewBox="0 0 300 98" role="img" aria-label="Rain reaches 10 mm on the left. The temperature line reaches 30 degrees Celsius on the right."><path d="M50 85H257M50 45H257M50 25H257" stroke="#a8baba"/><rect x="124" y="45" height="40" width="42" fill="#27698a"/><path d="M61 39 145 25 226 30" fill="none" stroke="#9b4318" stroke-width="3"/><circle cx="145" cy="25" r="5" fill="#9b4318"/><g fill="#165785" font-size="14"><text x="17" y="14">mm</text><text x="21" y="50">10</text><text x="29" y="90">0</text></g><g fill="#9b4318" font-size="14"><text x="265" y="14">°C</text><text x="265" y="30">30</text><text x="265" y="90">0</text></g></svg>',
      question:'How much rain does the bar show?',choices:['10 mm','30 mm'],answer:0,
      why:'The bar reaches 10 on the rain scale. The dot gives the temperature, 30 °C.',
      clue:'Follow the top of the bar to the scale on the left, labelled mm.'
    },
    steps:[
      {
        title:'Find the warmest month',
        instruction:'Use the month buttons or list to inspect the graph. Select the warmest month and enter its mean rainfall.',
        hint:'The highest point of the temperature line marks the warmest month. Each letter stands for one month, starting in January.',
        help:'June is the first J after May. Its mean temperature is 35 °C. Read the rain bar in millimetres for the same month.',
        action:'Check the reading',
        render(s){
          return selector(s,'hot')+'<label class="fw-rain-label">Mean rainfall in mm<input type="text" inputmode="decimal" id="fw-rain" maxlength="6" value="'+esc(s.reading)+'" /></label></div></div>';
        },
        setup(root,s,update){
          bindMonth(root,s,'hot',update);
          root.querySelector('#fw-rain').oninput=e=>update({reading:e.target.value},false);
        },
        check(s){
          if(s.hot!==5)return no(s.hot===1?'February has the highest rain bar. Look for the highest dot on the temperature line.':'Compare the temperatures in May, June and July. Which is highest?');
          if(!String(s.reading??'').trim())return no('You found the warmest month. Add the rain value in millimetres.');
          if(Number(s.reading)===35)return no('35 is the temperature in degrees Celsius. Read the rainfall in mm.');
          if(!/^0*1(?:\.0+)?$/.test(String(s.reading).trim()))return no('June has a very short rain bar. Read the mean rain value beside the temperature and enter just the number.');
          return yes('June has the highest mean temperature, 35 °C, and just 1 mm of mean rainfall.');
        }
      },
      {
        title:'Can one February have no rain?',
        instruction:'Change the last February so that the three years average 18 mm of rain. Choose what this shows about averages.',
        action:'Check the pattern',
        hint:'Three years at a mean of 18 mm need 54 mm altogether.',
        help:'The first two Februaries total 24 mm. Set the last to 54 − 24 = 30 mm. Compare the three bars with the mean.',
        render(s){
          const mm=trialRain(s);
          return '<div class="fw-balance"><div class="fw-graph" id="fw-sample-view">'+rainStats(mm)+'</div><div><label class="fw-rain-label">Third February · mm<input type="range" id="fw-mm" min="0" max="48" step="3" value="'+mm+'" aria-valuetext="'+sampleLabel(mm)+'"></label>'+
            choices(s,'average',['Every February must have 18 mm.','A dry February can be part of this average.'])+'</div></div>';
        },
        setup(root,s,update){
          root.querySelector('#fw-mm').oninput=e=>{
            const mm=Number(e.target.value);
            update({mm},false);
            e.target.setAttribute('aria-valuetext',sampleLabel(mm));
            root.querySelector('#fw-sample-view').innerHTML=rainStats(mm);
          };
        },
        check(s){
          if(s.mm!==30)return no('Your sample mean is '+Number(((24+trialRain(s))/3).toFixed(1))+' mm. Move the slider '+(trialRain(s)>30?'left':'right')+' until the three readings total 54 mm.');
          if(s.average!==1)return no('You made a mean of 18 mm. Look at the first February. How much rain fell then?');
          return yes('Zero, 24 and 30 mm average 18 mm. A single dry February can fit the pattern. The climate graph uses a longer record of 30 years.');
        }
      },
      {
        title:'Plan an outdoor exhibition',
        instruction:'Pick the only month with a mean temperature from 24 to 28 °C inclusive and mean rain below 8 mm. Choose a message for visitors.',
        action:'Check my plan',
        hint:'Use the temperature line to shortlist months. Then compare their rainfall bars.',
        help:'March, October and November fit the temperature range. Their mean rainfall is 14, 7 and 9 mm respectively. An average cannot tell you exactly what will happen on one day.',
        render(s){
          return selector(s,'trip')+choices(s,'advice',['These averages fit. Check the forecast nearer the day.','The graph guarantees a dry exhibition day.'])+'</div></div>';
        },
        setup(root,s,update){bindMonth(root,s,'trip',update);},
        check(s){
          const i=index(s,'trip');
          if(temp[i]<24||temp[i]>28)return no(months[i]+' averages '+temp[i]+' °C. Find a month between 24 and 28 °C, including both ends.');
          if(rain[i]>=8)return no('The temperature fits. '+months[i]+' averages '+rain[i]+' mm of rain. Try another month with less than 8 mm.');
          if(s.advice!==0)return no('October fits both targets. Think back to the three different Februaries. Can a climate graph guarantee the weather on one day?');
          return yes('October averages 28 °C and 7 mm. You used the climate pattern to plan ahead and left room to check the weather forecast.');
        }
      }
    ],
    reviews:[
      {question:'A town averages 12 mm of rain in March over 30 years. This March had 2 mm. What can we conclude?',options:['The long-term average must be wrong.','Next March will have 22 mm.','This March was drier than average.'],correct:2,why:'One month can differ from a long-term pattern. Its rainfall was 10 mm below the average.'},
      {question:'A climate graph uses bars for rain and a line for temperature. The tallest bar is in May and the highest dot is in August. Which month is wettest on average?',options:['May','August','Both are equally wet'],correct:0,why:'The rain bar is highest in May. The dot in August shows the highest mean temperature.'},
      {question:'Which description is about climate?',options:['It is foggy at the airport this morning.','Over 30 years, July has usually been the warmest month.','Tomorrow afternoon will be windy.'],correct:1,why:'Climate describes patterns over many years. The other descriptions concern weather on particular days.'}
    ]
  });
})();
