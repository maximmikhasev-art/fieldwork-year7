(() => {
  const actions = [
    { key: 'boat', label: 'The boat', verbs: ['swayed', 'lurched'] },
    { key: 'rope', label: 'The rope', verbs: ['scraped', 'brushed'] }
  ];

  // The last sentence deliberately changes the atmosphere the pupil created.
  const bells = {
    calm: {
      word: 'shrieked', shift: 'tense',
      effects: ['A smooth, musical sound suggests comfort.', 'The water tells us where we are.', 'A sharp cry suggests alarm.'],
      reason: 2,
      success: '“Shrieked” gives the bell a frightened voice. The sudden sound breaks the calm.'
    },
    tense: {
      word: 'sang', shift: 'calm',
      effects: ['A musical sound suggests comfort.', 'The water tells us where we are.', 'A sudden cry suggests danger.'],
      reason: 0,
      success: '“Sang” gives the bell a musical voice. That softer image eases the tension.'
    }
  };
  function atmosphere(s) {
    if (s.boat === 0 && s.rope === 1) return 'calm';
    if (s.boat === 1 && s.rope === 0) return 'tense';
    return '';
  }

  function opening(s, highlight = false) {
    const [boat, rope] = actions.map(group => {
      const pick = s[group.key];
      if (pick !== 0 && pick !== 1) return 'moved';
      const verb = group.verbs[pick];
      return highlight ? '<mark>' + verb + '</mark>' : verb;
    });
    return 'The boat ' + boat + ' beside the pier. A rope ' + rope + ' against the mast.';
  }

  function picture(s) {
    return '<figure class="eng-view ' + atmosphere(s) + '"><img src="' + art.english +
      '" alt="Boats on the water at Mutrah harbour."/><figcaption>Mutrah harbour · Dusk</figcaption></figure>';
  }
  function word(value, selected, key, index) {
    return '<button class="eng-word" type="button" id="eng-' + key + '-' + index +
      '" data-eng-key="' + key + '" data-eng-index="' + index + '" aria-pressed="' + selected + '">' +
      esc(value) + '</button>';
  }
  function bindWords(root, s, update) {
    root.querySelectorAll('[data-eng-key]').forEach(button => {
      button.addEventListener('click', () => {
        const {engKey, engIndex} = button.dataset;
        update({[engKey]: Number(engIndex)});
      });
    });
  }
  function wrong(message) { return {ok: false, message}; }
  function right(message) { return {ok: true, message}; }

  const compose = {
    title: 'Direct the harbour scene',
    instruction: 'Choose one verb for the boat and one for the rope. Make both details feel calm, or make both feel tense.',
    action: 'Check the mood',
    hint: 'A verb describes an action here. Imagine the boat moving gently, then imagine a sudden jolt.',
    help: 'A leaf that swayed moved gently. A door that scraped made a rough sound. Match gentle with gentle or rough with rough.',
    render(s) {
      const switches = actions.map(group => {
        const buttons = group.verbs.map((v,i) => word(v, s[group.key] === i, group.key, i)).join('');
        return '<div class="eng-switch" role="group" aria-label="' + group.label + '"><span>' +
          group.label + '</span>' + buttons + '</div>';
      }).join('');
      return '<div class="eng-scene">' + picture(s) + '<div class="eng-director">' +
        '<p class="eng-line" aria-live="polite" aria-atomic="true">' + opening(s, true) + '</p>' + switches + '</div></div>';
    },
    setup: bindWords,
    check(s) {
      if (s.boat !== 0 && s.boat !== 1) return wrong('Choose how the boat moves. “Swayed” is slow and gentle. “Lurched” is a sudden movement.');
      if (s.rope !== 0 && s.rope !== 1) return wrong('Now choose how the rope moves against the mast, the tall pole on the boat.');
      if (atmosphere(s) === 'calm') return right('“Swayed” and “brushed” are gentle movements. Together they make the harbour feel calm.');
      if (atmosphere(s) === 'tense') return right('“Lurched” is sudden and “scraped” sounds rough. Together they make the harbour feel tense.');
      return wrong(s.boat === 0
        ? 'The boat moves gently, but the rope makes a rough sound. Try changing one verb to match the other.'
        : 'The boat moves suddenly, but the rope touches the mast lightly. Try changing one verb to match the other.');
    }
  };

  function bell(s) { return bells[atmosphere(s)] || bells.calm; }
  const explain = {
    title: 'What changes the mood?',
    instruction: 'Read your scene with its new last sentence. Pick the word that shifts the mood, then choose the reason.',
    hint: 'Which part of the sentence lets you imagine a sound?',
    help: 'Compare “The bell rang” with “The bell whispered”. The second verb makes the same bell sound human and quiet.',
    render(s) {
      const next = bell(s);
      return '<div class="eng-evidence"><p class="eng-intro">' + opening(s) + '</p>' +
        '<div class="eng-quote" role="group" aria-label="Pick a word in the new sentence">A ' +
        word('bell', s.clue === 0, 'clue', 0) + ' ' + word(next.word, s.clue === 1, 'clue', 1) +
        ' across the ' + word('water', s.clue === 2, 'clue', 2) + '.</div></div>' +
        '<p class="eng-prompt">What helps the scene feel ' + next.shift + ' now?</p>' +
        choices(s, 'effect', next.effects);
    },
    setup: bindWords,
    check(s) {
      const next = bell(s);
      if (s.clue === 0) return wrong('“Bell” names the object. Which word tells us what it sounds like?');
      if (s.clue === 2) return wrong('“Water” gives us the setting. Find the word that lets you hear the bell.');
      if (s.clue !== 1) return wrong('Pick a word from the last sentence first.');
      if (!Number.isInteger(s.effect)) return wrong('You found the verb. Now choose the effect of that sound.');
      if (s.effect === 1) return wrong('The water places us in the harbour. Focus on what the verb suggests about the sound.');
      if (s.effect !== next.reason) return wrong('You found the key word. Imagine a person who ' + next.word + '. What would their voice sound like?');
      return right(next.success);
    }
  };

  // Words come only from the pupil's sentence. We do not infer its quality or mood.
  const draft = s => typeof s.line === 'string' ? s.line.slice(0,180) : '';
  function words(line) {
    return [...new Set(line.match(/\p{L}+(?:[’'-]\p{L}+)*/gu) || [])];
  }
  function wordOptions(line, chosen) {
    return '<option value="">Choose a word</option>' + words(line).map(w =>
      '<option' + (chosen === w ? ' selected' : '') + '>' + esc(w) + '</option>').join('');
  }
  function reflection(s) {
    if (s.tone !== 'calm' && s.tone !== 'tense') return '';
    if (!words(draft(s)).includes(s.kept)) return '';
    return 'I chose “' + s.kept + '” to make the scene feel ' + s.tone + '.';
  }
  const write = {
    title: 'Write the next moment',
    instruction: 'Add one sentence. Read it back and choose the word that best creates your chosen mood.',
    hint: 'Try a footstep, a splash or a light on the boat. What does it do?',
    help: 'Try “Footsteps echoed behind me.” Replace “echoed” with “thundered”. Which version would you use?',
    action: 'Save my line',
    render(s) {
      return '<div class="eng-page"><div class="eng-reading">' +
        '<p class="eng-line">' + opening(s) + ' A bell ' + bell(s).word + ' across the water.</p>' +
        '<details><summary>See two examples</summary>' +
        '<p><b>Calm</b> &nbsp; A pool of light settled on the deck.</p>' +
        '<p><b>Tense</b> &nbsp; A light blinked twice and vanished.</p></details></div>' +
        '<div class="eng-write"><label for="eng-draft">My next sentence</label>' +
        '<textarea rows="3" id="eng-draft" maxlength="180" placeholder="Write your line here…">' + esc(draft(s)) + '</textarea>' +
        '<div class="eng-review"><label>My mood<select id="eng-tone"><option value="">Choose a mood</option>' +
        '<option value="calm"' + (s.tone === 'calm' ? ' selected' : '') + '>Calm</option>' +
        '<option value="tense"' + (s.tone === 'tense' ? ' selected' : '') + '>Tense</option></select></label>' +
        '<label>My strongest word<select id="eng-kept">' + wordOptions(draft(s), s.kept) + '</select></label></div>' +
        '<p class="eng-review-note" aria-live="polite">' + esc(reflection(s) || 'You review your writing. You can edit it before saving.') + '</p></div></div>';
    },
    setup(root, s, update) {
      const input = root.querySelector('#eng-draft');
      const tone = root.querySelector('#eng-tone');
      const kept = root.querySelector('#eng-kept');
      const note = root.querySelector('.eng-review-note');
      function save(patch) {
        update(patch, false);
        note.textContent = reflection(s) || 'You review your writing. You can edit it before saving.';
      }
      input.addEventListener('input', () => {
        const line = input.value;
        kept.innerHTML = wordOptions(line, kept.value);
        save({line, kept: kept.value});
      });
      tone.addEventListener('change', () => save({tone: tone.value}));
      kept.addEventListener('change', () => {
        save({kept: kept.value});
        if (!words(input.value).length) input.focus();
      });
    },
    check(s) {
      if (!words(draft(s)).length) return wrong('Write a sentence about what happens next. Open the examples if you want a starting point.');
      if (s.tone !== 'calm' && s.tone !== 'tense') return wrong('Choose how you want the reader to feel in your new sentence.');
      if (!words(draft(s)).includes(s.kept)) return wrong('Read your line and pick the word that does the most to create your mood.');
      return right('Self-reviewed. You chose “' + s.kept + '” to make the scene feel ' + s.tone + '. Another reader might notice a different detail.');
    }
  };

  register('english', {
    steps: [compose, explain, write],
    souvenir: 'My harbour story',
    recap: 'A verb can change the mood of a scene. Link the word to the sound or movement it suggests.',
    takeaway(s) { return '“' + draft(s).trim() + '” ' + reflection(s); },
    reviews: [
      {
        question: '“The empty swing creaked in the dark.” Which edit would make the movement feel gentler?',
        options: ['The swing jerked.', 'The swing snapped back.', 'The swing swayed.'],
        correct: 2, why: '“Swayed” suggests a smooth movement from side to side. The other verbs suggest sudden changes.'
      },
      {
        question: '“The last bus crawled round the bend.” What does “crawled” suggest about the bus?',
        options: ['It moved very slowly.', 'It made a loud noise.', 'It was full of passengers.'],
        correct: 0, why: 'The verb makes us picture slow movement. Nothing in the line tells us the noise level or number of passengers.'
      },
      {
        question: '“Rain tapped on the classroom roof. Then thunder cracked.” Which explanation best describes the change?',
        options: ['The roof tells us the place is familiar.', 'A light tapping gives way to a sudden loud sound.', 'The rain stops and the room goes quiet.'],
        correct: 1, why: '“Tapped” suggests small, light sounds. “Cracked” makes the thunder feel abrupt and loud.'
      }
    ]
  });
})();
