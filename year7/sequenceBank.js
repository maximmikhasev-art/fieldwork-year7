// Each puzzle stores the prompt, the three tiles in order and the reason.
// The player mixes the tiles for display. Stable indices keep saved attempts valid.
const sequenceBank = {
  race:[
    ['Rank the boats from fastest to slowest over the same course.',
      ['Shell · 8.07 s','Reef · 8.17 s','Pearl · 8.7 s'],
      'The shortest time wins. Write 8.7 as 8.70 to compare all three times in hundredths.'],
    ['A boat takes 7.96 s and earns a 0.09 s penalty. Add the penalty in two parts. Put the clock readings in order.',
      ['7.96 s','8.00 s','8.05 s'],
      'Four hundredths take the clock to 8.00. There are five hundredths left to add.']
  ],
  maths:[
    ['Three pens each use 20 m of fence. Sort them by floor area, smallest first.',
      ['1 m × 9 m','3 m × 7 m','5 m × 5 m'],
      'Multiply the side lengths. The pens enclose 9, 21 and 25 square metres. The square gives the most space.'],
    ['The keeper has a 4 m by 7 m pen and wants a gate 2 m wide. Find the length of fencing in order.',
      ['Add 4 m and 7 m','Double that sum','Subtract the gate width'],
      'Each side length occurs twice. The full boundary is 22 m, so the fence covers 20 m.']
  ],
  rhythm:[
    ['Each sound takes part of the same bar. Put the sounds in order from shortest to longest.',
      ['One eighth','One quarter','Three eighths'],
      'One quarter lasts two eighths. Count the eighths to compare the sounds.'],
    ['A drummer fills one bar in eight equal steps. Order the progress markers from earliest to latest.',
      ['Two steps filled','Half the bar filled','Six steps filled'],
      'Half of eight is four. The markers fall at steps 2, 4 and 6.']
  ],
  eng1:[
    ['The wheel gauge runs from negative to positive. Order the settings from left to right.',
      ['−0.12 mm','−0.02 mm','+0.01 mm'],
      'Twelve hundredths below zero lies further left than two hundredths below zero.'],
    ['A wheel starts at 1.98 mm. Each turn adds one hundredth of a millimetre. Order the next three readings.',
      ['1.99 mm','2.00 mm','2.01 mm'],
      'One more hundredth after 1.99 completes the next whole millimetre.']
  ],
  eng2:[
    ['Lay out 24 solar cells. Order these layouts by the number of rows needed, fewest first.',
      ['8 cells per row','6 cells per row','4 cells per row'],
      'Divide 24 by each row length. Wider rows give 3, 4 and 6 rows respectively.'],
    ['Two panels hold 18 and 24 cells. Arrange the checks for finding the largest shared row length.',
      ['List the factors of each total','Keep factors on both lists','Pick the largest one left'],
      'The common factors are 1, 2, 3 and 6. Six cells fit exactly into every row on both panels.']
  ],
  eng3:[
    ['A sensor rises from deep underground to above the reference level. Order its readings.',
      ['−14 m','−3 m','+2 m'],
      'As the sensor rises, the signed reading increases. It passes zero before reaching +2 m.'],
    ['Start at +3 m. Lower the sensor 8 m, then lift it 2 m. Put the start and both stops in order.',
      ['+3 m','−5 m','−3 m'],
      'Subtract 8 from 3 to reach −5. Adding 2 moves the reading back towards zero.']
  ],
  eng4:[
    ['Three identical wing sections and a 6 kg frame weigh 27 kg. Remove the frame and find the mass x of one section.',
      ['3x + 6 = 27','3x = 21','x = 7'],
      'Subtract 6 from both sides, then divide both sides by 3. A section weighs 7 kg.'],
    ['Check a design using 2x + 5 = 23. Try x = 9 and simplify the left side one operation at a time.',
      ['2 × 9 + 5','18 + 5','23'],
      'Replace x with 9, multiply first and then add. The result matches the right side.']
  ],
  eng5:[
    ['The sub travels in a straight line from west to east. Order the three markers by their x coordinates.',
      ['(−4, 2)','(0, 2)','(4, 2)'],
      'The first number increases to the east. The second stays at 2, so the route is horizontal.'],
    ['A buoy travels straight from (2, −4) to (8, 2). Put the start, midpoint and finish in order.',
      ['(2, −4)','(5, −1)','(8, 2)'],
      'Average each coordinate separately. Halfway across is 5 and halfway up is −1.']
  ],
  eng6:[
    ['Rank three train panels by area, least metal first. All heights are perpendicular to the base.',
      ['Triangle · 6 cm by 4 cm','Rectangle · 5 cm by 3 cm','Triangle · 8 cm by 5 cm'],
      'Halve base times height for triangles. The areas are 12, 15 and 20 square centimetres.'],
    ['A 10 cm by 6 cm panel loses a 3 cm by 4 cm corner. Start with the whole area and order the calculation.',
      ['10 × 6','60 − (3 × 4)','48 cm²'],
      'The original area is 60 cm². Removing a 12 cm² corner leaves 48 cm².']
  ],
  physics2:[
    ['A buggy rolls forwards. The wind drops and the push becomes smaller than the drag. Follow the cause to the effect.',
      ['The forward push falls','The net force points backwards','The buggy loses speed'],
      'Drag now exceeds the push. The resulting force opposes the forward motion.'],
    ['Each buggy faces 3 N of drag. Rank the buggies by forward net force, smallest first.',
      ['Push of 3 N','Push of 5 N','Push of 9 N'],
      'Subtract the same 3 N from each push. The net forces are 0 N, 2 N and 6 N.']
  ],
  science:[
    ['During a total solar eclipse, line up the bodies starting at the source of the light.',
      ['Sun','Moon','Earth'],
      'The Moon comes between the Sun and Earth. A small part of Earth falls in the Moon’s shadow.'],
    ['During a total lunar eclipse, line up the bodies starting at the source of the light.',
      ['Sun','Earth','Moon'],
      'Earth blocks the sunlight that would usually reach the Moon. The Moon enters Earth’s shadow.']
  ],
  chemistry:[
    ['A factory changes a solid block into a tall casting. Put the casting steps in order.',
      ['Melt the block','Pour the liquid into the mould','Cool the liquid until solid'],
      'Particles can move past each other in the liquid and take up the shape of the mould. Cooling fixes the new shape.'],
    ['Ice warms to liquid water, then to steam. Order the particle descriptions.',
      ['Vibrate in fixed positions','Slide past nearby neighbours','Move freely far apart'],
      'The particles keep their size. Their motion and spacing change as the substance melts and then boils.']
  ],
  chemistry2:[
    ['Arrange the molecules by total number of atoms, fewest first. A small number counts the atom just before it.',
      ['O₂','CO₂','CH₄'],
      'Count every atom. The molecules contain two, three and five atoms respectively.'],
    ['Sort these samples by number of different elements, fewest first.',
      ['Only O₂','Only H₂O','H₂O mixed with CO₂'],
      'Count different symbols. Oxygen has O, water has H and O, and the mixture also has C.']
  ],
  biology:[
    ['Travel from outside a leaf cell into its cytoplasm. Which structures do you meet in order?',
      ['Cell wall','Cell membrane','Cytoplasm'],
      'The wall sits outside the membrane. The membrane surrounds the contents of the cell.'],
    ['Zoom out from one leaf cell to the whole plant. Put these levels in order.',
      ['One green leaf cell','A leaf containing the cell','The plant containing the leaf'],
      'Cells form tissues within a leaf. The leaf is an organ of the plant.']
  ],
  biology2:[
    ['A mouse eats grass seeds and an owl eats the mouse. Follow the energy from the producer.',
      ['Grass','Mouse','Owl'],
      'Energy passes from the plant to the mouse and then to the owl. Each arrow points from food to eater.'],
    ['An owl eats a lizard that fed on a locust. Trace the owl’s meal backwards, starting with the owl.',
      ['Owl','Lizard','Locust'],
      'Ask what each animal ate. Tracing a meal back to its source goes against the direction of the energy arrows.']
  ],
  english:[
    ['Build a harbour scene in which the wind steadily strengthens. Start with still air.',
      ['The flag hung limp.','Its edge began to flutter.','The whole flag snapped in the gale.'],
      'The verbs move from stillness through slight movement to a sharp, forceful sound.'],
    ['The harbour grows quieter as a boat leaves. Put these lines in order from loudest to silent.',
      ['The engine roared.','A faint hum drifted back.','The sound vanished.'],
      'A roar is loud. A faint hum is barely audible. The last sound disappears as the boat moves away.']
  ],
  english2:[
    ['Sami finds a hidden key. Build an argument in the order observation, interpretation, possible explanation.',
      ['Sami reached straight behind the clock.','He seemed to know the hiding place.','He may have visited before.'],
      'A reader can see what Sami did. Knowing the hiding place is an inference. An earlier visit is one way to explain it.'],
    ['A mystery has a twist. Put the clue first, then the first guess, then the new evidence that challenges it.',
      ['Sami warned us about a loose tile.','Perhaps he knew the cottage well.','Then I saw the warning in his letter.'],
      'The letter offers another way Sami could have known about the tile, even on his first visit.']
  ],
  geography:[
    ['Climb a hill without going downhill. Which contour lines do you cross in order?',
      ['250 m','300 m','350 m'],
      'Each contour joins places at one height. The lines rise in steps of 50 m.'],
    ['On one map each route climbs 100 m. Order the routes from gentlest to steepest using their map lengths.',
      ['8 cm on the map','4 cm on the map','2 cm on the map'],
      'The same climb spread over a longer horizontal distance gives a gentler slope.']
  ],
  geography2:[
    ['Sort the exhibition sites by average February rainfall, driest first.',
      ['Coast · 4 mm','Valley · 14 mm','Hill · 40 mm'],
      'Smaller rainfall totals indicate drier conditions on average. An individual February can still be wet.'],
    ['Three January rainfall totals are 0, 6 and 12 mm. Put the steps for finding their mean in order.',
      ['Add the three totals','Divide the sum by three','Report a mean of 6 mm'],
      'The sum is 18 mm across three Januaries. One was completely dry even though the mean is 6 mm.']
  ],
  history:[
    ['A pottery fragment is found at Qalhat. Build the museum label in the order find, comparison, possible conclusion.',
      ['A glazed fragment lay at the port.','Its pattern matches bowls made overseas.','Trade may explain how it arrived.'],
      'The object and the comparison support an idea about trade. They cannot tell us the exact route.'],
    ['A pot travelled to Qalhat intact. Order the events in its history, earliest first.',
      ['A potter fired the clay.','A merchant delivered the pot.','The pot broke at the port.'],
      'A pot needs to exist before delivery. The word “intact” tells us it broke after it arrived.']
  ],
  history2:[
    ['Rebuild the events of 1066 from earliest to latest.',
      ['Harold was crowned.','William won at Hastings.','William was crowned.'],
      'Harold was crowned in January. William won in October and was crowned in December.'],
    ['Sort the comet captions in this order — observation, belief at the time, claim about cause.',
      ['A comet appeared in April.','Some saw it as a warning.','The comet made William win.'],
      'A reported sighting and a belief are different kinds of evidence. The final claim has no supporting evidence.']
  ],
  safety:[
    ['A draft contains a phone number. Put the privacy edits in order, starting with the original draft.',
      ['Find the phone number','Remove it from the draft','Check the edited poster for personal details'],
      'Find what needs to change, make the change and check the finished copy before sharing.'],
    ['Team Coral counted turtle nests on two days. Build a checked headline from the records.',
      ['Read 5 nests and 7 nests','Add the counts to get 12','Write “12 nests in two days”'],
      'The headline gives both the count and the period observed. It makes no prediction about next week.']
  ],
  ict2:[
    ['Build the spreadsheet formula that adds cells B2 through B5. Order the pieces exactly as you would type them.',
      ['=SUM(','B2:B5',')'],
      'Start a formula with = and open SUM. The colon includes all four cells. A closing bracket finishes the formula.'],
    ['The chart uses a total calculated from daily counts. Trace what happens after a survey correction.',
      ['Change Tuesday’s count','The SUM formula recalculates','The chart displays the new total'],
      'The formula depends on the daily counts. The chart depends on the result of that formula.']
  ],
  computing:[
    ['Start on A3. Columns run from A to E and row 1 is at the top. Visit A2, then C2, then C1. Order the commands.',
      ['Up to row 2','Right twice','Up to row 1'],
      'Only the middle command changes the column. The two upward moves take the turtle from row 3 to row 1.'],
    ['From A3, repeat “right, up” twice. Which squares do you visit on the first three moves? Row 1 is at the top.',
      ['B3','B2','C2'],
      'The loop expands to right, up, right, up. The fourth move would reach C1.']
  ],
  arabic:[
    ['Build “The bookshop is to the right of the school.” Tap the Arabic chunks in reading order, starting with the bookshop.',
      ['المكتبة','على يمين','المدرسة'],
      'المكتبة names the bookshop. على يمين means to the right of. المدرسة is the school.'],
    ['Read the street clues. المقهى على يسار المتحف. الحديقة على يمين المتحف. Order the places from left to right on the map.',
      ['Café · المقهى','Museum · المتحف','Park · الحديقة'],
      'يسار means left and يمين means right. The café is left of the museum and the park is right of it.']
  ],
  arabic2:[
    ['Build “These are new nets.” Tap the Arabic words in reading order, starting with “these”.',
      ['هذه','شِباكٌ','جديدةٌ'],
      'شِباك means nets. For these plural objects, Standard Arabic uses the feminine singular forms هذه and جديدة.'],
    ['Build “These are skilled fishermen.” Tap the Arabic words in reading order, starting with “these”.',
      ['هؤلاء','صيّادون','ماهِرون'],
      'The fishermen are people. Use the plural هؤلاء and the matching plural adjective ماهرون.']
  ]
};
