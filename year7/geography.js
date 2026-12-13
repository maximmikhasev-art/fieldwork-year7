// One contour interval and one horizontal scale per view keep the map and
// side views consistent. All distances are horizontal, measured on the map.
(() => {
  const interval = 20;
  const base = 400;
  const valley = [
    {name: 'A', rise: 80, run: 400},
    {name: 'B', rise: 80, run: 200}
  ];
  const pass = [
    {name: 'A', rise: 120, run: 300},
    {name: 'B', rise: 80, run: 200}
  ];
  const range = n => Array.from({length: n}, (_, i) => i);
  const mapGap = path => path.run / (path.rise / interval);
  const count = path => path.rise / interval;
  const hue = ['#e7edce','#e9e6bb','#f2dda9','#efce99','#e9bd8d','#dcaa80','#ce9574'];
  const dataLabel = path => 'Path ' + path.name + ' climbs ' + path.rise + ' m over ' +
    path.run + ' m of map distance.';

  // The curves all cross the trail at y=100. Away from the trail they fold
  // gently around the valley. The highest trail marker lies on the last curve.
  function hillside(path, start, sign, scale, highlight) {
    const x = i => start + i * sign * scale * mapGap(path);
    const edge = sign < 0 ? 0 : 420;
    const bands = range(count(path) + 1).map(i => {
      const a = x(i);
      const k = sign * (10 + (i % 3) * 3);
      const line = 'M' + (a + k) + ' 0 C' + (a + k) + ' 39 ' + (a - k) +
        ' 47 ' + a + ' 100 C' + (a + k * 0.5) + ' 126 ' + (a - k * 0.65) + ' 136 ' + (a - k * 0.35) + ' 159 S' +
        (a + k) + ' 182 ' +
        (a + k) + ' 218';
      return '<path d="' + line + ' H' + edge + ' V0Z" fill="' + hue[i] + '"/>' +
        '<path d="' + line + '" stroke="#92673f" stroke-width="1" fill="none"/>';
    }).join('');
    const end = x(count(path));
    const centre = (start + end) / 2;
    return bands + '<g class="geo-track geo-track-' + path.name + (highlight ? ' picked' : '') + '">' +
      '<path d="M' + start + ' 100 H' + end + '" stroke="white" stroke-width="9"/>' +
      '<path d="M' + start + ' 100 H' + end + '" stroke="currentColor" stroke-width="5"/>' +
      range(count(path) + 1).map(i =>
        '<circle cx="' + x(i) + '" cy="100" r="4.5" stroke="currentColor" stroke-width="2.5" fill="white"/>'
      ).join('') +
      '<g transform="translate(' + centre + ',63)"><rect x="-18" y="-16" width="36" height="32" rx="10" fill="currentColor"/>' +
      '<text y="6" fill="#fff" font-size="19">' + path.name + '</text></g>' +
      '<path d="M' + start + ' 151 v12m0 -6H' + end + 'm0 -6v12" stroke="#1c3946" stroke-width="1.5" fill="none"/>' +
      '<rect x="' + (centre - 27) + '" y="147" width="54" height="20" rx="5" fill="#fff9e8"/>' +
      '<g class="geo-ink"><text x="' + end + '" y="132">' + (base + path.rise) + ' m</text>' +
      '<text x="' + centre + '" y="162">' + path.run + ' m</text></g></g>';
  }

  function map(paths, selected) {
    const scale = 300 / (paths[0].run + paths[1].run);
    const stream = 60 + paths[0].run * scale;
    const river = 'M' + stream + ' 0 c12 24 -17 48 0 80 s-16 52 1 83 s-10 34 4 59';
    const description = 'Hajar valley map. Each contour is 20 m above the previous one. Both paths start at 400 m. ' +
      paths.map(dataLabel).join(' ');
    return '<svg class="geo-map" viewBox="0 0 420 197" role="img" aria-label="' + description + '">' +
      '<rect width="420" height="197" fill="#c8debc"/>' +
      '<path d="' + river + '" stroke="#9ac9c2" stroke-width="14" fill="none"/>' +
      '<path d="' + river + '" stroke="#397f8e" stroke-width="2.5" fill="none"/>' +
      hillside(paths[0], stream - 25, -1, scale, selected === 0) +
      hillside(paths[1], stream + 25, 1, scale, selected === 1) +
      '<g class="geo-ink"><text x="' + stream + '" y="85">400 m</text></g>' +
      '<rect x="0" width="420" height="31" fill="#fffdf5" opacity=".94"/>' +
      '<text x="15" y="21" text-anchor="start" fill="#233e47" font-size="15">Hajar valley · map view</text>' +
      '<path d="M385 20h-7l7-15 7 15Z" fill="#233e47"/><text x="403" y="22" fill="#233e47">N</text>' +
      '<rect y="173" width="420" height="24" fill="#fffdf5" opacity=".94"/>' +
      '<path d="M15 179v7h' + (scale * 100) + 'v-7" fill="none" stroke="#233e47" stroke-width="2"/>' +
      '<text x="' + (scale * 100 + 23) + '" text-anchor="start" y="190" fill="#233e47" font-size="14">100 m</text>' +
      '<text x="407" y="190" text-anchor="end" fill="#233e47" font-size="14">20 m between heights</text></svg>';
  }

  function sideView(path) {
    // Both axes use the same scale. A second path with the same gradient
    // therefore makes the same angle even when it ends at a higher point.
    const dx = 0.59 * mapGap(path);
    const dy = 0.59 * interval;
    const n = count(path);
    const steps = range(n + 1).map(i => {
      const x = 12 + dx * i;
      const y = 88 - dy * i;
      return '<path d="M' + x + ' 88 V' + y + '" stroke="currentColor" stroke-dasharray="3 2"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="3.3" stroke-width="2" stroke="currentColor" fill="white"/>';
    }).join('');
    return '<svg class="geo-side geo-track-' + path.name + '" viewBox="0 0 260 100" aria-hidden="true">' +
      '<path d="M12 88 H248" stroke="currentColor" stroke-width="1.3"/>' +
      '<path d="M12 88 l' + dx*n + ' ' + (-dy*n) + ' v' + dy*n + ' Z" fill="currentColor" opacity=".15"/>' +
      '<path d="M12 88 l' + dx*n + ' ' + (-dy*n) + '" stroke="currentColor" stroke-width="3.5"/>' +
      steps + '</svg>';
  }

  function button(key, value, label, selected) {
    return '<button type="button" class="geo-pick" data-geo="' + key + '" data-value="' + value +
      '" aria-pressed="' + selected + '">' + label + '</button>';
  }

  function compare(paths, key, s) {
    const selected = [0,1,2].includes(s[key]) ? s[key] : -1;
    const preview = selected < 0 || selected === 2;
    const labels = paths === valley ? ['Path A', 'Path B'] : ['Path A', 'Path B', 'Equally steep'];
    const profiles = paths.filter((path,i) => preview || i === selected);
    const charts = profiles.map(path =>
      '<div class="geo-plot"><strong>' + path.name + ' · ' + path.rise + ' m rise</strong>' +
      sideView(path) + '<span>' + path.run + ' m across</span></div>'
    ).join('');
    const gap = selected === 2 ? 'Compare the gaps between dots on each path.' :
      selected < 0 ? 'Each dot marks a contour crossing.' :
      'On ' + paths[selected].name + ', each 20 m rise takes ' + mapGap(paths[selected]) + ' m across the map.';
    return '<div class="geo-lab"><div class="geo-field">' + map(paths,selected) +
      '<div class="geo-readout" aria-live="polite"><div class="geo-section">Side view</div>' +
      '<div class="geo-charts">' + charts + '</div><p>' + gap + '</p></div></div>' +
      '<div class="geo-controls" role="group" aria-label="Which path is steeper?">' +
      labels.map((label,i) => button(key,i,label,selected === i)).join('') + '</div></div>';
  }

  function bind(root, s, update) {
    root.querySelectorAll('button[data-geo]').forEach(btn => {
      btn.addEventListener('click', () => update({[btn.dataset.geo]: Number(btn.dataset.value)}));
    });
  }

  function distance(s) {
    return [100,200,300,400,500].includes(s.run) ? s.run : 200;
  }

  function slope(s) {
    const run = distance(s);
    const gap = run / 4;
    const xs = range(5).map(i => 34 + i * gap * 0.58);
    const end = xs[4];
    const marks = xs.map((x,i) => {
      const y = 158 - 11.6*i;
      return '<path d="M' + (x-3) + ' 20 Q' + (x+3) + ' 34 ' + x + ' 52 T' + (x+4) + ' 82" stroke="#765333" fill="none" stroke-width="1.5"/>' +
        '<path d="M' + x + ' 56 V' + y + '" stroke="#6c7c7e" stroke-dasharray="3 3"/>' +
        '<circle cx="' + x + '" cy="52" r="3.5" fill="white" stroke="#175850" stroke-width="2"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="3.5" fill="white" stroke="#175850" stroke-width="2"/>';
    }).join('');
    return '<div class="geo-lab"><div class="geo-field">' +
      '<svg class="geo-slope" role="img" viewBox="0 0 360 184" aria-label="Map and side view. Old map distance 200 m. New distance ' + run + ' m. Both slopes rise 80 m.">' +
      '<rect x="0" y="20" width="360" height="62" fill="#efdfbb"/>' +
      '<path d="M34 52 H' + end + '" stroke="#175850" stroke-width="4"/>' +
      '<path d="M34 158 H324" stroke="#536983"/>' +
      '<path d="M34 158 L' + end + ' 111.6 V158Z" fill="#bbddd2"/>' +
      '<path d="M34 158 L' + end + ' 111.6" stroke="#175850" stroke-width="4"/>' +
      '<path d="M34 158 L150 111.6" stroke="#94341f" stroke-dasharray="5 4" stroke-width="2.6"/>' +
      marks + '<g fill="#213d48" font-size="13.5" stroke="#fffdf5" stroke-width="4" paint-order="stroke fill">' +
      '<text x="12" y="14" text-anchor="start">Map view · 20 m per rise</text>' +
      '<text x="12" y="101" text-anchor="start">Side view</text>' +
      '<text x="339" y="101" text-anchor="end" fill="#8c321f">Dashed = original slope</text>' +
      '<text x="34" y="178">Start</text><text x="' + end + '" y="178">' + run + ' m</text></g></svg>' +
      '<div class="geo-readout" aria-live="polite"><div class="geo-section">Map distance</div>' +
      '<strong class="geo-value">' + run + ' m</strong><p>Each gap is ' + gap + ' m across. The climb stays at 80 m.</p></div></div>' +
      '<div class="geo-controls" role="group" aria-label="Set map distance in metres">' +
      [100,200,300,400,500].map(n => button('run',n,String(n),n===run)).join('') + '</div></div>';
  }

  register('geography', {
    steps: [
      {
        title: 'Which path is steeper?',
        instruction: 'A contour line joins places at the same height. In this imaginary Hajar valley, select the path that gains height more quickly over the ground.',
        hint: 'Both paths climb 80 m. Which one does it in less distance across the map?',
        help: 'Path A gains 20 m every 100 m across the map. Path B gains the same height in only 50 m. Closer contours mean a steeper slope here.',
        render: s => compare(valley,'path',s),
        setup: bind,
        check(s) {
          if (s.path === 1) return {ok:true, message:'B climbs the same 80 m in half the map distance. Its contours are closer together.'};
          return {ok:false, message:s.path === 0 ? 'A has the longer climb across the map. Compare how quickly the two paths gain their first 20 m.' : 'Select a path to see its side view. Choose the one that rises faster.'};
        }
      },
      {
        title: 'Can you make the slope half as steep?',
        instruction: 'The original path rises 80 m over 200 m of map distance. Change the map distance in metres to make the slope half as steep.',
        hint: 'Keep the rise fixed. To make the slope gentler, spread the contour lines further apart.',
        help: 'The original gaps are 50 m wide. Halving the steepness means doubling each of the four gaps to 100 m.',
        render: slope,
        setup: bind,
        check(s) {
          const run = distance(s);
          if (run === 400) return {ok:true,message:'You doubled the map distance and kept the same rise. The slope is now half as steep. Each contour gap is twice as wide.'};
          if (run <= 200) return {ok:false,message:'The path needs more space for the same climb. Choose a distance greater than 200 m.'};
          return {ok:false,message:run === 300 ? 'It is gentler now. Double the original 200 m distance to halve the steepness.' : 'That spreads the lines a little too far. Aim for twice the original 200 m.'};
        }
      },
      {
        title: 'Which path is steeper on this new map?',
        instruction: 'Both paths start at 400 m, but one finishes higher. Compare the contour gaps before you decide.',
        hint: 'Look at the map distance between neighbouring dots. Each gap represents a 20 m climb.',
        help: 'A has six gaps over 300 m. B has four gaps over 200 m. Divide each map distance by its number of gaps.',
        render: s => compare(pass,'summit',s),
        setup: bind,
        check(s) {
          if (s.summit === 2) return {ok:true,message:'Both rise 20 m every 50 m across the map. A reaches a higher point because it continues further at the same steepness.'};
          if (s.summit === 0) return {ok:false,message:'A does reach higher. Compare how far each path goes to gain just the first 20 m.'};
          return {ok:false,message:s.summit === 1 ? 'B is shorter, but also climbs less. Compare one contour gap on B with one on A.' : 'Select a path or choose “Equally steep”.'};
        }
      }
    ],
    reviews: [
      {question:'Two roads climb 60 m. West covers 300 m across the map and East covers 600 m. Which is steeper?', options:['West','East','They are equally steep'], correct:0, why:'West gains the same height in half the horizontal distance.'},
      {question:'On a map with a 10 m contour interval, where is the gentlest slope?', options:['Where lines almost touch','Where the highest line is','Where the lines are furthest apart'], correct:2, why:'A wider gap spreads each 10 m climb over more horizontal distance.'},
      {question:'A ramp rises 1 m over 5 m horizontally. Another rises 2 m over 10 m horizontally. Compare their steepness.', options:['The second is steeper','They are equally steep','The first is steeper'], correct:1, why:'Both ramps rise 1 m for every 5 m of horizontal distance.'}
    ],
    souvenir:'A Hajar valley contour map',
    recap:'For equal changes in height on the same map, closer contour lines mean a steeper slope.',
    takeaway(s) { return 'I spread an 80 m climb over ' + distance(s) + ' m on the map to halve the steepness.'; }
  });
})();
