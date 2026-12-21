// A reviewed subset, independent from the wider curriculum bank.
// Only documented themes belong here. IDs remain stable across saved profiles.
const term=(()=>{
 const order={
  mathematics:'algebra-notation algebra-terms algebra-products algebra-indices algebra-negative algebra-grouping algebra-formulas algebra-area algebra-table algebra-compare',
  physics:'rover-forces flight-forces turning-forces survey-speed harbour-graph',
  chemistry:'element-map particle-lens formula-reader substance-change',
  biology:'life-signs virus-evidence species-clues',
  english:'english-focus english-images english-clauses english-apostrophes english-redraft',
  geography:'crossing-town urban-share megacity-growth services-city green-city',
  history:'silk-relay polo-record invention-film voyage-evidence',
  ict:'ict-cells ict-formulas ict-functions ict-charts ict-if ict-lookup',
  art:'art-viewfinder art-collage art-gallery art-research',
  drama:'drama-mime drama-film drama-placards drama-rehearsal'
 };
 const lines={
  mathematics:'Simplify expressions and substitute values. Keep track of signs, brackets and powers.',
  physics:'Compare forces, calculate speed and interpret a distance–time graph.',
  chemistry:'Read the periodic table and use particle diagrams to explain what substances contain.',
  biology:'Use evidence to decide what is living and how to group organisms.',
  english:'Practise the writing skills from War Horse with original scenes. Improve a first draft.',
  geography:'Explain how cities grow and use evidence to compare living conditions.',
  history:'Follow trade and travel, check a source and explain an invention.',
  ict:'Use the same basic formulas in Excel and Google Sheets.',
  art:'Observe one object from several viewpoints and make a Cubist composition.',
  drama:'Show the audience what happens in a scene without spoken dialogue.',
  arabic:'Choose language practice to suit your level. Check your class reading list for test topics.'
 };
 const ids=g=>g==='all'?Object.values(order).join(' ').split(' '):(order[g]||'').split(' ').filter(Boolean);
 const includes=s=>ids(s.subject).includes(s.id);
 const pool=g=>ids(g).map(id=>studioPacks.find(s=>s.id===id)).filter(Boolean);
 // The class plan lists IF and lookup after its spreadsheet check.
 const review=g=>pool(g).filter(s=>!['ict-if','ict-lookup'].includes(s.id));
 const title=g=>g==='ict'?'Term 1 · Spreadsheets':g==='arabic'?'Extra Arabic practice':'Term 1 · Class topics';
 const download=()=>'<a class="textbtn term-file" href="'+workbookUrl+'" download="Year7-Spreadsheets.xlsx">Excel practice workbook (.xlsx) ↓</a>';
 function cover(g){
  if(g.id!=='ict')return art[g.image];
  const row=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="'+c+'"/>';
  const bars=[3,9,6,0].map((n,i)=>row(112+20*i,123-7*n,14,n*7,i===1?'#fbac50':'#48a992')).join('');
  const grid=[0,1,2,3].map((n,i)=>row(57,52+i*19,45,16,i%2?'#d3e6de':'#a5d1bd')+row(65,58+i*19,[16,30,21,7][i],4,'#307064')).join('');
  return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180">'+
    row(0,0,240,180,'#175952')+row(43,24,160,120,'#e8f1ec')+row(43,24,160,17,'#96dcbf')+grid+bars+
    '<path d="M109 123h81" stroke="#143848" stroke-width="3"/><circle cx="54" cy="32" r="3" fill="#175952"/></svg>');
 }
 return {cover,pool,review,includes,title,download,lines};
})();
