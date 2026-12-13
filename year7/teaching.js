// A hands-on example is always optional and never contributes to a test score.
const teaching = {
  science:{
    title:'Follow the shadow',
    idea:'Light travels in straight lines. A ball blocks some of the light from a torch. Its shadow falls on the far side of the ball, away from the torch.',
    picture:'<svg viewBox="0 0 320 94" role="img" aria-label="Torch on the left, ball in the middle and wall on the right."><path d="M59 28 280 4V88L59 57Z" fill="#ffe4a1"/><rect x="19" y="32" width="44" height="21" rx="4" fill="#084d59"/><path d="M51 32 66 24V61L51 53Z" fill="#0c6560"/><path d="M65 34H114m-6-6 6 6-6 6M65 51H114m-6-6 6 6-6 6" stroke="#875327" stroke-width="2.5" fill="none"/><circle cx="151" cy="43" r="19" fill="#60799c"/><path d="M277 8V79" stroke="#193e4c" stroke-width="6"/><g text-anchor="middle" font-size="14" font-weight="700" fill="currentColor"><text x="42" y="83">Torch</text><text x="151" y="83">Ball</text><text x="250" y="83">Wall</text></g></svg>',
    question:'Where could you see the ball’s shadow?', choices:['On the torch','On the wall'], answer:1,
    why:'The ball is between the torch and the wall. Think of the Sun as the light source in the eclipse model.',
    clue:'Follow the arrows away from the torch. Which surface is beyond the ball?'
  },
  maths:{
    title:'The edge and the space inside',
    idea:'Perimeter measures the distance around the edge. Area counts how many unit squares cover the inside.',
    picture:'<svg viewBox="0 0 320 118" role="img" aria-label="A 3 metre by 2 metre rectangle with six one-square-metre tiles"><path d="M98 25H224V109H98Z" stroke="#005e50" stroke-width="4" fill="#cfeee0"/><path d="M140 26V108M182 26V108M100 67H223" fill="none" stroke="#49836d" stroke-width="1.6"/><g fill="currentColor" text-anchor="middle" font-size="15" font-weight="700"><text x="161" y="16">3 m</text><text x="73" y="72">2 m</text><text x="119" y="52">1</text><text x="161" y="52">2</text><text x="203" y="52">3</text><text x="119" y="94">4</text><text x="161" y="94">5</text><text x="203" y="94">6</text></g></svg>',
    question:'How much fence goes round this rectangle?', choices:['10 m','6 m'], answer:0,
    why:'Around the edge, 3 + 2 + 3 + 2 = 10 m. Inside, two rows of three tiles give 6 m².',
    clue:'Six is the number of tiles inside. Trace all four outside edges and add their lengths.'
  },
  english:{
    title:'What can one verb suggest?',
    idea:'A verb can tell us how an action happens. That can change what we expect to happen next.',
    picture:'<p>The gate <b>swung</b> open.</p><p>The gate <b>creaked</b> open.</p>',
    question:'Which verb makes the sound of the gate clearer?', choices:['Swung','Creaked'], answer:1,
    why:'“Creaked” suggests a long, rough noise. It could make a quiet place feel unsettling. Another reader might picture an old, familiar gate.',
    clue:'“Swung” describes movement. Can you hear a sound in the other word?'
  },
  computing:{
    title:'Trace one command at a time',
    idea:'Each arrow moves the turtle one square. A repeat runs the whole group again from its new position.',
    picture:'<p>Start at A3. Move right, then up.</p><p><b>A3 → B3 ↑ B2</b></p><p>Now repeat both moves from B2.</p>',
    question:'Where will the turtle finish?', choices:['B2','C1'], answer:1,
    why:'From B2, right takes you to C2 and up takes you to C1. The two-command group ran twice.',
    clue:'B2 is the end of the first group. Now move one column right and one row up.'
  },
  geography:{
    title:'Compare the same climb',
    idea:'Steepness tells you how much height you gain over a horizontal distance. With the same height gain, a shorter map distance gives a steeper climb.',
    picture:'<svg viewBox="0 0 320 98" role="img" aria-label="Red path A climbs 20 metres over 50 horizontal metres. Blue path B climbs 20 metres over 100 horizontal metres."><path d="M22 30H295M22 69H295" stroke="#697d82" stroke-dasharray="4 4"/><path d="M28 69 126 30" stroke="#9e3b12" stroke-width="4"/><path d="M28 69 224 30" stroke="#0e5971" stroke-width="4"/><g fill="currentColor" font-size="14" font-weight="700"><text x="113" y="19">A</text><text x="215" y="19">B</text><text x="252" y="54">20 m</text><text x="104" y="89">50 m</text><text x="200" y="89">100 m</text></g></svg>',
    question:'Which path climbs more steeply?', choices:['Path A','Path B'], answer:0,
    why:'A gains 20 m in just 50 m across the map. B takes twice as far for the same rise. Look for closer contours at equal height intervals.',
    clue:'Both end at the same height. Which path reaches it in fewer horizontal metres?'
  },
  rhythm:{
    title:'Same time, smaller pieces',
    idea:'Each row lasts one bar. Both start with the same length of music. The blank boxes are rests.',
    picture:'<div role="img" aria-label="A row with one out of two boxes filled. A second row with two out of four boxes filled."><div class="fraction-strip"><i></i><i></i></div><div class="fraction-strip"><i></i><i></i><i></i><i></i></div></div>',
    question:'How many quarters last as long as one half?',choices:['Two quarters','Four quarters'],answer:0,
    why:'Two quarters fill the same time as one half. You can split the same time again into four eighths.',
    clue:'Four quarters fill a whole bar. Count only the coloured boxes in the bottom row.'
  }
};
function teach(id) {
  const model=teaching[id];
  const w=progress(id);
  w.usedModel=true;
  save();
  showDialog(model.title,'<p>'+esc(model.idea)+'</p><div class="teaching-figure">'+model.picture+'</div><p><b>'+esc(model.question)+'</b></p>'+
    choices({},'model',model.choices)+'<div id="example-note" role="status"></div>'+
    '<button class="btn primary" id="return-activity">Back to my activity</button>',()=>{
      if(mode==='lesson')mount();
    });
  const items=modal.querySelectorAll('[data-choice]');
  items.forEach(item=>item.onclick=()=>{
    const correct=Number(item.dataset.choice)===model.answer;
    items.forEach(other=>other.setAttribute('aria-pressed',other===item));
    const note=byId('example-note');
    note.innerHTML='<p class="feedback '+(correct?'good':'')+'">'+esc(correct?model.why:model.clue)+'</p>';
    note.scrollIntoView({block:'nearest'});
  });
  byId('return-activity').onclick=()=>modal.close();
}
