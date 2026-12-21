// These are the stable topic IDs assigned in build.py. A studio link appears
// only when the worked example demonstrates a skill needed for that question.
// An optional string after the studio ID gives search terms for that card.
const topicLinks=(()=>{
 const pairs=new Map([
  ['mathematics-60a52556f912',['algebra-grouping']], // Arithmetic with negative numbers
  ['mathematics-703893250f20',['algebra-grouping']], // Order of operations and inverses
  ['mathematics-0e0caa30a028',['algebra-indices']], // Index laws and negative powers
  ['mathematics-e131d3d8710a',['survey-speed']], // Compound units, speed and density
  ['mathematics-8f488f115bfa',['algebra-negative']], // Expressions, coefficients and substitution
  ['mathematics-eaf3fdd0eeba',['algebra-terms']], // Collect like terms
  ['mathematics-955c6d69a60d',['algebra-area']], // Expand and factorise
  ['mathematics-dc2a35fbae11',['algebra-formulas']], // Solve a linear equation
  ['mathematics-37fbab7a4ffe',['algebra-formulas']], // Rearrange a formula
  ['mathematics-8427d1e1715f',['algebra-table']], // Linear functions and gradient
  ['mathematics-a67fddfcebbc',['harbour-graph']], // Interpret a journey graph

  ['physics-f44968faddc7',['harbour-graph']], // Speed and journey graphs
  ['physics-adb35b0af93f',['rover-forces']], // Resultant force
  ['physics-f076cd5c8ce7',['rover-forces']], // Friction and drag

  ['chemistry-db146600a6c3',['particle-lens']], // Atoms, elements and symbols
  ['chemistry-9129f3151940',['formula-reader']], // Compounds and chemical formulae
  ['chemistry-72bc85edf12d',['particle-lens']], // Pure substances and mixtures
  ['chemistry-9d2c2a5e28c2',['element-map']], // Groups, periods and predictions

  ['biology-ccb31fdeb0fa',['life-signs']], // Recognising life
  ['biology-f7079ab511bb',['species-key']], // Species and identification keys
  ['biology-c01db8e5cf56',['virus-evidence']], // Viruses and cells

  ['english-a78630a8aa93',['english-redraft']], // Infer from evidence
  ['english-d89318da783d',['english-images']], // Setting and atmosphere
  ['english-a6d192158bcc',['english-images']], // Metaphor, simile and personification
  ['english-1f9b037f6e14',['english-focus']], // Descriptive writing with precise verbs
  ['english-7533d08376d6',['english-redraft']], // Build an analytical paragraph
  ['english-6c871d2cfc7f',['english-clauses']], // Draft, edit and proofread
  ['english-30049d103cc3',['english-clauses']], // Phrases, clauses and sentence structure
  ['english-8cfb258a45f0',['english-clauses']], // Tense and subject–verb agreement
  ['english-eaedcfd207d9',['english-apostrophes']], // Spelling and possessive apostrophes

  ['geography-8064ed2adc13',['urban-share']], // Urbanisation and services
  ['geography-233bb1c331dd',['services-city']], // Communities and shared places

  ['history-74cc32f856b9',['polo-record']], // Primary sources and later accounts
  ['history-15b89fecb31b',['polo-record']], // Purpose, audience and trust
  ['history-3394c641506e',['polo-record']], // Evidence and interpretation

  ['ict-8a89743addc7',['ict-formulas','excel spreadsheet multiply multiplication product formula']], // Cell references and formulas
  ['ict-f7abc4bfc6f7',['ict-functions','excel spreadsheet sum addition total average mean min max minimum maximum']], // Functions and ranges
  ['ict-69faadd7c8ea',['ict-copy','excel spreadsheet formula copy fill down relative absolute references']], // Copying formulas and fixed cells
  ['ict-8438aca14d08',['ict-charts','excel spreadsheet chart graph bar column line']], // Charts and what-if models
  ['ict-623e84fbc07b',['ict-files','file management']], // Files, folders and versions
  ['ict-904155fa0dc8',['ict-design','powerpoint presentations']], // Documents, slides and accessibility
  ['ict-28111aa20b13',['ict-design','powerpoint presentations']], // Combining tools and crediting work

  ['arabic-053206e57324',['ar-evidence']], // Reading for inference
  ['arabic-c51d638709c1',['ar-clock']], // School and timetables
  ['arabic-4dcdf104b2f1',['ar-describe']], // Gender and adjectives

  ['more-81c01f0af98d',['art-collage']], // Make an object stand out
  ['more-ae3a9cf09432',['art-viewfinder']], // Observational drawing
  ['more-af4a41208a13',['drama-mime']], // Block a scene
 ]);
 return {
  studio:t=>pairs.get(t?.id)?.[0]||'',
  terms:t=>[t?.subject==='ict'?'computing':'',pairs.get(t?.id)?.[1]].filter(Boolean).join(' ')
 };
})();
