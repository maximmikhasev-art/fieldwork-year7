// All illustrations are original studies. The art examples show techniques,
// and are not intended as reproductions of the artists' works.
;(()=>{
 const ink='#1c3040',ivory='#fff2cf',gold='#f4bd58',red='#df533a',sea='#288379';
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const group=(x,y,s,body,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${body}</g>`;
 const shape=(c,d,edge='none',w=2)=>`<path fill="${c}" stroke="${edge}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" d="${d}"/>`;
 const line=(c,d,w=2)=>shape('none',d,c,w);
 const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const oval=(x,y,a,b,c,stroke='none',width=2)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${stroke}" stroke-width="${width}"/>`;
 const text=(x,y,c,t,size=16)=>`<text fill="${c}" x="${x}" y="${y}" font-size="${size}" font-weight="bold" text-anchor="middle">${t}</text>`;
 const plate=(body,note,h=202)=>`<svg viewBox="0 0 400 ${h}" aria-hidden="true" style="width:100%;display:block;border-radius:12px">${body}</svg><p>${note}</p>`;
 const control=(label,...choices)=>({label,choices});
 // Each prompt has its own worked reasoning, and varies even if pupils
 // revisit only one studio for several rounds.
 const questions=rows=>n=>{
   const [q,good,a,b,hint,why]=rows[n%rows.length];
   return {q,options:[good,a,b],answer:0,hint,why};
 };
 const stripe=(c,x)=>line(c,`M${x} 0v200`,1);
 const shades=`<defs><linearGradient id="art-glaze"><stop stop-color="#084a53"/><stop offset=".36" stop-color="#52c3ad"/><stop offset="1" stop-color="#107382"/></linearGradient><linearGradient id="art-tea"><stop stop-color="#4c261b"/><stop offset="1" stop-color="#ad5625"/></linearGradient></defs>`;
 const glaze='url(#art-glaze)';
 function vessel(kind,top,guide){
  const cup=kind===0;
  let body;
  if(top){
   body=(cup?line(ink,'M47 -17C100 -28 100 28 47 17',14)+line('#5aa690','M47 -17C100 -28 100 28 47 17',9):'')+
     oval(0,0,56,56,glaze,ink)+oval(0,0,50,50,cup?ivory:'#6dc9a9')+
     (cup?oval(0,0,42,42,'url(#art-tea)')+line('#ffb674','M-30 -18Q-20 -36 4 -34',3):
      oval(0,0,24,24,ivory,ink)+oval(0,0,17,17,ink))+
     (guide?line('#fff8c0','M-62 0H62M0 -62V62',1.4)+oval(0,0,56,56,'none',gold,3):'');
  }else{
   const edge=cup?'M-56 -41L-40 46Q0 59 40 46L56 -41Z':'M-18 -65V-28Q-48 -17 -48 4V54Q0 65 48 54V4Q48 -17 18 -28V-65Z';
   body=(cup?line(ink,'M48 -24Q89 -37 78 2Q72 27 41 24',16)+line('#54b6a9','M48 -24Q89 -37 78 2Q72 27 41 24',11):'')+
    shape(glaze,edge,ink)+
    (cup?shape(ivory,'M-52 -24Q0 -12 52 -24L50 -12Q0 1 -50 -12Z')+
      line(gold,'M-42 36Q0 46 42 36',4)+oval(0,-41,56,9,ivory,ink)+oval(0,-40,45,5,'#87452c'):
      line(gold,'M-48 18Q0 26 48 18M-48 26Q0 34 48 26',6)+oval(0,-65,18,5,ivory,ink)+oval(0,-65,12,2,ink))+
    (guide?line('#ffdf73',cup?'M-56 -41H56L40 46H-40L-56 -41L40 46M56 -41L-40 46':'M-18 -65H18V-28H-18ZM-18 -28L-48 4H48L18 -28M-48 4V54H48V4',3):'');
  }
  return body;
 }
 studioPacks.push({
  id:'art-viewfinder',subject:'art',title:'One object, two views',goal:'Spot what changes when you look down on a familiar object.',
  controls:[control('Object','Cup','Bottle'),control('View','Front','Above','Compare'),control('Drawing guide','Off','On')],
  model([kind,view,g]){
   const study=(x,top,scale)=>group(x,92,scale,
    oval(13,top?10:kind?60:49,62,top?55:10,'#a85f46')+vessel(kind,top,g));
   const two=view===2;
   const bg=box(0,0,400,202,'#f4d796')+shape('#d38b62','M0 126L400 110V202H0Z')+
    repeat(8,i=>stripe('#f6dfac',i*57))+(two?line(ink,'M200 0V202',2):'');
   const caption=(x,t)=>box(x-52,166,104,27,ink,7)+text(x,185,ivory,t);
   return plate(shades+bg+(two?study(92,false,1)+study(292,true,1)+caption(100,'Front')+caption(300,'Above'):
    study(192,view===1,1.14)+caption(200,view?'Above':'Front')),
    [ ['A shallow oval shows the rim. The handle sticks out on the right.','The neck is narrow. The bottle widens towards its base.'],
      ['The opening is circular. The handle still sticks out on the right.','A small circular opening sits inside a much larger circle.'],
      ['The same rim looks oval from slightly above the front and round from directly above.','Height stands out from the front. The view from above shows the width of the shoulders.'] ][view][kind]+
    (g?' Trace the gold guides with your eyes. Which lines belong to the object and which help you draw it?':' Turn on the guide to find simpler shapes.'));
  },
  steps:[['Fix a starting point','Set a cup on a table with its handle on the right. Look from just above rim level. Lightly draw an oval for the rim.'],
    ['Compare widths','Draw a shorter line below the oval for a narrow base. Join the sides. Add a loop just outside the right edge.'],
    ['Look down','Look straight down at the same cup. Draw a large circle and a smaller circle inside it. Place the handle on the same side.'],
    ['Check your evidence','Cover the handles. Which view shows the height? Which shows the opening most clearly? Label one change.']],
  make:questions([
   ['Which view shows the full circular rim of an upright cup?','Directly above','At table level','From underneath','Imagine looking into the drink.','From directly above you look straight at the opening, so the circular rim looks round.'],
   ['The top of a round tin looks like a narrow oval. Where are you looking from?','Just above the side','Directly above','Directly below','Can you see the top surface and the side together?','A tilted view makes a circular lid appear oval.'],
   ['Which drawing helps you compare the heights of two bottles on the same shelf?','Front view','Top view','View of the bases','Look for the view that shows the whole neck.','From the front the shelf gives a common baseline, so you can compare both heights.'],
   ['A straight-sided jar has a smaller round mouth centred on a round shoulder. What is its simplest top view?','A circle inside a larger circle','Two rectangles side by side','One long triangle','Picture a camera over the mouth.','The outer circle shows the shoulder. The smaller one marks the opening.'],
   ['A pot has a wide rim and a narrower foot. Which shape helps you block in the front?','A trapezium wider at the top','A square','A single circle','Compare the top edge with the bottom edge.','The two parallel edges are different lengths. The sides slope in towards the foot.'],
   ['You draw a cup from above. Which detail could distinguish it from a bowl of the same size?','A loop at the side','A smaller circle inside','A shadow below','Look outside the rim.','A side handle is a useful identifying clue. Both objects could have a circular rim and a shadow.'],
   ['How could you check what changes only because of viewpoint?','Keep the cup still and move your eye','Change the cup and the lighting','Replace the cup with a bottle','Change one thing at a time.','Keeping the object and light fixed makes the change in viewing angle easier to see.']
  ]),
  apply:'Draw the same object twice, first from the front and then from directly above. Label the part whose shape seems to change most.',
  criteria:['I kept one object throughout.','I showed two different angles.','I named a change in shape.']
 });
 const palettes=[[red,sea,gold,ivory],['#4e4689','#146e98','#88cbd7','#f2eee1'],['#9e3925','#db7a36','#eacc6c','#fff2d0']];
 function collage([cuts,position,palette,size]){
  const [a,b,c,d]=palettes[palette];
  const wall=box(0,0,400,202,d)+shape(c,'M0 0H134L60 202H0Z')+shape(a,'M340 0H400V202H205Z')+
   shape(ink,'M0 202L400 130V202Z')+line(ink,'M242 0L109 202M0 67L400 20',1.5);
  const outline=cuts?shape(a,'M-70 -65L64 -57L45 64L-52 59Z',ink,3)+shape(c,'M-70 -65L8 -6L-52 59Z',ink)+
   shape(b,'M64 -57L8 -6L45 64Z',ink)+shape(d,'M-52 59L45 64L8 -6Z',ink)+
   (cuts===2?shape(ink,'M-52 59L8 -6L-9 63Z')+shape(c,'M64 -57L8 -6L22 -63Z',ink)+
     repeat(6,i=>line(d,`M${23+i*5} ${-11+i*3}l-8 13`,1.6)):''):
   shape(b,'M-68 -61H63L45 61H-51Z',ink,3)+line(d,'M-59 -27L57 -27',8);
  const face=group(position===0?108:172,105,1,line(ink,'M53 -40C110 -60 104 44 46 29',18)+line(d,'M53 -40C110 -60 104 44 46 29',11)+outline+oval(-2,-61,65,9,d,ink,3),position?12:0);
  const rim=group([286,224,212][position],[104,74,94][position],[.78,1.17][size],line(ink,'M51 -12h24v35H50',10)+
   oval(0,0,55,55,d,ink,3)+oval(0,0,42,42,a,ink,3)+shape(b,'M0 0L-36 -22A42 42 0 0 1 36 -22Z',ink)+
   line(ink,'M-55 0H55M0 -55V55',1.6),position===0?0:-26);
  return plate(wall+(position===2?rim+face:face+rim),
    ['The two views sit apart. Try laying one over the other.','The round opening covers part of the cup. The handle is still a clue.','The front hides part of the opening. Its exposed arc suggests a circle behind the cup.'][position]+
    (cuts?' Look for angular pieces that still fit together.':' Split the front into fragments next.'));
 }
 studioPacks.push({
  id:'art-collage',subject:'art',title:'Cut, turn and layer',goal:'Build a Cubist composition from two views of a cup.',
  controls:[control('Front shape','Whole','Four pieces','More pieces'),control('Overlap','Apart','Rim on top','Rim behind'),control('Palette','Harbour','Moonlight','Clay'),control('Rim size','Small','Large')],
  model:collage,
  steps:[['Keep two clues','Take the handle from your front sketch and the circular rim from above. These shapes can still suggest a cup.'],
   ['Fragment the body','Draw two corner-to-corner lines across the front. They split it into four triangles. This breaking up is fragmentation.'],
   ['Change the layers','Enlarge the rim and turn it over one triangle. Erase the hidden edge to show which piece lies in front.'],
   ['Choose a palette','Repeat three colours across different fragments. Try one bright area against a dark shape to draw the eye there.']],
  make:questions([
   ['A bottle is divided into five angular pieces. Which process is this?','Fragmentation','Shading','Blending','Think about what happened to the outline.','Fragmentation breaks a recognisable form into smaller shapes.'],
   ['A round rim hides a triangle’s tip. Which piece appears closer?','The rim','The triangle','Neither can be in front','Find the uninterrupted edge.','The rim covers the triangle. Overlap gives us a clue to the order of the layers.'],
   ['A drawing shows a guitar from the front and its side at once. What has the artist combined?','Viewpoints','Only colours','Only shadows','Where would you stand to see each part?','A different direction of looking gives another viewpoint, even when the object is the same.'],
   ['Which change alters the relative scale of a handle?','Double its size beside the same cup','Change blue to green','Move it left without resizing','Scale compares sizes.','Doubling the handle while leaving the cup unchanged makes the handle look larger in relation to the cup.'],
   ['Which edit would make a stack of separate cut-outs overlap?','Move a piece partly across another','Give each a new colour','Increase the gaps','Watch the edges.','A partial overlap hides one edge and lets both shapes remain visible.'],
   ['How can a fragmented drawing still suggest a violin?','Keep the curve of its body and a few strings','Hide every identifying feature','Use a title as the only clue','Look for recognisable visual evidence.','Curves and strings carry useful information even if other parts have changed shape.'],
   ['A pupil says a painting must be Cubist because it uses three colours. Which evidence is stronger?','A front and side view joined in angular planes','A bright red background','A realistic shadow','Look for a change in how the object is seen.','The number of colours is a design choice. Fragmented views give stronger evidence for a Cubist approach.'],
   ['You want a tiny yellow piece to stand out. Which background gives a strong light–dark contrast?','Deep navy','Pale cream','Light yellow','Compare how light each colour appears.','A light shape against a dark field has a strong contrast in value.']
  ]),
  apply:'Make a small composition from two views of a cup or bottle. Use three colours, overlap at least two shapes and change one size. Explain which two views you joined.',
  criteria:['Both viewpoints leave a visible clue.','I split and overlapped shapes.','I used at least three colours.','I can explain one design choice.']
 });
 function gallery([object,style,clue]){
  const faceted=style===1;
  const room=box(0,0,400,202,ivory)+box(0,140,400,62,sea)+
   (faceted?shape('#df985b','M0 0H80L180 202H0ZM400 0L290 202H400Z')+
    line(ink,'M70 202L320 0M118 0L267 202M0 55L400 162',2):oval(285,42,25,25,gold));
  const roof=faceted?'M-53 -12L21 -55L47 -18L24 -5Z':'M-50 -12L0 -51L50 -12Z';
  const front=faceted?'M-45 -13L35 -24L24 48L-46 36Z':'M-44 -12H44V42H-44Z';
  const house=(x,y,s,c,r)=>group(x,y,s,
   shape(c,front,ink,2)+shape(red,roof,ink,2)+
   (faceted?shape('#487582','M24 48L35 -24L66 -35L53 20Z',ink)+shape(gold,'M-45 -12L-28 -32L35 -24Z',ink):'')+
   box(-14,8,19,33,ink)+box(11,-4,13,15,ink),r);
  const village=house(104,96,.9,ivory,faceted?-15:0)+house(263,75,1.28,gold,faceted?12:0)+house(178,128,1.15,ivory,0);
  const guitar=group(209,96,1,
   shape('#cc743c','M0 -25C-60 -77 -77 -21 -54 -3C-30 19 -101 14 -80 59C-62 98 28 86 21 46C15 3 -2 15 14 -10Z',ink,3)+
   (faceted?shape(gold,'M-86 43L-46 -17L26 66Z',ink)+shape(sea,'M-17 -44L34 34L-72 48Z',ink)+shape(red,'M-68 -27L32 -10L-23 4Z',ink):'')+
   box(-19,-141,24,154,ink)+box(-25,-154,36,35,'#83452f',4)+
   oval(-7,17,22,22,ivory,ink)+oval(-7,17,16,16,ink)+box(-32,50,49,9,ink)+
   repeat(5,i=>line(ivory,`M${i*4-15} -136V51`,1)),56);
  const mark=clue?oval(object?211:167,object?111:85,object?59:79,object?57:43,'none','white',6)+
    oval(object?211:167,object?111:85,object?59:79,object?57:43,'none',ink,2):'';
  const observation=object?['The parallel strings cross a dark circle.','The strings cross a circle and tilted planes of colour.']:
   ['The roofs have triangular fronts and the walls stand upright.','I see tilted walls and roofs that cut across each other.'];
  const effect=object?['Those strings help me recognise a musical instrument.','The angled pieces give the instrument a sense of movement.']:
   ['The repeated upright edges make the village feel steady.','The angles make the buildings seem crowded together.'];
  return plate(room+(object?guitar:village)+mark,'<b>Original study.</b> '+observation[style]+(clue?' '+effect[style]+' What would you say?':' Choose “Interpret” to see one possible reading.'));
 }
 studioPacks.push({
  id:'art-gallery',subject:'art',title:'Think like a curator',goal:'Use visual evidence to explain an interpretation.',
  controls:[control('Study','Village','Guitar'),control('Design','Single view','Fragmented'),control('Look again','Observe','Interpret')],
  model:gallery,
  steps:[['Locate the movement','Cubism developed in France around 1907. Two key artists were Pablo Picasso, a Spanish artist (1881–1973), and Georges Braque, a French artist (1882–1963).'],
   ['Record what you see','In the fragmented guitar study, five pale lines cross blocks of colour. Anyone looking can check that observation.'],
   ['Suggest an effect','I think the tilted shapes suggest movement because their edges point in several directions. Another viewer may see it differently.'],
   ['Compare two works','For a research page, find two works by one artist in a museum collection. Record artist, title, year and source. Compare a specific feature in each.']],
  make:questions([
   ['Which label is accurate for Pablo Picasso?','Spanish artist, 1881–1973','French artist, 1882–1963','Spanish artist, 1907–1921','An artist’s lifetime is longer than the early years of the movement.','Picasso was Spanish. His lifetime ran from 1881 to 1973.'],
   ['Which artist helped Picasso develop Cubism?','Georges Braque','Claude Monet','Vincent van Gogh','Look for the French artist born in 1882.','Georges Braque and Pablo Picasso developed Cubism in France.'],
   ['Where and roughly when did Cubism begin?','France, around 1907','France, around 1707','Spain, around 1973','Think about the first years of the 20th century.','The movement took shape in France in the early 1900s, around 1907.'],
   ['Which is a checkable observation?','Three triangles touch the rim.','The cup feels lonely.','The painter wanted silence.','Which statement could another viewer check by counting?','The triangles are visible. Feelings and intentions are interpretations.'],
   ['Which interpretation gives a visual reason?','The sloping walls make the town look unsteady.','The painting is amazing.','It looks good to me.','Look for a feature and the effect it creates.','The slope is visible evidence. Feeling unsteady is the viewer’s reading of that evidence.'],
   ['Which note directly compares two works?','Both use circles, but only one repeats them along the edge.','One is on my favourite page.','The first picture has circles.','Look for information about both works.','The comparison identifies a shared shape and one difference in its placement.'],
   ['Which record would help a reader locate the work again?','Artist, title, date and museum source','Only the colours','Your rating out of ten','Imagine searching the collection.','The maker, title and date identify the piece. The museum tells a reader where to check.']
  ]),
  apply:'Plan a Picasso sketchbook page. Give his nationality, dates and a short definition of Cubism. Use two works from your class resources or a museum collection. Add a thumbnail or source for each, an observation and a comparison.',
  criteria:['My dates and artist match.','I gave two titles and sources.','I explained a visible feature in each.','I compared the works.']
 });

 // A miniature silent stage, with articulated hands, gait and eye-lines.
 const stage=(night=false)=>box(0,0,400,202,night?'#24354c':'#b2d6d3')+
   oval(297,54,29,29,night?ivory:gold)+shape(night?'#38526b':'#7da8ad','M0 85L92 42L173 96L267 66L400 104V154H0Z')+
   box(0,115,400,36,night?'#416681':'#488c95')+repeat(8,i=>line('#b4dddb',`M${i*50} ${121+i%3*7}h31`,2))+
   box(0,151,400,51,'#e1ac73')+repeat(9,i=>line('#a96b44',`M${56*i-22} 202L${50*i} 151`))+
   line('#724931','M0 151H400M0 177H400')+
   shape('#803342','M0 0H57Q54 74 19 101L37 202H0ZM400 0H343Q346 74 381 101L363 202H400Z')+
   line('#bb5561','M12 0Q18 60 7 103L15 200M388 0Q382 60 393 103L385 200',5);
 const actor=(x,y,s,coat,pose,flip=false)=>{
   // 0 stands, 1 holds, 2 startled, 3 pursues, 4 pulls.
   const lean=[0,0,-14,15,-18][pose],startled=pose===2;
   const legs=['M-5 -28L-8 -1H0M7 -28L11 -1H20','M-5 -28L-11 -1H-2M7 -28L11 -1H20','M-5 -28L-21 -1H-11M7 -28L11 -1H20','M-5 -28L-13 -11L-35 -21V-14M5 -28L26 -24L31 -3H40','M-5 -28L-21 -19L-15 -1H-5M5 -28L29 -1H38'][pose];
   const hands=[[-18,-6,18,-6],[27,-19,27,-33],[-36,-62,36,-69],[-28,-7,37,-53],[42,-27,45,-15]][pose];
   const skin='#eaa774';
   const limbs=repeat(2,i=>{
    const [a,b]=hands.slice(i*2,i*2+2),route=`M${i?10:-10} -31L${i?a-4:a-8} ${b>-32?-18:-36}L${a} ${b}`;
    return line(ink,route,10)+line(coat,route,7)+oval(a,b,5,5,skin,ink,1.3);
   });
   const head=oval(0,-55,15,17,skin,ink)+shape(ink,'M-15 -53L-12 -65L4 -69L-4 -63L-10 -52Z')+
    box(-21,-70,43,5,ink,2)+box(-13,-82,24,13,ink,3)+box(-13,-74,24,4,gold)+
    repeat(2,i=>oval(1+9*i,-57,3,startled?5:3,ivory)+oval(2+9*i,-57,1.6,2,ink))+
    (startled?oval(6,-46,4,5,ink):line(ink,pose===4?'M4 -46Q8 -51 11 -46':'M3 -48Q7 -44 11 -49',1.8));
   return group(x,y,s,`<g transform="scale(${flip?-1:1} 1)">`+line(ink,legs,8)+
    group(0,-25,1,shape(coat,'M-12 -36H11L17 0H-17Z',ink)+head+limbs+
     shape(ivory,'M-4 -36L8 -35L2 -21Z')+oval(1,-13,1.8,1.8,ink),lean)+'</g>');
 };
 function camera([pose,prop,spacing]){
  const y=prop?98:119;
  const ghost=prop?box(0,-19,42,38,'#fcce6c',3)+line(ink,'M0 -19H42V19H0ZM21 -19V19M0 0H42'):
    oval(16,0,14,14,ivory,ink);
  return plate(stage()+oval(135,172,55,6,'#be855c')+actor(135,171,1.26,red,pose?4:1)+
    actor([303,247][spacing],170,1.06,sea,spacing?2:0,true)+
    '<g opacity=".76">'+group(pose?181:169,pose?103:107,prop?1:.6,ghost)+'</g>'+
    box(86,10,228,26,ink,6)+text(200,28,ivory,pose?'Lean and pull':'Hold still',15),
    (pose?'The performer leans back and braces one leg.':'The performer stands upright with elbows bent.')+
    (prop?' The parcel looks larger than the ball.':' Watch the small object between the hands.')+
    (spacing?' The partner moves closer and reacts. How does the focus change?':' The partner waits at a distance. Mime the action without a real prop.'));
 }
 studioPacks.push({
  id:'drama-mime',subject:'drama',title:'Make an invisible object real',goal:'Use your body to show weight, size and a partner’s reaction.',
  controls:[control('Posture','Upright','Braced'),control('Imagined prop','Ball','Parcel'),control('Partner','Wait further back','Move closer and react')],
  model:camera,
  steps:[['Choose a role','Try a proud courier who believes every delivery is easy. Walk with a tall posture, then stop at an imaginary parcel.'],
   ['Fix the object','Decide how wide the parcel is. Place both hands at its edges. Keep that gap and keep the corners at a fixed height while it rests on the floor.'],
   ['Show resistance','Use the braced pose. Bend your knees a little and slow the lift. Mime all the weight with empty hands. Freeze before your surprised reaction.'],
   ['Use PIGES','P covers pace, posture, pause and proxemics (distance between actors). I is interaction. G covers gesture and gait (how you walk). E is expression. S is space.'],
   ['Test the effect','Ask a partner what looked heavy or light. Working alone? Draw your poses before and after the lift. Can you tell which is which?']],
  make:questions([
   ['The imaginary parcel changes size as an actor turns. What would improve the mime?','Keep the same gap between the hands','Walk faster','Face the back wall','Track both edges of the object.','A fixed hand gap preserves the width as the performer turns.'],
   ['A courier takes tiny, springy steps. Which physical skill describes this walk?','Gait','Projection','Accent','Look for the term about walking.','Gait is how someone walks. An accent and projection involve the voice.'],
   ['One actor moves from far away to an arm’s length from another. What changes?','Proxemics','Pitch','The printed words on a placard','Compare the distance between the pair.','Proxemics describes how the distance between performers communicates relationships.'],
   ['How could you show a suddenly heavy parcel without speaking?','Brace your knees and slow the lift','Announce its weight','Swing a real weight across the stage','Make the effort visible and keep the action safe.','A change of posture and pace gives a visible sign of resistance. Mime it with empty hands.'],
   ['An actor points to a mark on the floor. Which PIGES skill describes the hand action?','Gesture','Gait','Pace','Think about which part of the body is signalling.','A purposeful hand movement is a gesture. Gait describes a walk and pace describes speed.'],
   ['A proud courier becomes worried. What keeps the same character recognisable?','Keep the signature hat adjustment but make it hesitant','Copy the other character’s whole walk','Explain the change aloud','Find one action that belongs to this role.','Repeating a familiar gesture keeps the role clear. Changing its speed shows a new emotion.'],
   ['The director asks for a silent response to the delivery. Which choice uses interaction?','Watch the courier, then mirror the surprised pose','Practise a louder line','Change a costume offstage','One actor must respond to another.','Matching the courier’s visible reaction connects the two performances.']
  ]),
  apply:'Choose a courier, customer or helper. Show a light delivery and then a heavy one with empty hands. Sketch two poses and explain which PIGES choice changed the audience’s expectation.',
  criteria:['My hands keep the object’s size consistent.','I change posture or pace.','My role remains clear.','The action is silent and safe.']
 });
 const beats=['Opening','Problem','Complication','Build-up','Climax','Ending'];
 const objects=['kite','balloon'];
 const places=[[185,102],[194,72],[239,39],[295,66],[320,43],[167,35]];
 const actors=[[135,310],[137,290],[126,281],[163,243],[124,261],[119,281]];
 const poses=[[1,0],[2,0],[4,2],[3,3],[2,2],[0,1]];
 const descriptions=[
  'The courier proudly offers a parcel. The helper watches.',
  'The lid lifts and the surprise escapes.',
  'The courier grabs an imaginary string. The helper looks up.',
  'Both follow the runaway prop in separate lanes.',
  'The prop seems to vanish. Both look in the wrong direction.',
  'The surprise appears above the courier’s hat. The helper reaches towards the courier.'
 ];
 const methods=['A confident pose. Hold tableau 1.','A tiny movement, then a large reaction.','Precise mime. Hold tableau 2.','A chase in place with a change of pace.','A silent pause. Hold tableau 3.','A delayed reaction to reveal the joke.'];
 const prop=(type,x,y,sz)=>group(x,y,sz,
    (type?oval(0,0,17,22,red,ink,2)+shape(red,'M0 20L-4 26H5Z',ink):
     shape(gold,'M0 -22L20 -3L0 25L-20 -3Z',ink)+shape(red,'M0 -22L20 -3H0V25L-20 -3H0Z'))+
     line(ink,'M0 25C-12 32 17 39 1 48',2));
 const captionKinds=['Narrative','Dialogue','Sound word'];
 const captions=[['At sunrise','At noon'],['“A gift!”','“My parcel!”'],['WHOOSH!','POING!']];
 function frame(index,type,finish,card){
   const [a,b]=actors[index],end=index===5,variant=end&&finish;
   const [x,y]=places[index],pc=variant?0:poses[index][0],cl=variant?2:poses[index][1];
   const arrival=variant?261:119;
   const note=variant?'The helper throws both hands up as the surprise lands above the helper’s hat.':descriptions[index];
   const theatre=stage(index===4)+
    actor(a,174,1.03,red,pc,index===4)+actor(b,173,.97,sea,cl,index!==3&&index!==4)+
    (index===0?box(163,103,41,34,'#ffdb79',4)+line(ink,'M163 103H204V137H163ZM184 103V137M163 120H204'):
     index===4?'':prop(type,end?arrival:x,end?48:y,index===2?.66:.83))+
    (index===2?line(ink,'M238 69Q238 98 169 117',1.8):'')+
    (index===5?line(gold,`M${arrival-18} 51l-13 -10m15 19h-17`,4):'')+
    (card>=0?box(35,12,147,34,ink,4)+text(108,35,ivory,captions[card][type],17):'');
   return {theatre,note};
 }
 function storyboard([index,type,finish]){
   const {theatre,note}=frame(index,type,finish,[0,-1,1,2,-1,-1][index]);
   const strip=repeat(6,j=>group(4+66*j,210,.155,frame(j,type,finish,-1).theatre)+
     box(4+66*j,244,62,24,j===index?gold:'#324859',4)+text(35+66*j,262,j===index?ink:ivory,j+1));
   return plate(theatre+box(0,202,400,73,ink)+strip,
    '<b>'+beats[index]+' · '+objects[type]+'.</b> '+note+' '+methods[index]+
    (index!==5?' Choose frame 6 to compare the two endings.':''),275);
 }
 studioPacks.push({
  id:'drama-film',subject:'drama',title:'Direct six silent frames',goal:'Plan a beginning, a complication and a comic reveal.',
  controls:[control('Frame','1','2','3','4','5','6'),control('Surprise','Kite','Balloon'),control('Ending','Courier’s hat','Helper’s hat')],
  model:storyboard,
  steps:[['Cast the roles','Give three performers a clear physical signature. A courier stands tall, a helper hurries and a customer checks a watch. A fourth performer could mime the wind.'],
   ['Set up frames 1 and 2','Sketch the courier and a parcel. Add a narrative card to set the time. In the next frame the lid moves. Hold your reaction for one beat.'],
   ['Develop frames 3 and 4','Show the string pulling away. Add a written sound word, then a chase. Walk in place in separate lanes. Agree a cue for everyone to stop.'],
   ['Finish frames 5 and 6','Freeze and look away from the missing kite. Let the audience find it before the characters do. Try a different hat and compare the joke.'],
   ['Annotate and rehearse','For each sketch, note the action, physical skill, technique, placard and intended effect. Plan three still pictures. Rehearse the transitions and keep the whole performance within three minutes.']],
  make:questions([
   ['Which shot establishes the starting situation?','The courier carefully sets out a delivery.','The kite unexpectedly escapes.','The audience sees where it landed.','What must we know before the problem begins?','The first shot introduces a character and their ordinary goal. The escape is the problem.'],
   ['What is the clearest complication after a balloon escapes?','Its imaginary string tangles around a sign.','A title announces the setting again.','The balloon immediately comes back.','A complication makes the first problem harder.','The tangled string adds another obstacle, giving the actors a reason to try a new action.'],
   ['The audience spots the kite first. What lets them enjoy the joke?','Hold the puzzled actors still for a beat','Have everyone explain the ending','Hide the kite from every seat','Give the audience time to notice something.','A pause creates a gap between what the audience knows and what the characters know.'],
   ['Which direction makes a chase safe to repeat?','Separate lanes, running on the spot and a shared stop cue','Race through the audience','Grab the partner’s arm for real','The illusion comes from timing and posture.','Agreed places and cues make the action repeatable. Each actor controls their own movement.'],
   ['Which note turns a drawing into a useful rehearsal plan?','Freeze with both hands raised so the audience notices the empty string.','This part is great.','Something happens here.','Choose an action linked to its intended effect.','A specific position, technique and purpose tell performers what to do and why.'],
   ['A plan includes tableaux in frames 1 and 3. The brief asks for at least three. What would complete the minimum?','Add a held pose in frame 5','Write a third dialogue card','Repeat the title','A tableau is a composed still picture.','The extra held pose makes three tableaux. A placard alone is not a posed group.'],
   ['Six frames share a three-minute performance equally, including changes. What is the average time per frame?','30 seconds','50 seconds','18 seconds','Convert minutes to seconds first.','Three minutes is 180 seconds. Divide 180 by 6 to get 30 seconds per frame. Actual timings can vary.'],
   ['The same surprise lands on a different hat at the end. Which part of the story has changed?','The resolution','The opening setting','The first obstacle','Look at the moment when the problem is settled.','The resolution shows what finally happens. The original problem can stay the same.']
  ]),
  apply:'Sketch six frames for your own silent comedy. Choose a runaway object or a mysterious delivery. Plan three or four acting roles, a safe chase, three tableaux, written cards and an ending the audience can spot before the cast.',
  criteria:['All six frames include action and positioning.','Each role has a clear physical signature.','I planned a safe chase and three still pictures.','My ending changes what viewers expect.']
 });
 function cue([type,card,beat,action]){
   const words=captions[card][type];
   const actorNote=['The actors look as soon as the card appears, then hold still.','A pause lets the audience read before the actors turn.','Repeated looks build a comic rhythm.'][beat];
   const step=action?4:2;
   const screen=frame(step,type,0,-1).theatre+
     box(31,7,170,47,ink,5)+line(gold,'M38 13H194V48H38Z',1.5)+text(116,37,ivory,words,21);
   const labels=[['Card','Look','Hold'],['Card','Pause','Look'],['Card','Look twice','React']][beat];
   const track=repeat(3,j=>box(6+j*132,212,124,35,beat===1&&j===1?gold:ink,6)+text(68+j*132,235,beat===1&&j===1?ink:ivory,labels[j]));
   return plate(screen+track,'<b>'+captionKinds[card]+' placard · '+words+'</b> The prop is a '+objects[type]+'. '+['It sets the time.','It shows a character’s words.','It represents a sound in writing. Mime a reaction in silence.'][card]+' '+actorNote+
   (action?' Both performers look away. What might they miss?':' The helper sees the prop. Can you make the courier notice it later?'),254);
 }
 studioPacks.push({
  id:'drama-placards',subject:'drama',title:'Time the joke',goal:'Choose a placard and plan how the actors respond without sound.',
  controls:[control('Prop','Kite','Balloon'),control('Card','Time','Speech','Sound word'),control('Timing','Straight away','Pause','Repeat'),control('Reaction','Notice it','Miss it')],
  model:cue,
  steps:[['Set the scene','A placard is a card the audience can read. A narrative card such as “At sunrise” gives time or place. Avoid repeating every visible action.'],
   ['Give a character a written line','A dialogue card such as “My first delivery!” gives a character’s words. Hold it facing the audience and allow reading time. Nobody speaks.'],
   ['Write the sound','Onomatopoeia uses a word that imitates a sound. Show WHOOSH! and mime hair blowing back. Keep the sound itself silent.'],
   ['Refine the pause','Compare a look straight away with a delayed look. Ask which version makes the surprise clearer. Imagine where a plucked instrumental tune could stop.']],
  make:questions([
   ['Which placard tells the audience where the story takes place?','At the docks','“Wait for me!”','SPLASH!','Look for a place rather than a voice.','At the docks is a narrative location card. It gives information about the setting.'],
   ['Which card gives a character’s unspoken line?','“Where is the parcel?”','Three days later','THUD!','Which one would a performer say if speaking were allowed?','A dialogue placard shows a character’s words while the performer stays silent.'],
   ['Which word imitates a noise?','CLATTER!','Faster','Cold','Imagine a metal tray falling in the story.','CLATTER! imitates a rattling crash. This is onomatopoeia.'],
   ['A written POP! appears. How should the performers communicate the sound silently?','Suddenly widen their eyes and recoil in place','Burst a real balloon','Shout “Pop!”','Use a visible reaction.','The placard gives the noise a written form. The reaction makes the event clear without a vocal effect.'],
   ['How can you make a second look funnier?','Repeat the glance, then hold a much bigger reaction','Speak a joke while looking away','Speed through every beat equally','Consider the audience’s expectation after the first glance.','Repetition creates a pattern. A bigger response breaks that pattern and can surprise the audience.'],
   ['Which arrangement makes a tableau easy to read?','Stagger performers so each face is visible','Stand exactly behind each other','Keep swapping places','Imagine the audience looking from the front.','Staggering the actors reduces blocking. A held group image gives viewers time to read the scene.'],
   ['What could a sudden break in a playful instrumental tune emphasise?','A freeze as everyone notices the missing kite','A spoken explanation','A hidden costume change in another room','Match a change in music to a visible change onstage.','The musical pause draws attention to the held pose and the missing object.'],
   ['Which example justifies a director’s decision?','We delay the turn so viewers spot the kite first.','We use a placard.','It is a scene with two people.','Look for the effect on viewers.','A reason links the chosen technique to the intended response from the audience.']
  ]),
  apply:'Plan a narrative card, a dialogue card and a written sound. Add one precise silent response to each. Explain which PIGES choice suits your character, why a moment is funny and what to rehearse. Try a different pause.',
  criteria:['I used three kinds of card.','I matched a silent reaction to the sound word.','I justified an effect on viewers.','I chose something to refine.']
 });
})();
