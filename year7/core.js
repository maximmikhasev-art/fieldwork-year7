const subjects = {
  science: {name:'Science', skill:'Solar and lunar eclipses', hook:'Can the Moon hide the Sun?', summary:'Move the Moon, follow its shadow and make an eclipse of your own.'},
  maths: {name:'Maths', skill:'Area and perimeter', hook:'How much room can one fence make?', summary:'Reshape a grass nursery for Arabian oryx. How much space can you create?'},
  english: {name:'English', skill:'Words and atmosphere', hook:'Can one word change the mood?', summary:'Turn a quiet evening in Mutrah into a scene from a mystery.'},
  computing: {name:'Computing', skill:'Sequences and loops', hook:'Can you guide a turtle through the reef?', summary:'Write the route, spot a bug and turn three commands into six moves.'},
  geography: {name:'Geography', skill:'Contour lines and slopes', hook:'Which path is steeper?', summary:'Compare two trails through the Hajar mountains and reshape the slope.'},
  rhythm: {name:'Music & maths', skill:'Fractions in a beat', hook:'Can you hear a fraction?', summary:'Use a drum pattern to discover why two quarters can sound like four eighths.'}
};

const lessons = {};
function register(id, lesson) { lessons[id] = lesson; }
const escapes = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, mark => escapes[mark]);
}
function choices(s, key, options) {
  return '<div class="choices" role="group" aria-label="Choose one answer">'+options.map((value,index) =>
    '<button type="button" class="choice" data-key="'+esc(key)+'" data-choice="'+index+'" aria-pressed="'+(s[key]===index)+'"><span aria-hidden="true" class="marker">'+String.fromCharCode(65+index)+'</span><span>'+esc(value)+'</span></button>'
  ).join('')+'</div>';
}
const paths = {
  today:'M3 10 12 3l9 7v10H15v-6H9v6H3Z',
  revise:'M8 4H5v17h14V4h-3M9 3h6v4H9ZM8 12l2 2 5-4M9 18h6',
  journal:'M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2Zm0 0v15',
  adjust:'M3 6h5m4 0h9M3 18h9m4 0h5M8 3v6h4V3ZM12 15v6h4v-6Z',
  next:'M4 12h16m-7-7 7 7-7 7',
  back:'M20 12H4m7 7-7-7 7-7',
  tick:'m4 12 5 5L20 6',
  idea:'M9 18h6m-5 3h4M8 15c0-2-3-3-3-7a7 7 0 1 1 14 0c0 4-3 5-3 7Z',
  pause:'M8 5v14M16 5v14',
  shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3M14 9q2-3 4-3h3m-3-3 3 3-3 3',
  close:'M6 6l12 12M6 18 18 6',
  save:'M4 3h13l4 4v14H3V3ZM8 3v6h8V3M8 21v-7h8v7',
  sun:'M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1 1m14 14 1 1M4 20l1-1M19 5l1-1M6 12a6 6 0 1 0 12 0 6 6 0 1 0-12 0Z',
  calendar:'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2'
};
function icon(name) {
  return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.85" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
}
function soundEnabled(){return !!state.options.sound;}
function motionEnabled(){return state.options.motion && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
