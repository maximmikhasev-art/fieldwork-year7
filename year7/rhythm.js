(() => {
  // A bar has four beats. A slot occupies a quarter or an eighth of the bar.
  const noteNames = ['Rest', 'Low', 'High'];
  const fields = ['quarters', 'eighths', 'song'];

  function sequence(state, stage) {
    const saved = state[fields[stage]];
    return Array.from({length: stage === 0 ? 4 : 8}, (_, i) => {
      const note = saved?.[i];
      return note === 1 || note === 2 ? note : 0;
    });
  }

  function referenceBar(state) {
    const original = sequence(state, 0);
    // An isolated preview of the second task still needs a playable reference.
    return original.filter(Boolean).length === 2 ? original : [1, 0, 2, 0];
  }

  function editor(state, stage) {
    const notes = sequence(state, stage);
    const source = referenceBar(state);
    const pitch = state.pitch === 2 ? 2 : 1;
    const total = notes.filter(Boolean).length;
    const sound = soundEnabled();

    function pad(i) {
      const note = notes[i];
      const name = noteNames[note];
      const sourceLabel = stage === 1 ? ', original beat ' + (Math.floor(i / 2) + 1) + ' was ' + noteNames[source[Math.floor(i / 2)]] : '';
      return `<button type="button" class="ry-slot ry-s${note}" id="ry-slot-${i}" data-slot="${i}"
        aria-label="Slot ${i+1} of ${notes.length}, ${name}${sourceLabel}" aria-pressed="${note !== 0}">
        <span class="ry-number">${i+1}</span>
        <span class="ry-symbol" aria-hidden="true"></span>
        <span>${name}</span>
      </button>`;
    }

    function beat(i) {
      if (stage === 0) return pad(i);
      const old = stage === 1 ? `<div class="ry-reference" aria-hidden="true">Beat ${i+1} · ${noteNames[source[i]]}</div>` : '';
      return `<div class="ry-pair">${old}${pad(2*i)}${pad(2*i+1)}</div>`;
    }

    return `<div class="ry-editor">
      <div class="ry-header">
        <div class="ry-tools" role="group" aria-label="Note to add">
          ${[1,2].map(value => `<button class="ry-tool" type="button" id="ry-pitch-${value}" data-pitch="${value}" aria-pressed="${pitch === value}">${noteNames[value]} note</button>`).join('')}
        </div>
        <span class="ry-fraction" role="status">Notes fill <strong>${total}/${notes.length}</strong> of the bar</span>
      </div>
      <p class="ry-instruction">Choose a pitch, then tap a slot. Tap the same note again to leave a rest.</p>
      <div class="ry-strip ${stage ? 'ry-split' : ''}" role="group" aria-label="One bar of ${notes.length} equal slots">
        ${[0,1,2,3].map(beat).join('')}
      </div>
      <div class="ry-transport">
        <button type="button" class="btn soft ry-step">Step through</button>
        ${sound ? '<button type="button" class="btn soft ry-play">Play</button>' : ''}
        <span class="ry-status" role="status">${sound ? 'Play one bar or inspect one slot at a time.' : 'Enable sound in Settings to listen.'}</span>
      </div>
    </div>`;
  }

  function bind(root, state, update, stage) {
    const notes = sequence(state, stage);
    const pads = [...root.querySelectorAll('.ry-slot')];
    const status = root.querySelector('.ry-status');
    const play = root.querySelector('.ry-play');
    let current = -1;
    let audio = null;

    function stop() {
      if (audio) {
        audio.close().catch(() => {});
        audio = null;
      }
      if (play) play.textContent = 'Play';
    }
    root.querySelectorAll('[data-pitch]').forEach(button => {
      button.onclick = () => update({pitch:Number(button.dataset.pitch)});
    });
    pads.forEach((button, index) => {
      button.onclick = () => {
        const pitch = state.pitch === 2 ? 2 : 1;
        notes[index] = notes[index] === pitch ? 0 : pitch;
        update({[fields[stage]]: notes.slice()});
      };
    });

    // Manual inspection is always available, including on silent devices.
    root.querySelector('.ry-step').onclick = () => {
      stop();
      if (current >= 0) pads[current].removeAttribute('aria-current');
      current = (current+1) % notes.length;
      pads[current].setAttribute('aria-current', 'step');
      const note = notes[current];
      status.textContent = 'Slot ' + (current+1) + ' of ' + notes.length + ' · ' + noteNames[note] + (note ? ' note' : '');
    };

    if (play) play.onclick = async () => {
      if (audio) {
        stop();
        status.textContent = 'Playback stopped.';
        return;
      }
      if (!soundEnabled()) {
        status.textContent = 'Enable sound in Settings to listen.';
        return;
      }
      if (!notes.some(Boolean)) {
        status.textContent = 'All slots are rests. Add a note to hear it.';
        return;
      }
      if (current >= 0) pads[current].removeAttribute('aria-current');
      current = -1;
      let context;
      try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        context = new Audio();
        audio = context;
        play.textContent = 'Stop';
        await context.resume();
        if (audio !== context) return;
        if (!soundEnabled()) {
          stop();
          return;
        }
        status.textContent = 'Playing your bar…';
        const start = context.currentTime + 0.03;
        const slotLength = 2.4 / notes.length;
        // A silent last slot also has an end marker, so all bars last equally long.
        notes.forEach((pitch, index) => {
          if (!pitch && index < notes.length - 1) return;
          const when = start + index * slotLength;
          const tone = context.createOscillator();
          const volume = context.createGain();
          tone.frequency.value = pitch === 1 ? 220 : 330;
          volume.gain.setValueAtTime(0, when);
          volume.gain.linearRampToValueAtTime(pitch ? 0.065 : 0, when + 0.018);
          volume.gain.linearRampToValueAtTime(0, when + slotLength - 0.01);
          tone.connect(volume).connect(context.destination);
          if (index === notes.length - 1) {
            tone.onended = () => {
              if (audio !== context) return;
              stop();
              status.textContent = 'One bar played.';
            };
          }
          tone.start(when);
          tone.stop(when + slotLength);
        });
      } catch {
        if (audio !== context && context) return;
        stop();
        status.textContent = 'Sound is unavailable. Use Step through to follow the rhythm.';
      }
    };
    return stop;
  }

  const activities = [
    {
      title:'Make half a bar of music',
      instruction:'This bar of music has four equal beats. Fill half with notes and leave the rest silent.',
      hint:'Pair each sounding beat with one silent beat. Every slot takes the same amount of time.',
      help:'One note fills 1/4 of this bar. Two fill 2/4, which is one half. You choose where they go.',
      action:'Check my beat',
      check(s) {
        const count = sequence(s, 0).filter(Boolean).length;
        if (count === 2) return {ok:true, message:'Two notes and two rests. The notes fill 2/4 = 1/2 of the bar, wherever you put them.'};
        return {ok:false, message:count < 2 ? 'There are more rests than notes. Add a note and compare the counts.' : 'The notes take up more than half. Turn a note into a rest.'};
      }
    },
    {
      title:'Can shorter notes fill the same time?',
      instruction:'Your original beats are shown above the slots. Split each note into two shorter notes of the same pitch and keep the rests silent.',
      hint:'Read each old beat above its two new slots. Where it says Low, fill both slots with Low.',
      help:'A high note lasting 1/4 becomes two high notes lasting 1/8 each. A rest lasting 1/4 becomes two rests.',
      action:'Compare the bars',
      check(s) {
        const old = referenceBar(s);
        const notes = sequence(s, 1);
        const wrong = notes.findIndex((note, i) => note !== old[Math.floor(i / 2)]);
        if (wrong === -1) return {ok:true, message:'Twice as many notes, each half as long. The notes still fill half the bar because 2/4 = 4/8 = 1/2.'};
        const beat = Math.floor(wrong/2);
        const target = old[beat];
        const where = 'Look at beat ' + (beat+1) + '. ';
        const fix = target ? 'Both slots below it need ' + noteNames[target].toLowerCase() + ' notes.' : 'That was a silent beat. Leave both slots as rests.';
        return {ok:false, message:where+fix};
      }
    },
    {
      title:'Compose your own rhythm',
      instruction:'Use both high and low notes. Make the notes fill three quarters of this eight-slot bar. You choose the pattern.',
      hint:'Each quarter has two slots. How many slots make three quarters?',
      help:'Three pairs of slots give six notes. Leave the other two slots as rests. The rests can go anywhere.',
      action:'Check my composition',
      check(s) {
        const notes = sequence(s, 2);
        const count = notes.filter(Boolean).length;
        if (count !== 6) return {ok:false, message:'Your notes fill ' + count + '/8 of the bar. ' + (count < 6 ? 'Add more notes' : 'Leave more rests') + ' to reach 3/4.'};
        if (!notes.includes(1) || !notes.includes(2)) {
          const missing = notes.includes(1) ? 'High' : 'Low';
          return {ok:false, message:'You have 6/8 = 3/4. Choose ' + missing + ' note and tap a filled slot to change its pitch.'};
        }
        return {ok:true, message:'Six sounding slots and two rests. You changed the pitches and kept exactly 6/8 = 3/4 of the bar sounding.'};
      }
    }
  ];

  register('rhythm', {
    steps:activities.map((activity, stage) => ({
      ...activity,
      render:s => editor(s, stage),
      setup:(root, s, update) => bind(root, s, update, stage)
    })),
    reviews:[
      {
        question:'A mosaic has 12 equal tiles. One third are blue. How many blue tiles are there?',
        options:['3 tiles','4 tiles','6 tiles'],correct:1,
        why:'Split 12 into three equal groups. Each group has four tiles, so 1/3 = 4/12.'
      },
      {
        question:'A path has ten equal sections. You walk six. Which fraction of the path have you walked?',
        options:['3/5','6/4','3/10'],correct:0,
        why:'Pair the ten sections to make five groups. You walked three of those groups, so 6/10 = 3/5.'
      },
      {
        question:'A strip of paper has five equal panels. Two are shaded. You cut each panel into three equal parts. What fraction is now shaded?',
        options:['2/15','6/5','6/15'],correct:2,
        why:'All five panels are split into three, including the two shaded ones. The same area is shaded, so 2/5 = 6/15.'
      }
    ],
    souvenir:'Composed a rhythm with two pitches',
    recap:'Doubling the number of equal slots halves the length of each one. Two quarters and four eighths fill the same time.',
    takeaway(s) {
      return 'My bar · ' + sequence(s, 2).map(note => noteNames[note]).join(' · ') + ' (6/8 = 3/4 sounding)';
    }
  });
})();
