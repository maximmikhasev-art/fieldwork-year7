// Arabic has two entry points. The street stays left-to-right as a map of
// physical places. Only the language examples run from right to left.
(() => {
  const yes = message => ({ok:true, message});
  const no = message => ({ok:false, message});
  const ar = text => '<bdi class="ar-script" dir="rtl" lang="ar">'+esc(text)+'</bdi>';
  const pick = (s,key,labels,group,latin=false) =>
    '<div class="ar-pick" role="group" aria-label="'+esc(group)+'" dir="'+(latin||key==='side'||key==='back'?'ltr':'rtl')+'">'+labels.map((label,i) =>
      '<button type="button" id="arab-'+key+i+'" data-ar-key="'+key+'" data-ar-index="'+i+'" aria-pressed="'+(s[key]===i)+'">'+
        (latin?esc(label):ar(label))+'</button>').join('')+'</div>';
  function bind(root,s,update){
    root.querySelectorAll('[data-ar-key]').forEach(b => b.onclick=()=>{
      const key=b.dataset.arKey, i=Number(b.dataset.arIndex);
      update({[key]:i});
    });
    root.querySelectorAll('[data-ar-flip]').forEach(b => b.onclick=()=>{
      // Keep the wording when the drawing changes, so pupils can test its meaning.
      update({flip:!s.flip});
    });
    root.querySelectorAll('details[data-ar-gloss]').forEach(d=>d.ontoggle=()=>{
      if (d.isConnected && d.open!==!!s[d.dataset.arGloss]) update({[d.dataset.arGloss]:d.open},false);
    });
  }
  function words(s,key,items){
    return '<details class="ar-gloss" data-ar-gloss="'+key+'"'+(s[key]?' open':'')+'><summary>Word help</summary><div>'+
      items.map(([word,english])=>'<span>'+ar(word)+' &nbsp; '+esc(english)+'</span>').join('')+'</div></details>';
  }
  const stores=[
    ['المقهى','Café','#a2462b','#fde4bd','<path d="M35 37h23v6a10 10 0 0 1-10 10h-3a10 10 0 0 1-10-10zM58 38h3a5 5 0 1 1-3 9M34 55h28" fill="#fff0c8" stroke="#73341d" stroke-width="1.6"/><path d="M41 34c-6-6 5-4 0-10m9 10c-6-7 5-5 0-10" fill="none" stroke="#8c3d20" stroke-width="1.8"/>'],
    ['المخبز','Bakery','#a97022','#f9e9c8','<g transform="rotate(-27 48 40)" stroke="#864516" stroke-width="1.7"><rect x="30" y="32" width="36" height="17" rx="8.5" fill="#ffc463"/><path d="M40 33l3 7m5-7 3 7m5-7 3 7" fill="none"/></g>'],
    ['المكتبة','Bookshop','#226b61','#d0efe1','<g fill="#fff6dc" stroke="#175049" stroke-width="1.7"><path d="M48 34q-7-6-17-5v21q10-1 17 4 7-5 17-4V29q-10-1-17 5Z"/><path d="M48 34v20M35 36l8 2m-8 4 8 2m18-8-8 2m8 4-8 2"/></g>']
  ];
  function shop(i){
    if (i<0) return '<div class="ar-empty">Empty plot</div>';
    const [name,translation,roof,wall,icon]=stores[i];
    const stripes = Array.from({length:7},(_,j)=>'<path fill="'+(j%2?'#fff6e2':roof)+'" d="M'+(13+j*10)+' 8h10l'+(j-2)+' 12v4q-5.5 6-11 0v-4z"/>').join('');
    return '<div class="ar-store"><svg aria-hidden="true" viewBox="0 0 96 63"><rect x="12" y="2" width="72" height="58" rx="5" fill="'+wall+'"/><rect x="21" y="18" width="54" height="42" rx="4" fill="#fff7e8"/>'+stripes+icon+
      '<path d="M9 60h78" stroke="'+roof+'" stroke-width="3" stroke-linecap="round"/></svg>'+ar(name)+'<small>'+translation+'</small></div>';
  }
  const street = order => '<div class="ar-street" dir="ltr" aria-live="polite" aria-atomic="true">'+order.map(shop).join('')+'</div>';
  const directions=['يَسار','يَمين'];
  const draft = (s,key,bank)=>bank[s[key]]||'ـــــ';
  function phrase(s){
    return [draft(s,'place',['المكتبة','المقهى']),'على',draft(s,'side',directions),draft(s,'reference',['المكتبة','المقهى'])].join(' ')+'.';
  }
  const tile = (s,key,opts,prompt) => '<div class="ar-line"><span>'+esc(prompt)+'</span>'+pick(s,key,opts,prompt)+'</div>';
  register('arabic',{
    skill:'Arabic directions at the souq', hook:'Where is the bookshop?', summary:'Read an Arabic clue, move the shops and write a sign for a visitor.',
    souvenir:'My Arabic street sign', recap:'The first place is the one you describe. Swapping the two places in the sentence reverses left and right.',
    takeaway(s){return phrase(s)+' The café is on the '+(s.flip?'right':'left')+' of the bookshop.';},
    steps:[
      {
        title:'Place the bookshop', instruction:'Read the Arabic clue from right to left. Put the bookshop on the correct side of the bakery as you face the shops.',
        hint:'Start at the right of the sentence. المكتبة is the bookshop. The last word المخبز is the bakery.',
        help:'The words على يمين mean “to the right of”. Put the bookshop in the plot on your right.',
        action:'Check my street',
        render(s){
          return '<div class="ar-lesson"><p class="ar-sentence">'+ar('المكتبة على يَمين المخبز.')+'</p>'+
            street(s.plot===0?[2,1,0]:s.plot===1?[0,1,2]:[-1,1,-1])+
            pick(s,'plot',['Put it on the left','Put it on the right'],'Bookshop position',true)+
            words(s,'gloss1',[['المكتبة','bookshop'],['المخبز','bakery'],['على يَمين','to the right of'],['على يَسار','to the left of']])+'</div>';
        },
        setup:bind,
        check(s){
          if (s.plot===0) return no('The bookshop is on your left. The clue uses يمين. Keep facing the shops and try the other side.');
          if (s.plot!==1) return no('Choose a plot for the bookshop. Open Word help to see the meaning of each phrase.');
          return yes('The bookshop is to the right of the bakery. You read the Arabic from right to left, but يمين still means right.');
        }
      },
      {
        title:'Where is the bakery?', instruction:'Fill the gap to describe the bakery relative to the bookshop. Then choose why the direction changes.',
        hint:'The shops have stayed still. Find the bookshop on the right, then look back towards the bakery.',
        help:'The bakery is on the left of the bookshop. Choose يسار. You changed which shop you described first.',
        render(s){
          return '<div class="ar-lesson ar-pair"><div>'+street([0,1,2])+
            '<p class="ar-sentence" aria-live="polite">'+ar('المخبز على '+draft(s,'back',directions)+' المكتبة.')+'</p>'+
            pick(s,'back',directions,'Missing direction')+'</div><div><b>Why does the direction change?</b>'+
            choices(s,'reason',['The two shops moved.','I switched the two names.','Arabic is read from the right.'])+
            words(s,'gloss2',[['يَسار','left'],['يَمين','right']])+'</div></div>';
        },
        setup:bind,
        check(s){
          if (s.back===1) return no('This sentence starts with the bakery. Is it on your right or left when you look across from the bookshop?');
          if (s.back!==0) return no('Choose the Arabic direction to fill the gap first.');
          if (s.reason===0) return no('The shops stayed in the same order. Look at the first word of the new sentence.');
          if (s.reason===2) return no('Both sentences read from the right. What changed about the order of the shops in the sentence?');
          if (s.reason!==1) return no('The sentence fits the map. Now choose why the direction changed.');
          return yes('You described the bookshop first, then the bakery. When you swap the two places, يمين becomes يسار.');
        }
      },
      {
        title:'Write a sign for a visitor', instruction:'On this new street, describe the café relative to the bookshop. Choose one word in each row. You can flip the street to try a different sign.',
        hint:'The visitor needs the café. Say its name first. Use the bookshop as the reference at the end.',
        help:'Choose المقهى first and المكتبة last. Use يسار with the café on the left, or يمين with the café on the right.',
        action:'Check my sign',
        render(s){
          return '<div class="ar-lesson ar-pair"><div>'+street(s.flip?[1,2,0]:[0,2,1])+
            '<button type="button" data-ar-flip class="ar-flip" id="ar-flip">Flip street</button>'+
            '<p class="ar-sentence" aria-live="polite">'+ar(phrase(s))+'</p></div><div>'+
            tile(s,'place',['المكتبة','المقهى'],'1. Place to find')+
            tile(s,'side',directions,'2. Direction')+tile(s,'reference',['المكتبة','المقهى'],'3. Reference')+
            words(s,'gloss3',[['المقهى','café'],['المكتبة','bookshop'],['يَمين','right'],['يَسار','left']])+'</div></div>';
        },
        setup:bind,
        check(s){
          if (s.place!==1) return no('Start with the place the visitor wants to find. Look for the cup of coffee and its Arabic label.');
          if (s.side!==(s.flip?1:0)) return no('Find the café in the drawing. It is on your '+(s.flip?'right':'left')+'. Choose the word for that side.');
          if (s.reference!==0) return no('Finish with the place you compare it with. Find the Arabic label under the open book.');
          return yes('Your sign says the café is on the '+(s.flip?'right':'left')+' of the bookshop. You can use the same pattern for any two places.');
        }
      }
    ],
    teaching:{
      title:'Read from the right',idea:'In this sentence, the first word names the place you want to find. The last word names the place you compare it with.',
      picture:'<div class="ar-model"><div class="ar-demo-row"><span>Park</span><span>School</span></div><p>'+ar('الحديقة على يَسار المدرسة.')+'</p><p>The park is to the left of the school.</p></div>',
      question:'Which word tells you the direction?',choices:['الحديقة','يَسار'],answer:1,
      why:'يسار means left. يمين means right. Look at the picture from where you are sitting.',
      clue:'الحديقة means the park. Look just after the small word على.'
    },
    reviews:[
      {question:'The park is الحديقة and the café is المقهى. Read الحديقة على يمين المقهى. Where is the park?',options:['Left of the café','Right of the café','Inside the café'],correct:1,why:'على يمين means “to the right of”. The first place is the park.'},
      {question:'A shop is to the left of the post office. Which Arabic word means left?',options:['يَمين','أمام','يَسار'],correct:2,why:'يسار means left. يمين means right.'},
      {question:'Read المدرسة على يسار المتحف. If the school is left of the museum, how can you describe the museum?',options:['المتحف على يمين المدرسة.','المتحف على يسار المدرسة.','المدرسة على يمين المتحف.'],correct:0,why:'Start with المتحف, the museum. Swap the direction from left to right when you swap the places.'}
    ]
  });

  // Short original reading passage, then an editing task in Modern Standard Arabic.
  const segments=['عاد الصيّادون إلى الميناء','قبل الغروب.','كانت شِباكُهم مُمَزَّقةً،'];
  const boatArt=colour=>'<svg aria-hidden="true" viewBox="0 0 96 80"><path fill="#fff9e7" stroke="#725434" stroke-width="1.4" d="M46 8 15 49h31zM52 13v36h28Z"/><path stroke="#6f5036" stroke-width="3" d="M49 4v53"/><path d="M50 4h20l-7 5 7 5H50Z" fill="'+colour+'"/><path fill="'+colour+'" d="M5 53h85L76 68H21Z"/><path d="M5 71q7-5 14 0t14 0 14 0 14 0 14 0 14 0" fill="none" stroke="#317a89" stroke-width="3"/></svg>';
  const grammarPairs=[
    {dem:['هذا','هذه'],ends:['سريعٌ','سريعةٌ'],noun:'قواربُ',title:'These are fast boats.',correct:[1,1]},
    {dem:['هؤلاء','هذه'],ends:['جديدةٌ','جديدون'],noun:'شِباكٌ',title:'These are new nets.',correct:[1,0]},
    {dem:['هؤلاء','هذه'],ends:['ماهِرةٌ','ماهِرون'],noun:'صيّادون',title:'These are skilled fishermen.',correct:[0,1]}
  ];
  function line(s,i){
    const {dem,noun,ends}=grammarPairs[i];
    return draft(s,'dem'+i,dem)+' '+noun+' '+draft(s,'end'+i,ends)+'.';
  }
  function caption(s,i){
    const {title,dem,ends}=grammarPairs[i];
    return '<div class="ar-caption"><strong>'+esc(title)+'</strong><p class="ar-sentence" aria-live="polite">'+ ar(line(s,i))+'</p>'+
      tile(s,'dem'+i,dem,'1. This or these')+tile(s,'end'+i,ends,'2. Description')+'</div>';
  }
  function checkCaption(s,i){
    const {correct,title}=grammarPairs[i];
    if (s['dem'+i]===undefined) return no('Choose the opening word for the caption “'+title+'”');
    if (s['dem'+i]!==correct[0]) return no(i===2?'The fishermen are people. Choose the plural word for “these” used with people.':'The noun refers to several objects. Try the feminine singular pointing word هذه.');
    if (s['end'+i]===undefined) return no('Complete the description in “'+title+'”');
    if (s['end'+i]!==correct[1]) return no(i===2?'Use the masculine plural description for the group of fishermen. Look for the ending ون.':'The first word fits. Choose a feminine singular description to match it. Look for the ending ة.');
    return null;
  }
  register('arabic2',{
    skill:'Reading and plural agreement',hook:'Why did the fishermen bring thread?',summary:'Find a clue in an Arabic harbour story and edit the captions for its pictures.',
    souvenir:'My harbour captions',
    recap:'In these Standard Arabic examples, plural objects take feminine singular agreement. Plural words for people follow a different pattern.',
    takeaway(s){return line(s,1)+' '+line(s,2);},
    steps:[
      {
        title:'Find the clue in the harbour story',
        instruction:'Read the passage and select the phrase that best explains why the fishermen fetched needles and thread. Then choose their likely plan.',
        hint:'Look for a description of the fishing nets. The time of day alone cannot explain the tools.',
        help:'مُمَزَّقة means torn. Select the phrase about the torn nets. The fishermen can use the thread to mend them.',
        action:'Check my evidence',
        render(s){
          return '<div class="ar-lesson ar-pair"><div><p class="ar-reading" dir="rtl" lang="ar">'+
            segments.map((part,i)=>'<button type="button" id="ar-quote'+i+'" data-ar-key="quote" data-ar-index="'+i+'" aria-pressed="'+(s.quote===i)+'">'+ar(part)+'</button>').join(' ')+
            ' فأحضروا إبرًا وخيوطًا.</p>'+words(s,'storyGloss',[['الصيّادون','the fishermen'],['الميناء','the harbour'],['شِباكهم','their nets'],['مُمَزَّقة','torn'],['إبرًا وخيوطًا','needles and thread']])+
            '</div><div><strong>What are they likely to do next?</strong>'+choices(s,'plan',['Watch the sunset.','Return to the harbour.','Mend their nets.'])+'</div></div>';
        },
        setup:bind,
        check(s){
          if (s.quote===0) return no('You found where they returned. Which phrase tells you what needed repairing?');
          if (s.quote===1) return no('Before sunset tells us when. Which detail could explain why they needed thread?');
          if (s.quote!==2) return no('Choose the words in the passage that give the strongest clue about the thread.');
          if (s.plan!==2) return no('You found the torn nets. What could the fishermen do with needles and thread?');
          return yes('The text tells us that their nets were torn. It is reasonable to infer that they plan to mend them.');
        }
      },
      {
        title:'From one boat to three',
        instruction:'Compare one boat with three. Complete the Arabic caption for the group. Plural objects usually take feminine singular forms in Standard Arabic.',
        hint:'The word قوارب means boats. In this example use the same pointing word you would use for one feminine noun.',
        help:'Use هذه for these boats. Choose سريعةٌ with the feminine ending ة. The whole sentence is هذه قواربُ سريعةٌ.',
        action:'Check the caption',
        render(s){
          return '<div class="ar-lesson ar-pair"><div class="ar-marina"><div class="ar-boats" role="img" aria-label="One boat">'+boatArt('#a0492a')+'</div><p>'+ar('هذا قاربٌ سريعٌ.')+'</p><div>This is a fast boat.</div>'+
            '<div class="ar-boats" role="img" aria-label="Three boats">'+['#a0492a','#10736c','#1d5677'].map(boatArt).join('')+'</div></div>'+caption(s,0)+'</div>';
        },
        setup:bind,
        check(s){
          return checkCaption(s,0)||yes('The noun قوارب is plural, but هذه and سريعةٌ are feminine singular. The boats are objects.');
        }
      },
      {
        title:'Edit two harbour captions',
        instruction:'Complete both captions. Compare how you describe several objects with how you describe a group of people.',
        hint:'شِباك means nets. صيّادون means fishermen. Decide which noun needs the same pattern as the boats.',
        help:'Nets are objects, so use هذه and جديدةٌ. For the fishermen use هؤلاء and the masculine plural ماهرون.',
        action:'Check both captions',
        render(s){
          return '<div class="ar-lesson"><div class="ar-pair">'+caption(s,1)+caption(s,2)+'</div>'+
            words(s,'endGloss',[['شِباك','nets'],['صيّادون','fishermen'],['جديدة','new'],['ماهرون','skilled']])+'</div>';
        },
        setup:bind,
        check(s){
          return checkCaption(s,1)||checkCaption(s,2)||yes('The nets take هذه and a feminine singular description. For the fishermen you used هؤلاء and a masculine plural description.');
        }
      }
    ],
    teaching:{
      title:'What changes in the plural?',
      idea:'A group of objects usually takes feminine singular agreement in Standard Arabic. A group of people takes plural agreement.',
      picture:'<div class="ar-model"><p>'+ar('هذه كُتُبٌ مُفيدةٌ.')+'</p><p>These are useful books.</p><p>'+ar('هؤلاء طُلّابٌ مُجتَهِدون.')+'</p><p>These are hard-working students.</p></div>',
      question:'Which opening word fits a group of pencils?',choices:['هذه','هؤلاء'],answer:0,
      why:'Pencils are objects, like books, so use هذه.',clue:'هؤلاء is used for people here. Which opening word did the books take?'
    },
    reviews:[
      {question:'Which sentence correctly describes several large houses in Standard Arabic?',options:['هذه بيوتٌ كبيرةٌ.','هؤلاء بيوتٌ كبيرةٌ.','هذا بيوتٌ كبيرٌ.'],correct:0,why:'بيوت means houses. The plural names objects, so these words take feminine singular forms.'},
      {question:'Read أغلقت مريم النافذة لأنّ المطر دخل الغرفة. Why did Maryam close the window?',options:['It was dark outside.','She wanted to leave.','Rain came into the room.'],correct:2,why:'The word لأنّ introduces the reason. المطر دخل الغرفة means that rain entered the room.'},
      {question:'A photographer labels a picture of several male teachers. Which caption means “These are teachers”?',options:['هذا معلّمٌ.','هؤلاء معلّمون.','هذه معلّمون.'],correct:1,why:'معلّمون refers to a group of people, so the plural pointing word هؤلاء is appropriate.'}
    ]
  });
})();
