(() => {
  // All side lengths use the same scale within a plan. Every tile is one square metre.
  const numberIn = (value, low, high, fallback) =>
    Number.isInteger(value) && value >= low && value <= high ? value : fallback;

  function dimensions(s, challenge) {
    const width = challenge ? numberIn(s.plotWidth, 2, 7, 4) : numberIn(s.fenceWidth, 2, 10, 2);
    const length = challenge ? numberIn(s.plotLength, 6, 11, 8) : 12 - width;
    return {width, length, area: width * length, fence: 2 * (width + length)};
  }

  // A quiet landscape surrounds the measured garden. It never obscures its grid.
  const landscape = `
    <rect width="416" height="304" fill="#fcf5e6"/>
    <path fill="#f4e8cf" d="M0 53Q92 18 186 46T416 31V0H0Z"/>
    <path fill="#f8eed8" d="M0 191Q76 185 128 260T416 260V304H0Z"/>
    <g fill="none" stroke="#d9c6a8" stroke-width="1.25" opacity=".6">
      <path d="M-3 48Q45 13 130 30M-3 55Q38 23 109 32M-3 62Q34 34 85 35"/>
      <path d="M332 300Q343 253 423 242M344 302Q357 263 423 251M362 303Q372 271 423 261"/>
    </g>
    <g stroke="#9d9560" stroke-width="1.7" stroke-linecap="round" fill="none">
      <path d="M35 83l-7 -10m7 10 3 -16m-3 16 10 -9M378 58l-4 -7m4 7 4 -11m-4 11 8 -5M48 236l-6 -9m6 9 1 -14m-1 14 8 -6"/>
    </g>
    <g fill="#d8c19d"><ellipse cx="361" cy="222" rx="5" ry="3"/><ellipse cx="369" cy="226" rx="3" ry="2"/><ellipse cx="53" cy="102" rx="4" ry="2"/></g>
    <g transform="translate(339 234)" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="35" cy="51" rx="26" ry="3.5" fill="#d8c19d"/>
      <path d="M10 23Q23 10 37 4M13 24Q26 13 41 8" fill="none" stroke="#554738" stroke-width="1.6"/>
      <path d="M26 34L25 43L23 50M45 33L44 40L49 50M52 28Q60 29 57 39" fill="none" stroke="#62523d" stroke-width="2.6"/>
      <path d="M13 21L18 17L16 24L23 26Q33 23 37 25Q59 20 53 35L51 40L55 50L52 50L46 41L48 36Q39 40 30 38L30 50L27 50L26 38Q20 37 17 31L12 26L6 29L4 26L9 21Z" stroke="#896c49" stroke-width="1.1" fill="#fffdf2"/>
      <path d="M9 21L5 27L7 28L12 24ZM14 24L20 34L22 32ZM27 40L27 51L30 51L30 40ZM46 40L52 51L55 51L51 40ZM57 36L55 43L58 41Z" fill="#554738"/>
      <circle cx="11" cy="23" r="1.2" fill="#312b24"/>
    </g>
  `;

  const colours = {
    grass: ['#b6d9af', '#abd2a4'],
    lost: ['#fbd3b9','#fbd3b9'],
    new: ['#7acac4','#7acac4']
  };

  function tiles(x, y, cols, rows, side, kind='grass') {
    let grid = '';
    for (let row = 0; row < rows; ++row) {
      for (let col = 0; col < cols; ++col) {
        const a = x + col * side;
        const b = y + row * side;
        const shade = colours[kind][(row + col) % 2];
        grid += `<rect x="${a}" y="${b}" width="${side}" height="${side}" fill="${shade}" stroke="#547867" stroke-width=".9"/>`;
        if (kind === 'lost') {
          grid += `<path d="M${a+5} ${b+side-5}l${side-10} ${10-side}" stroke="#a33f24" stroke-width="2.6"/>`;
        } else if (kind === 'new') {
          grid += `<circle cx="${a+side/2}" cy="${b+side/2}" r="3.4" fill="#065959"/>`;
        }
      }
    }
    return grid;
  }

  function fenceLine(x,y,w,h) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#234e41" stroke-width="3.5"/>
      ${[x, x+w].flatMap(px => [y, y+h].map(py =>
        `<rect x="${px-3.5}" y="${py-3.5}" width="7" height="7" fill="#fffceb" stroke="#234e41" stroke-width="2"/>`)).join('')}`;
  }

  function measurements(x,y,w,h,length,width) {
    return `<path d="M${x} ${y+h+9}v8m0 -4h${w}m0 -4v8M${x+w+9} ${y}h8m-4 0v${h}m-4 0h8" stroke="#3b534b" stroke-width="1.6" fill="none"/>
      <g fill="#173b3b" font-size="17" font-weight="700">
        <text text-anchor="middle" x="${x+w/2}" y="${y+h+34}">${length} m</text>
        <text x="${x+w+23}" y="${y+h/2+6}">${width} m</text>
      </g>`;
  }

  function plot(s, challenge) {
    const {length,width,area,fence} = dimensions(s,challenge);
    const side = challenge ? 25 : 22;
    const w = length * side;
    const h = width * side;
    const x = 191 - w/2;
    const y = challenge ? 232-h : 150-h/2;
    const boundary = 232 - 5*side;
    const path = `<path d="M0 ${boundary-16}H416" stroke="#dbc3a3" stroke-width="25"/>
      <path d="M0 ${boundary}H416" stroke="#905c32" stroke-dasharray="6 4" stroke-width="2"/>
      <text x="12" y="${boundary-11}" font-size="14" fill="#5d3d27" font-weight="700">Path</text>`;
    const diagram = challenge && width > 5
      ? tiles(x,y,length,width-5,side,'lost')+tiles(x,boundary,length,5,side)
      : tiles(x,y,length,width,side);
    const warning = challenge && width > 5 ? ' The plot crosses the path.' : '';
    return `<svg class="hab-map" viewBox="0 0 416 304" role="img" aria-label="Plot ${length} m long and ${width} m wide. Area ${area} square metres. Perimeter ${fence} metres.${warning}">
      ${landscape}
      ${challenge ? path : ''}
      ${diagram}${fenceLine(x,y,w,h)}
      ${measurements(x,y,w,h,length,width)}
      <text x="14" y="23" font-size="15" fill="#334f4a">1 tile = 1 m²</text>
    </svg>`;
  }

  function slider(key,label,value,min,max) {
    return `<div class="hab-dial">
      <div class="hab-top"><span>${label}</span><strong data-hab-value="${key}">${value} m</strong></div>
      <div class="hab-range">
        <button type="button" data-hab-key="${key}" data-hab-by="-1" aria-label="Decrease ${label.toLowerCase()} by one metre" aria-disabled="${value===min}">−</button>
        <input type="range" aria-label="${label} in metres" min="${min}" max="${max}" step="1" data-hab-control="${key}" value="${value}" aria-valuetext="${value} metres"/>
        <button type="button" data-hab-key="${key}" data-hab-by="1" aria-label="Increase ${label.toLowerCase()} by one metre" aria-disabled="${value===max}">+</button>
      </div>
    </div>`;
  }

  function readings(s,challenge) {
    const {length,width,fence,area}=dimensions(s,challenge);
    if (challenge) {
      return `<div class="hab-targets">
        <span>Fence <b>${fence} m</b> of 28 m</span>
        <span>Area <b>${area} m²</b> (need 44 m² or more)</span>
        <span>${width>5 ? 'Crosses the path' : 'Fits beside the path'}</span>
      </div>`;
    }
    return `<div class="hab-formula">
      <span>Fence all the way round</span><b>2 × (${length} + ${width}) = 24 m</b>
      <span>Area inside</span><b>${length} × ${width} = ${area} m²</b>
    </div>
    <div class="hab-start">You started with 10 × 2 = 20 m²</div>`;
  }

  function planner(s,challenge) {
    const {length,width}=dimensions(s,challenge);
    return `<div class="hab-wrap">
      <div data-hab-plan>${plot(s,challenge)}</div>
      <div class="hab-panel">
        ${slider(challenge?'plotWidth':'fenceWidth','Width',width,2,challenge?7:10)}
        ${challenge?slider('plotLength','Length',length,6,11):''}
        <div data-hab-readings role="status" aria-atomic="true">${readings(s,challenge)}</div>
      </div>
    </div>`;
  }

  function bindPlanner(challenge) {
    return (root,s,update) => {
      for (const input of root.querySelectorAll('[data-hab-control]')) {
        const key=input.dataset.habControl;
        const buttons=root.querySelectorAll(`[data-hab-key="${key}"]`);
        // Keep the live control in the document throughout a drag.
        input.addEventListener('input',()=>{
          const value=Number(input.value);
          update({[key]:value},false);
          root.querySelector('[data-hab-plan]').innerHTML=plot(s,challenge);
          root.querySelector('[data-hab-readings]').innerHTML=readings(s,challenge);
          root.querySelector(`[data-hab-value="${key}"]`).textContent=value+' m';
          input.setAttribute('aria-valuetext',value+' metres');
          buttons[0].setAttribute('aria-disabled',String(value===Number(input.min)));
          buttons[1].setAttribute('aria-disabled',String(value===Number(input.max)));
        });
        input.addEventListener('change',()=>update({[key]:Number(input.value)}));
        for (const button of buttons) {
          button.addEventListener('click',()=>{
            const value=Number(input.value)+Number(button.dataset.habBy);
            if (value>=Number(input.min) && value<=Number(input.max)) update({[key]:value});
          });
        }
      }
    };
  }

  function comparison(s) {
    const view=numberIn(s.plotView,0,2,2);
    const captions=['Square, 6 metres by 6 metres.','Reshaped plot, 8 metres by 4 metres.',
      'Six columns by two rows are removed. Two columns by four rows are added.'];
    const x=69,y=50,side=32;
    const square=tiles(x,y,6,6,side)+fenceLine(x,y,192,192)+measurements(x,y,192,192,6,6);
    const rectangle=tiles(x,y+64,8,4,side)+fenceLine(x,y+64,256,128)+measurements(x,y+64,256,128,8,4);
    const overlay=tiles(x,y+64,6,4,side)+tiles(x,y,6,2,side,'lost')+tiles(x+192,y+64,2,4,side,'new')+
      `<rect x="${x}" y="${y}" width="192" height="192" fill="none" stroke="#993f25" stroke-dasharray="6 4" stroke-width="2.5"/>`+
      fenceLine(x,y+64,256,128)+measurements(x,y+64,256,128,8,4);
    const answer=typeof s.plotLoss==='string'?esc(s.plotLoss):'';
    return `<div class="hab-wrap">
      <svg class="hab-map" viewBox="0 0 416 304" role="img" aria-label="${captions[view]} Each tile represents one square metre.">
        ${landscape}
        ${[square,rectangle,overlay][view]}
        <text x="14" y="23" font-size="15" fill="#334f4a">1 tile = 1 m²</text>
      </svg>
      <div class="hab-panel">
        <div class="hab-tabs" role="group" aria-label="Plot views">${['Before','After','Overlay'].map((label,i)=>
          `<button type="button" data-hab-view="${i}" aria-pressed="${i===view}">${label}</button>`).join('')}</div>
        <div class="hab-legend" role="status">
          ${view===2?`<span><i aria-hidden="true" class="hab-hatch"></i>Top strip removed</span>
          <span><i aria-hidden="true" class="hab-dot"></i>Side strip added</span>`:
          `<span>${view===0?'6 m × 6 m':'8 m × 4 m'}</span><span>24 m of fence</span>`}
        </div>
        <label class="hab-response">Area lost overall
          <span><input data-hab-loss type="text" autocomplete="off" inputmode="decimal" maxlength="10" aria-label="Area lost overall in square metres" value="${answer}"/> m²</span>
        </label>
      </div>
    </div>`;
  }

  register('maths',{
    steps:[
      {
        title:'How much room can one fence make?',
        instruction:'Make the biggest rectangular grass plot you can for an oryx nursery. Change the width and watch the 24 m fence reshape.',
        hint:'As one side grows, the other shrinks. Watch the area when the two sides get closer in length.',
        help:'A 7 m × 5 m plot gives 35 m². Move one metre from the longer side to the shorter one. Does the area grow?',
        render:s=>planner(s,false),
        setup:bindPlanner(false),
        action:'Check my plot',
        check(s) {
          const {width,area}=dimensions(s,false);
          if(width===6) return {ok:true,message:'The square wins. Its 36 m² gives 16 m² more grass than the starting plot, with exactly the same 24 m of fence.'};
          return {ok:false,message:`You have ${area} m². ${width<6?'Increase':'Decrease'} the width by 1 m and compare the new area. The fence stays 24 m long.`};
        }
      },
      {
        title:'Where did the extra space go?',
        instruction:'The gardener reshapes the 6 m × 6 m square into an 8 m × 4 m plot. How many square metres are lost overall?',
        hint:'Select Overlay. Count the crossed-out tiles, then subtract the dotted tiles you get back.',
        help:'The top strip has 6 × 2 = 12 tiles. The new side strip gives back 2 × 4 = 8 tiles. Find the difference.',
        render:comparison,
        setup(root,s,update) {
          root.querySelector('[data-hab-loss]').addEventListener('input',event=>update({plotLoss:event.target.value},false));
          for(const b of root.querySelectorAll('[data-hab-view]')) {
            b.addEventListener('click',()=>update({plotView:Number(b.dataset.habView)}));
          }
        },
        check(s) {
          const raw=typeof s.plotLoss==='string'?s.plotLoss.trim().replace(',','.').replace('−','-').replace(/\s*m(?:²|2|\^2)$/i,''):'';
          if(!/^[+-]?\d+(\.\d*)?$/.test(raw)) return {ok:false,message:'Enter the number of square metres lost. You can switch between the two plans to count the tiles.'};
          const value=Number(raw);
          if(value===4) return {ok:true,message:'You remove 12 tiles and add 8, so you lose 4 m². Both shapes use 24 m of fence, but their areas are 36 m² and 32 m².'};
          if(value===12) return {ok:false,message:'That is the entire top strip. Subtract the tiles added on the right.'};
          if(value===8) return {ok:false,message:'Those are the new tiles on the right. Take them away from the number removed at the top.'};
          if(value===32 || value===36) return {ok:false,message:'That is one whole plot. Find the difference between the two areas.'};
          if(value===0 || value===24) return {ok:false,message:'The fence stays 24 m long. The space inside changes. Compare the two areas.'};
          if(value===-4) return {ok:false,message:'You found the change. Give the amount lost as a positive number.'};
          return {ok:false,message:'Compare the two strips. The dotted tiles replace part of the space lost at the top.'};
        }
      },
      {
        title:'Can you fit the new site?',
        instruction:'Use exactly 28 m of fence to enclose at least 44 m². The path limits the width to 5 m.',
        hint:'Set the width as wide as the path allows. Find how much fence remains for the two longer sides.',
        help:'The two 5 m sides take 10 m of fence. Divide the remaining 18 m equally between the other two sides.',
        render:s=>planner(s,true),
        setup:bindPlanner(true),
        action:'Check my design',
        check(s) {
          const {width,fence,area}=dimensions(s,true);
          if(width>5) return {ok:false,message:'Your plot crosses the path. Reduce its width to 5 m or less, then adjust the length.'};
          if(fence!==28) {
            const difference=Math.abs(fence-28);
            return {ok:false,message:`The plot fits beside the path. ${fence<28?'You have '+difference+' m of fence left.':'You need '+difference+' m more fence than you have.'} Changing a side by 1 m changes its opposite side too.`};
          }
          if(area<44) return {ok:false,message:`All 28 m of fence are in use. To get more than ${area} m², add 1 m to the width and take 1 m off the length.`};
          return {ok:true,message:'Your 9 m × 5 m design fits. The perimeter is 2 × (9 + 5) = 28 m, and the area is 9 × 5 = 45 m².'};
        }
      }
    ],
    souvenir:'Oryx nursery plan',
    recap:'With a fixed perimeter, a rectangle encloses the most space when its sides are equal.',
    takeaway(s) {
      const {length,width,fence,area}=dimensions(s,true);
      return `My ${length} m × ${width} m grass plot encloses ${area} m² with ${fence} m of fence.`;
    },
    reviews:[
      {question:'A frame uses 20 cm of wire. Which rectangle has the greatest area?',options:['7 cm × 3 cm','5 cm × 5 cm','6 cm × 4 cm'],correct:1,why:'Each has a perimeter of 20 cm. The areas are 21, 25 and 24 cm². The square encloses the most space.'},
      {question:'A gardener reshapes a 7 m × 7 m bed into a 10 m × 4 m bed. How much area is lost?',options:['9 m²','14 m²','0 m²'],correct:0,why:'The area drops from 7 × 7 = 49 m² to 10 × 4 = 40 m². That is a loss of 9 m².'},
      {question:'A rectangular mural has 30 m of edging around all four sides and a width of 6 m. What is its area?',options:['90 m²','144 m²','54 m²'],correct:2,why:'Two widths take 12 m. The two lengths share 18 m, so each is 9 m. The area is 9 × 6 = 54 m².'}
    ]
  });
})();
