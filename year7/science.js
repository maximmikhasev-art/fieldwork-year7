// The two diagrams use different viewpoints. The first shows apparent sizes
// from Earth. The other two show the alignment, with distances compressed.
(() => {
  const paths = ['High', 'In line', 'Low'];
  const phases = ['New moon', 'First quarter', 'Full moon', 'Last quarter'];
  const phasePositions = [[210,110],[302,196],[394,110],[302,24]];
  const phaseNotes = [
    'The Moon is between the Sun and Earth.',
    'The Moon is clear of Earth’s shadow.',
    'Earth’s shadow falls on the Moon.',
    'The Moon is clear of Earth’s shadow.'
  ];

  function bounded(value, min, max, initial) {
    return Number.isInteger(value) && value >= min && value <= max ? value : initial;
  }

  // Shared, static light fields. Only the learner's controls move the bodies.
  const light = `
    <defs>
      <radialGradient id="ml-sky" cx=".3" cy=".42" r=".8">
        <stop stop-color="#193c59"/><stop offset=".75" stop-color="#0b1c36"/><stop offset="1" stop-color="#08152d"/>
      </radialGradient>
      <radialGradient id="ml-sun" cx=".45" cy=".46" r=".55">
        <stop stop-color="#fffde2"/><stop offset=".62" stop-color="#ffe898"/><stop offset=".91" stop-color="#ffb446"/><stop offset="1" stop-color="#eb6e28"/>
      </radialGradient>
      <radialGradient id="ml-glow">
        <stop stop-color="#ffb033" stop-opacity=".76"/><stop offset=".52" stop-color="#ff9a42" stop-opacity=".37"/>
        <stop offset="1" stop-color="#f07a20" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="ml-rock" cx=".14" cy=".34" r=".87">
        <stop stop-color="#eee9d9"/><stop offset=".48" stop-color="#bfbdba"/><stop offset=".72" stop-color="#727990"/><stop offset="1" stop-color="#222e46"/>
      </radialGradient>
      <radialGradient id="ml-sea" cx=".14" cy=".28" r=".92">
        <stop stop-color="#7bdde9"/><stop offset=".45" stop-color="#2877b6"/><stop offset="1" stop-color="#123161"/>
      </radialGradient>
      <radialGradient id="ml-shade" cx=".15" cy=".45" r=".83">
        <stop offset=".25" stop-color="#061835" stop-opacity="0"/><stop offset=".83" stop-color="#04102a" stop-opacity=".83"/><stop offset="1" stop-color="#111b3b"/>
      </radialGradient>
      <radialGradient id="ml-copper" cx=".5" cy=".8" r=".81">
        <stop stop-color="#492b37"/><stop offset="1" stop-color="#bd6946"/>
      </radialGradient>
      <clipPath id="ml-round"><circle r="36"/></clipPath>
    </defs>`;

  const stars = Array.from({length:72}, (_,i) => {
    const x = (i*193 + 71) % 490;
    const y = (i*i*73 + i*17 + 29) % 219;
    return `<circle cx="${x}" cy="${y}" r="${i%7 === 0 ? 1.1 : .64}" opacity="${i%3 === 0 ? .74 : .42}"/>`;
  }).join('');

  function sky(name, content) {
    return `<svg aria-label="${esc(name)}" role="img" viewBox="0 0 490 220" class="moonlab-sky">
      ${light}
      <path fill="url(#ml-sky)" d="M-125 0H615V220H-125Z"/>
      <g fill="#e3f6ff">${stars}</g>
      ${content}
    </svg>`;
  }

  function sun(x, y, radius) {
    // Streamers are fixed so they never shimmer when the pupil pauses.
    const corona = Array.from({length:94},(_,i) => {
      const length = 1.14 + .18*Math.cos(i*.31) + .13*Math.sin(i*.79);
      return `<path d="M-.023 -.98 Q.065 -1.02 0 -${length.toFixed(2)} L.046 -.98Z" transform="rotate(${(i*360/94).toFixed(2)})"/>`;
    }).join('');
    return `<g transform="translate(${x} ${y}) scale(${radius})">
      <circle r="1.99" fill="url(#ml-glow)"/>
      <g fill="#ffe5a1" opacity=".58">${corona}</g>
      <circle r="1.04" fill="#fff9cd" opacity=".9"/>
      <circle r="1" fill="url(#ml-sun)"/>
      <path d="M-.9 .44 Q-1.34 .09 -.96 -.08 M.45 -.89 Q.87 -1.12 .74 -.68 M.63 .74 Q.52 1.14 .3 .94"
        stroke="#fda34d" fill="none" stroke-width=".014"/>
    </g>`;
  }

  function moon(x,y,inShadow=false) {
    return `<g transform="translate(${x} ${y})">
      <circle r="16" fill="url(#${inShadow?'ml-copper':'ml-rock'})" stroke="${inShadow?'#d79776':'#e3eaf1'}" stroke-width="1.15"/>
      <g fill="#29263b" opacity=".26">
        <circle cx="-5" cy="-5" r="4"/><circle cx="-8" cy="6" r="2.6"/><circle cx="4" cy="3" r="5"/>
        <circle cx="4" cy="-10" r="2"/><circle cx="11" cy="-4" r="1.6"/>
      </g>
    </g>`;
  }

  function earth(x,shadow=false) {
    return `<g transform="translate(${x} 110)">
      <circle r="38" fill="#77d7ec" opacity=".25"/>
      <g clip-path="url(#ml-round)">
        <circle r="36" fill="url(#ml-sea)"/>
        <path d="M-36 -20 L-23 -26 -16 -24 -12 -29 -6 -22 -15 -17 -10 -13 -20 -12 -20 -7 -5 -9 2 -3 0 3 9 7 1 16 -1 25 -11 31 -14 19 -19 8 -30 6 -35 -2Z
          M-2 -28 L11 -33 35 -22 39 -8 23 -3 18 8 10 -1 7 -9 -1 -12 -6 -18 0 -20Z"
          fill="#96cca1"/>
        <path d="M-32 -16 Q-13 -11 0 -20 T32 -16 M-29 16 Q-19 12 -7 20 T27 19 M-11 31 Q8 28 18 32 M-40 -6 Q-32 -3 -23 -8"
          stroke="#f6fcff" stroke-linecap="round" stroke-width="2.4" opacity=".66" fill="none"/>
        <circle r="36" fill="url(#ml-shade)"/>
        ${shadow?'<ellipse cx="-34" cy="0" rx="10" ry="16" fill="#04132c" opacity=".8"/>':''}
      </g>
      <circle r="36" fill="none" stroke="#9cdff4" stroke-width="1.25"/>
    </g>`;
  }

  function slideValue(s) {
    return bounded(s.slide,-8,8,-7);
  }

  function coverage(position) {
    if (position === 0) return 'Total eclipse. The bright disc is hidden.';
    const side = position < 0 ? 'left' : 'right';
    if (Math.abs(position) >= 7) return `Sun fully visible. Moon to the ${side}.`;
    return `Partial eclipse. Moon to the ${side} of centre.`;
  }

  function earthView(s) {
    const pos = slideValue(s);
    const scene = sun(245,110,58) + `
      <g id="ml-move" transform="translate(${245+18*pos} 110)">
        <circle r="59" fill="#081429" stroke="#c1cee5" stroke-width="1.15"/>
      </g>`;
    return `<div class="moonlab moonlab-first">
      <div class="moonlab-panel">
        ${sky('Simulation from Earth. '+coverage(pos),scene)}
        <div class="moonlab-tray">
          <div class="moonlab-controls">
            <button type="button" class="btn" data-ml-nudge="-1" aria-label="Move Moon left">←</button>
            <input type="range" id="ml-slide" min="-8" max="8" step="1" value="${pos}" aria-label="Moon position" aria-valuetext="${esc(coverage(pos))}"/>
            <button type="button" class="btn" data-ml-nudge="1" aria-label="Move Moon right">→</button>
          </div>
          <output id="ml-cover" for="ml-slide">${esc(coverage(pos))}</output>
        </div>
      </div>
    </div>`;
  }

  function setupSlide(root,s,update) {
    const slider = root.querySelector('#ml-slide');
    function move(pos) {
      pos = Math.min(8, Math.max(-8,pos));
      slider.value = pos;
      slider.setAttribute('aria-valuetext',coverage(pos));
      root.querySelector('#ml-move').setAttribute('transform',`translate(${245+18*pos} 110)`);
      root.querySelector('.moonlab-sky').setAttribute('aria-label','Simulation from Earth. '+coverage(pos));
      root.querySelector('#ml-cover').textContent = coverage(pos);
      update({slide:pos},false);
    }
    slider.addEventListener('input',()=>move(Number(slider.value)));
    root.querySelectorAll('[data-ml-nudge]').forEach(button=>{
      button.addEventListener('click',()=>move(slideValue(s)+Number(button.dataset.mlNudge)));
    });
  }

  function pathButtons(items,active,offset,key) {
    return items.map((item,i)=>`<button type="button" data-moon-${key}="${i+offset}" aria-pressed="${active===i+offset}">${item}</button>`).join('');
  }

  function moonPath(s) {
    const tilt = bounded(s.path,-1,1,0);
    const y = 110+tilt*65;
    // The central dark shadow narrows, while the partial shadow widens.
    const endY = 110 + (y-110)*1.8;
    const cone = `<path d="M258 ${y-16} L419 ${endY-2} V${endY+2} L258 ${y+16}Z" fill="#14243b"/>
      <path d="M258 ${y-16} L419 ${endY-56} V${endY+56} L258 ${y+16}Z" fill="#0e2340" opacity=".55"/>`;
    const scene = `
      <path d="M35 75H490V145H35Z" fill="#e8b44f" opacity=".37"/>
      <path d="M57 75 L258 ${y-16} L419 ${endY-2} M57 145 L258 ${y+16} L419 ${endY+2}" fill="none" stroke="#ffe79f" stroke-width="1.7"/>
      <path d="M57 110H419" stroke="#f5edf0" stroke-width="1.4" stroke-dasharray="4 5" opacity=".75"/>
      ${cone}${sun(57,110,34)}${earth(419,tilt===0)}${moon(258,y)}
      <g font-size="18" font-weight="bold" fill="#f7fcff" text-anchor="middle">
        <text x="57" y="178">Sun</text><text x="258" y="${tilt===0?178:y>110?y-27:y+38}">Moon</text><text x="419" y="178">Earth</text>
      </g>
      <text x="14" y="25" font-size="16">Side view · not to scale</text>`;
    const message = tilt===0?'The Moon’s shadow reaches Earth.':`The Moon’s shadow passes ${tilt<0?'above':'below'} Earth.`;
    return `<div class="moonlab"><div class="moonlab-split">
      <div class="moonlab-panel">
        ${sky('Side view. Sun, Moon and Earth. '+message,scene)}
        <div class="moonlab-selector" role="group" aria-label="Moon path at new moon">
          ${pathButtons(paths,tilt,-1,'path')}
        </div>
        <div class="moonlab-status" role="status">${message}</div>
      </div>
      <div class="moonlab-reason">${choices(s,'cause',['The Sun changes size.','The Moon’s orbit is tilted.','Earth stops turning.'])}</div>
    </div></div>`;
  }

  function alignOrbit(s) {
    const phase = bounded(s.phase,0,3,1);
    const [mx,my] = phasePositions[phase];
    const scene = `
      <path d="M50 76H490V144H50Z" fill="#ffd976" opacity=".35"/>
      <path d="M50 76H302 M50 144H302" fill="none" stroke="#ffe5a8" stroke-width="1.4"/>
      <path d="M302 74L490 80V140L302 146Z" fill="#040d1d"/>
      <ellipse cx="302" cy="110" rx="92" ry="86" fill="none" stroke="#b3d3f1" stroke-dasharray="4 6" stroke-width="1.4"/>
      ${phase===0?'<path d="M210 94 L269 101 V119 L210 126Z" fill="#0c1d34"/>':''}
      ${sun(50,110,34)}${earth(302,phase===0)}${moon(mx,my,phase===2)}
      <g font-size="17.5" font-weight="bold" fill="#f5faff" text-anchor="middle">
        <text x="50" y="175">Sun</text><text x="302" y="163">Earth</text>
        <text x="${phase===0 ? 210 : phase===2 ? 409 : 361}" y="${phase===0||phase===2 ? 81 : my+6}">Moon</text>
      </g>
      <text x="14" y="25" font-size="16">Top view · not to scale</text>`;
    return `<div class="moonlab"><div class="moonlab-split">
      <div class="moonlab-panel">
        ${sky('Looking down on a model orbit. '+phaseNotes[phase],scene)}
        <div class="moonlab-selector moonlab-phases" role="group" aria-label="Moon position in this orbit">
          ${pathButtons(phases,phase,0,'phase')}
        </div>
        <div class="moonlab-status" role="status">${phaseNotes[phase]}</div>
      </div>
      <div class="moonlab-reason">${choices(s,'kind',['Lunar eclipse','Solar eclipse','No eclipse'])}</div>
    </div></div>`;
  }

  register('science', {
    steps:[
      {
        title:'Can the Moon hide the Sun?',
        instruction:'This is a simulated view from Earth. Slide the Moon or use the arrows to cover the Sun’s whole bright disc.',
        hint:'Move the dark Moon towards the bright Sun. Use the arrow buttons to fine-tune its position.',
        help:'Look for a thin bright crescent. Move the Moon towards that crescent until only the outer glow remains.',
        render:earthView,
        setup:setupSlide,
        check(s){
          const pos = slideValue(s);
          if (pos!==0) return {ok:false,message:`Part of the bright Sun is still visible. Move the Moon ${pos<0?'right':'left'} a little.`};
          return {ok:true,message:'A total solar eclipse! The Moon is much smaller than the Sun, but much closer to us. They can look the same size.'};
        }
      },
      {
        title:'Why isn’t there an eclipse every new moon?',
        instruction:'Try a high or low path in this side view. What makes the Moon’s shadow miss Earth most months?',
        hint:'The Moon follows a path called an orbit. Compare the dark shadow when the Moon is high and when it is in line.',
        help:'The Moon’s orbit is at a slight angle to Earth’s path around the Sun. That angle lets the shadow pass above or below Earth.',
        render:moonPath,
        setup(root,s,update){
          root.querySelectorAll('[data-moon-path]').forEach(button=>{
            button.addEventListener('click',()=>{
              const path=Number(button.dataset.moonPath);
              update({path,tiltSeen:path!==0||s.tiltSeen===true, lastTilt:path||s.lastTilt||0});
            });
          });
        },
        check(s){
          if (s.tiltSeen!==true) return {ok:false,message:'Try High or Low. Follow the dark shadow from the Moon to see where it goes.'};
          if (s.cause===1) return {ok:true,message:'The Moon’s orbit is tilted. At most new moons its shadow passes above or below Earth.'};
          if (s.cause===0) return {ok:false,message:'The Sun stayed the same size in all three views. Which object changed position?'};
          if (s.cause===2) return {ok:false,message:'Earth keeps turning. Look at how the Moon moves above and below the line.'};
          return {ok:false,message:'You have moved the Moon. Now choose the reason its shadow can miss Earth.'};
        }
      },
      {
        title:'Can Earth cast a shadow on the Moon?',
        instruction:'Choose a phase that puts the Moon in Earth’s shadow in this model. Then name the eclipse.',
        hint:'Sunlight travels from left to right. The dark band behind Earth is its shadow.',
        help:'In this orbit, a full Moon lines up on the far side of Earth. Lunar means related to the Moon. It is the Moon that darkens.',
        render:alignOrbit,
        setup(root,s,update){
          root.querySelectorAll('[data-moon-phase]').forEach(button=>{
            button.addEventListener('click',()=>update({phase:Number(button.dataset.moonPhase)}));
          });
        },
        check(s){
          if (s.phase===0) return {ok:false,message:'Here the Moon shades Earth. Put Earth in the middle instead.'};
          if (s.phase!==2) return {ok:false,message:'At quarter phase the Moon is outside Earth’s shadow. Find the position on the far side of Earth from the Sun.'};
          if (s.kind===0) return {ok:true,message:'A lunar eclipse! Earth blocks direct sunlight from reaching the Moon. Only some full moons line up this closely.'};
          if (s.kind===1) return {ok:false,message:'A solar eclipse hides the Sun from our view. Which body is in shadow here?'};
          if (s.kind===2) return {ok:false,message:'The Moon has darkened inside Earth’s shadow. Choose the eclipse named for the Moon.'};
          return {ok:false,message:'The alignment is right. Now name the eclipse.'};
        }
      }
    ],
    reviews:[
      {question:'An astronaut sees the Moon’s small shadow travelling across Earth. What could people in that shadow experience?',options:['A lunar eclipse','A solar eclipse','A full moon'],correct:1,why:'The Moon blocks sunlight for those people, hiding part or all of the Sun.'},
      {question:'A calendar shows a full moon tonight, but the Moon will pass above Earth’s shadow. What happens?',options:['No lunar eclipse','A total lunar eclipse','A solar eclipse'],correct:0,why:'The Moon has to enter Earth’s shadow for a lunar eclipse. Its tilted orbit often takes it past the shadow.'},
      {question:'A lamp represents the Sun, a globe is Earth and a small ball is the Moon. Which arrangement puts the ball in the globe’s shadow?',options:['Globe, lamp, ball','Lamp, ball, globe','Lamp, globe, ball'],correct:2,why:'With the globe in the middle, it blocks the lamp’s light from reaching the ball, like a lunar eclipse.'}
    ],
    souvenir:'Eclipse observer',
    recap:'A solar eclipse puts the Moon’s shadow on Earth. A lunar eclipse puts Earth’s shadow on the Moon.',
    takeaway(s){
      return `You lined up a solar eclipse, sent the shadow ${s.lastTilt===1?'below':'above'} Earth and found a lunar eclipse at full moon.`;
    }
  });
})();
