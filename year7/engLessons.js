// The same measured objects are used for guided activities and their corresponding
// project. Save scalar control values only so the hub can validate portable copies.
const engTransferChecks={};
(()=>{
  const {mountModel}=modules.models;
  const right=message=>({ok:true,message});
  const tryAgain=message=>({ok:false,message});
  const review=([question,answer,b,c,why])=>({question,options:[answer,b,c],correct:0,why});
  function experiment(unit,prefix,step){
    const {start,evaluate,...copy}=step;
    function read(s) {
      const values={};
      for(const key of Object.keys(start)){
        const next=s[prefix+key];
        values[key]=Number.isInteger(next)?next:start[key];
      }
      return values;
    }
    return {
      ...copy,
      action:'Check my model',
      render(s){
        // The journal, completed steps and print views need a frozen diagram.
        // Mount controls only for a live exercise, after the hub calls setup.
        const box=document.createElement('div');
        box.className='eng-model';
        mountModel(box,unit,read(s));
        box.querySelector('.ml-controls').remove();
        box.querySelector('.ml-instruction').remove();
        box.querySelector('.ml-board').removeAttribute('data-ml-plot');
        box.querySelector('.ml-detail').remove();
        return box.outerHTML;
      },
      setup(root,s,update){
        const lab=mountModel(root.querySelector('.eng-model'),unit,read(s),values=>{
          const patch={};
          for(const key of Object.keys(start))patch[prefix+key]=values[key];
          update(patch,false);
        });
        // Keep the specified equation fixed for this experiment.
        const next=root.querySelector('[data-ml-action=next]');
        if(next)next.parentElement.remove();
        if(unit===4)root.querySelector('.ml-instruction').textContent='Use the same operation on both sides. Reset the equation to try another way.';
        if(unit===4)root.querySelector('.ml-detail').hidden=true;
        return lab.destroy;
      },
      check(s){return evaluate(read(s));}
    };
  }
  function lesson(unit,spec){
    const {explore,explain,challenge,questions,...metadata}=spec;
    const {options,feedback,correct,example,...copy}=explain;
    const id='eng'+unit;
    engTransferChecks[id]=questions.slice(3);
    register(id,{
      ...metadata,
      reviews:questions.slice(0,3).map(review),
      steps:[
        experiment(unit,'first_',explore),
        {
          ...copy,
          render(s){return '<div class="eng-reading">'+example+'</div>'+choices(s,'reason',options);},
          check(s){
            if(!Number.isInteger(s.reason)||!Object.hasOwn(options,s.reason))return tryAgain('Choose the explanation that fits the model.');
            return {ok:s.reason===correct,message:feedback[s.reason]};
          }
        },
        experiment(unit,'last_',challenge)
      ]
    });
  }
  lesson(1,{
    skill:'Reading a decimal scale',hook:'Can you align the supercar wheels?',
    summary:'Zoom in to hundredths of a millimetre and correct a wheel setting.',
    souvenir:'Wheel alignment record',
    takeaway:()=> 'I moved the gauge from +0.06 mm to −0.03 mm, a change of nine hundredths to the left.',
    recap:'The step size tells you what each interval is worth. Negative values are to the left of zero.',
    teaching:{
      title:'Read the scale first',idea:'One tenth contains ten hundredths. Count intervals from zero.',
      picture:'<p>0 → 0.01 → 0.02 → 0.03 → <b>0.04</b></p>',
      question:'How far is the fourth mark from zero?',choices:['Four tenths','Four hundredths'],answer:1,
      why:'4 × 0.01 = 0.04. The 4 is in the hundredths column.',clue:'Each step is 0.01. Add four of these steps.'
    },
    explore:{
      title:'Calibrate the wheel gauge',instruction:'The wheel sits 0.06 mm to the right of centre. Choose an interval size and move the marker to the wheel reading.',
      start:{place:1,tick:3},
      hint:'Zero is the centre of the wheel gauge. Which size of step reaches a value smaller than 0.1?',
      help:'Choose One hundredth. Move to the sixth mark to the right of zero.',
      evaluate:s=>s.place!==2?tryAgain('One tenth is already more than 0.06. Switch to hundredths to see smaller steps.'):
        s.tick!==6?tryAgain(s.tick<0?'The marker is left of centre. Move right past zero.':'Each interval is 0.01 mm. Count six intervals from zero.'):
        right('The marker reads 0.06 mm. Six steps of 0.01 mm reach six hundredths.')
    },
    explain:{
      title:'How big is one step?',instruction:'What would happen if you kept the marker six steps to the right and changed the scale to tenths?',
      example:'6 × 0.01 mm → 6 × 0.1 mm',
      options:['The reading stays at 0.06 mm.','The reading becomes 0.006 mm.','The reading becomes 0.6 mm.'],correct:2,
      feedback:['The number of steps stays the same. The value of each step changes.','The new steps are larger. The reading should be larger too.','A tenth is ten times a hundredth. The reading is ten times as large.'],
      hint:'A bigger interval means each step is worth more.',help:'Three tenths is 0.3. Double it to find six tenths.'
    },
    challenge:{
      title:'Apply the adjustment',instruction:'The gauge starts at +0.06 mm. Move the wheel 0.09 mm to the left. Show its new position in hundredths.',
      start:{place:2,tick:6},hint:'Count the steps to zero first. Keep moving left for the steps left over.',
      help:'Six steps left take you to zero. Move three more steps to the left.',
      evaluate:s=>s.place!==2?tryAgain('Set each interval to one hundredth of a millimetre.'):
        s.tick!==-3?tryAgain(s.tick===3?'The movement crosses zero. Your distance is right, but the marker belongs on the left.':'Count nine intervals left from +0.06, including the interval that ends at zero.'):
        right('The wheel finishes 0.03 mm left of centre. A negative sign gives its direction.')
    },
    questions:[
      ['How much is the 5 worth in 8.05?', '0.05','0.5','5','The 5 is two places to the right of the decimal point. It means five hundredths.'],
      ['A scale runs from 0.2 to 0.3 in ten equal steps. How big is each step?','0.01','0.1','0.001','The gap is 0.1. Divide that by ten to get 0.01.'],
      ['What is 0.04 − 0.07?','−0.03','0.03','−0.11','Move left seven hundredths from +0.04. You land three hundredths below zero.'],
      ['Which temperature is closest to zero?','−0.07 °C','0.1 °C','−0.7 °C','The distances in hundredths are 7, 10 and 70.'],
      ['A gauge reads 0.48 mm. What is this to the nearest tenth?','0.5 mm','0.4 mm','0.08 mm','0.48 lies between 0.4 and 0.5. It is 0.02 below 0.5.'],
      ['A sensor reads 0.0032 m. Convert to millimetres.','3.2 mm','0.32 mm','32 mm','There are 1,000 millimetres in a metre. Multiply 0.0032 by 1,000.']
    ]
  });
  lesson(2,{
    skill:'Factors and equal groups',hook:'How do the solar cells fit?',
    summary:'Find a row length that works for two different satellite panels.',
    souvenir:'Satellite panel layout',
    takeaway:()=> 'I found a shared row length of six. The small panel needs three rows and the large panel needs four.',
    recap:'A factor divides a number exactly. The highest common factor is the largest number that divides both totals exactly.',
    teaching:{
      title:'Find a factor pair',idea:'Arrange 12 cells in three equal rows. The two numbers that multiply to 12 are a factor pair.',
      picture:'<p aria-label="Three rows of four cells">● ● ● ●<br>● ● ● ●<br>● ● ● ●</p>',
      question:'How many cells fit in each row?',choices:['4','3'],answer:0,
      why:'3 rows × 4 cells = 12 cells. There are no extras.',clue:'Count across one row from left to right.'
    },
    explore:{
      title:'Fit the first solar panel',instruction:'Each counter stands for one solar cell. Arrange all 24 cells in exactly four full rows.',
      start:{total:24,cols:5},hint:'Keep the total at 24. Change the number of counters per row.',
      help:'Split 24 cells into four equal groups. Calculate 24 ÷ 4.',
      evaluate:s=>s.total!==24?tryAgain('The panel has exactly 24 cells. Set Counters back to 24.'):
        s.cols!==6?tryAgain(24%s.cols?'The last row has gaps. Try a row length that divides 24 exactly.':'Every row is complete. Count how many rows you have and aim for four.'):
        right('Four rows of six use all 24 cells. Both 4 and 6 are factors of 24.')
    },
    explain:{
      title:'Can both panels use the same frame?',instruction:'The second panel has 18 cells. Why does a row length of six work for both panels?',
      example:'24 = 4 × 6 &nbsp; · &nbsp; 18 = 3 × 6',
      options:['Both panels need four rows.','Both totals divide by six with no remainder.','Six is a multiple of 24 and 18.'],correct:1,
      feedback:['The second panel has 18 cells. Count how many groups of six fit.','Six is a common factor of 24 and 18. The panels have different numbers of rows.','A positive multiple of 24 is at least 24. Look for a factor that fits inside each total.'],
      hint:'Look at the number that occurs in both products.',help:'Divide each panel total by six and compare the remainders.'
    },
    challenge:{
      title:'Choose the widest shared frame',instruction:'Use all 18 cells. Make each row as long as possible while still allowing the 24-cell panel to have full rows of the same length.',
      start:{total:18,cols:3},hint:'Test a larger factor of 18. It must also divide 24 exactly.',
      help:'The factors of 18 are 1, 2, 3, 6, 9 and 18. Neither 9 nor 18 divides 24 exactly. Try the next largest factor.',
      evaluate:s=>s.total!==18?tryAgain('Return the total to 18 cells for this panel.'):
        18%s.cols?tryAgain('This panel has an incomplete row. Look for a factor of 18.'):
        24%s.cols?tryAgain('That fits 18 cells, but 24 cells would leave a part-filled row. Try a smaller factor.'):
        s.cols<6?tryAgain('Both panels fit that width. Can you make a longer row that still fits both?'):
        right('Six is the highest common factor. Three rows fit 18 cells and four rows fit 24.')
    },
    questions:[
      ['Which is a factor of 35?','7','6','10','5 × 7 = 35. Seven divides 35 exactly.'],
      ['Which array uses all 28 lights?','4 rows of 7','5 rows of 6','3 rows of 9','4 × 7 = 28. The other arrays have 30 and 27 places.'],
      ['What is the highest common factor of 12 and 20?','4','2','6','1, 2 and 4 divide both numbers. The greatest is 4.'],
      ['Lights flash every 4 and 6 seconds. They flash together now. When will they next flash together?','In 12 seconds','In 2 seconds','In 24 seconds','The first common positive multiple of 4 and 6 is 12.'],
      ['Which number is prime?','29','21','27','Only 1 and 29 divide 29 exactly. The other two numbers are multiples of 3.'],
      ['Which is the prime factorisation of 36?','2² × 3²','6 × 6','2 × 3²','2 × 2 × 3 × 3 = 36. Six is not prime.']
    ]
  });
  lesson(3,{
    skill:'Adding and subtracting signed numbers',hook:'Where is the drill sensor?',
    summary:'Track a sensor above and below a reference level. Correct a measurement error.',
    souvenir:'Borehole sensor correction',
    takeaway:()=> 'I corrected a −5 m reading by subtracting an error of −3 m. The corrected position is −2 m.',
    recap:'Adding a negative moves left on a number line. Subtracting a negative reverses that move.',
    teaching:{
      title:'Follow the signed change',idea:'The zero mark is a reference level. A negative position is below it. On the number line, lower values are to the left.',
      picture:'<p>−3 &nbsp; −2 &nbsp; −1 &nbsp; <b>0</b> &nbsp; 1 &nbsp; 2 &nbsp; 3</p>',
      question:'Start at +1. Move two places left. Where are you?',choices:['+3','−1'],answer:1,
      why:'One step reaches zero. The next reaches −1.',clue:'Moving left makes the number smaller.'
    },
    explore:{
      title:'Lower the sensor',instruction:'A sensor starts at +2 m. It drops 5 m. Use Add and a signed second number to model the change.',
      start:{start:2,op:0,amount:0},hint:'A drop is a negative change. Keep the starting number at 2.',
      help:'Set Add. Decrease the second number until the arrow points five places left.',
      evaluate:s=>s.start!==2?tryAgain('Set the starting number to +2, the height above the reference level.'):
        s.op!==0?tryAgain('Use Add so the sign of the second number gives the direction of travel.'):
        s.amount!==-5?tryAgain(s.amount>0?'A positive change raises the sensor. Choose a negative number to lower it.':'The arrow needs to move five places to the left.'):
        right('2 + (−5) = −3. The sensor is three metres below the reference level.')
    },
    explain:{
      title:'Find the direction of the error',instruction:'A faulty sensor reads 3 m too low. Its error is −3 m. How do you undo this error?',
      example:'Reading = true position + (−3 m)',
      options:['Move the reading 3 m higher.','Move the reading 3 m lower.','Change the sign of the reading.'],correct:0,
      feedback:['Moving three metres higher cancels the downward error. Subtracting −3 has the same effect as adding 3.','That would repeat the downward error. Reverse its direction.','Changing the sign would put the reading the same distance across zero. The error is a fixed three metres.'],
      hint:'The true position is higher than the reading.',help:'If the true position were zero, the sensor would report −3 m. How would you get back to zero?'
    },
    challenge:{
      title:'Correct the reading',instruction:'The sensor now reads −5 m. Use Subtract to remove the signed error of −3 m. Show the corrected position.',
      start:{start:-5,op:1,amount:1},hint:'The reading is the starting number. The error is the second number.',
      help:'Set the calculation to −5 − (−3). Watch which way the arrow moves.',
      evaluate:s=>s.start!==-5?tryAgain('Begin at the uncorrected reading of −5.'):
        s.op!==1?tryAgain('Select Subtract so the calculation removes the signed error.'):
        s.amount!==-3?tryAgain(s.amount===3?'Subtracting +3 moves left. The error is negative. Use −3 as the second number.':'Set the second number to the signed error, three below zero.'):
        right('−5 − (−3) = −2. The arrow moves right three places, towards zero.')
    },
    questions:[
      ['A lift starts at floor 3 and goes down 7 floors. Ground is 0. Where does it stop?','−4','4','−10','3 + (−7) = −4. Count three floors to zero, then four more down.'],
      ['Which calculation equals −2 + 6?','−2 − (−6)','−2 − 6','2 + 6','Subtracting a negative six moves six places right.'],
      ['Which is smallest?','−8','−3','0','−8 is furthest left on the number line.'],
      ['A tank cools from +1.5 °C to −2 °C. By how many degrees did it cool?','3.5 °C','0.5 °C','−3.5 °C','The size of the drop is 1.5 degrees to zero, then 2 degrees more.'],
      ['What is −4 + 3 × 2?','2','−2','14','Multiply 3 by 2 first. Then add 6 to −4.'],
      ['A gauge reads −8 m. Its error is −5 m. What is the corrected position?','−3 m','−13 m','+3 m','Reading minus error is −8 − (−5) = −8 + 5 = −3.']
    ]
  });
  function weigh(s,example,mass){
    if(s.example!==example)return tryAgain('Reset the equation and use the masses in the problem.');
    if(s.b!==0)return tryAgain('There are still unit tiles beside x. Remove one from each side until only x tiles remain on the left.');
    if(s.n!==1)return tryAgain('The extra unit tiles are gone. Make equal groups to find the mass of just one part.');
    return right('One x tile balances '+mass+' unit tiles. Each part has a mass of '+mass+' kg.');
  }
  lesson(4,{
    skill:'Solving linear equations',hook:'How heavy is each wing section?',
    summary:'Balance the masses of aircraft parts and work out what one part weighs.',
    souvenir:'Wing mass calculation',
    takeaway:()=> 'I solved 3x + 2 = 11. Each section has a mass of 3 kg. Three sections and a 2 kg frame total 11 kg.',
    recap:'An equation stays balanced when you subtract the same number from both sides or divide both sides by the same non-zero number.',
    teaching:{
      title:'Keep a balance level',idea:'Each x stands for the same unknown mass. Take the same amount from each side to keep the two totals equal.',
      picture:'<p>2x + 1 = 7</p><p>2x + 1 − 1 = 7 − 1</p><p><b>2x = 6</b></p>',
      question:'Two identical parts have a combined mass of 6 kg. What is the mass of one?',choices:['3 kg','4 kg'],answer:0,
      why:'Divide both sides of 2x = 6 by two to get x = 3.',clue:'Split the six kilograms into two equal groups.'
    },
    explore:{
      title:'Weigh a pair of wings',instruction:'Two identical wings and a 3 kg frame total 11 kg. Each unit tile is 1 kg. Leave one x on the left to find the mass of one wing.',
      start:{example:0,n:2,b:3},hint:'Remove the frame first. Each action removes 1 kg from both sides.',
      help:'Remove 1 from each side three times. Now split what remains into two equal groups.',
      evaluate:s=>weigh(s,0,4)
    },
    explain:{
      title:'Why split into groups?',instruction:'Two wings have a total mass of 8 kg. What does 2x mean in this equation?',
      example:'2x = 8',
      options:['x + 2','x × x','x + x'],correct:2,
      feedback:['The number in front of x tells you how many equal parts there are.','x × x is x². We are combining the masses of two identical parts.','Exactly. Two copies of x make 8, so one copy is 4.'],
      hint:'Each wing has mass x. Combine the two masses.',help:'Write one x for the first wing and another for the second. Add the two masses.'
    },
    challenge:{
      title:'Check the replacement sections',instruction:'Three identical wing sections and a 2 kg frame total 11 kg. Use the balance to find the mass of one section.',
      start:{example:1,n:3,b:2},hint:'The two unit tiles represent the 2 kg frame. Remove them from both sides.',
      help:'After removing 2 kg from each side you have 3x = 9. Divide both sides into three equal groups.',
      evaluate:s=>weigh(s,1,3)
    },
    questions:[
      ['Which expression means three copies of x?','3x','x³','x + 3','x + x + x = 3x. The power x³ means x × x × x.'],
      ['What is 2x + 1 when x = 5?','11','26','8','Substitute 5 for x. Then 2 × 5 + 1 = 11.'],
      ['Solve 4x + 3 = 23.','x = 5','x = 20','x = 6.5','Subtract 3 from both sides to get 4x = 20. Divide by 4.'],
      ['Simplify 5p + 3 + 2p.','7p + 3','10p','7p² + 3','Only the p terms combine, giving 7p. The 3 stays separate.'],
      ['Two identical boxes and a 4 kg crate total 16 kg. What is the mass of one box?','6 kg','12 kg','10 kg','Subtract the crate mass first. Divide the remaining 12 kg between the boxes.'],
      ['Which operation undoes division by 5 in y ÷ 5 = 6?','Multiply both sides by 5','Subtract 5 from both sides','Divide both sides by 5','Multiplying by 5 undoes division by 5, so y = 30.']
    ]
  });
  lesson(5,{
    skill:'Coordinates and midpoints',hook:'Where should the submarine surface?',
    summary:'Plot a seabed target and work backwards from a halfway marker to place a buoy.',
    souvenir:'Seabed survey route',
    takeaway:()=> 'My route begins at (−2, −2) and ends at (4, 2). The buoy at (1, 0) marks the halfway point.',
    recap:'Read x across first, then y vertically. To find the midpoint, average the two x coordinates and then the two y coordinates.',
    teaching:{
      title:'Across first, then up or down',idea:'Start at the origin (0, 0). A negative x means left. A positive y means up.',
      picture:'<p>(0, 0) → (−3, 0) → <b>(−3, 2)</b></p>',
      question:'How do you reach (−3, 2)?',choices:['Left 2, up 3','Left 3, up 2'],answer:1,
      why:'You used x for the horizontal movement and y for the vertical movement.',clue:'The first coordinate tells you how far to move left or right.'
    },
    explore:{
      title:'Locate the seabed camera',instruction:'From the origin, travel three squares left and one square up. Tap the grid or adjust x and y to place your marker.',
      start:{mode:0,x:0,y:0},hint:'Moving left makes x negative. Moving up makes y positive.',
      help:'Use x = −3 and y = 1. Check that the marker sits above the horizontal axis.',
      evaluate:s=>s.x!==-3?tryAgain('Set x first. The camera is three squares left of zero.'):
        s.y!==1?tryAgain('The horizontal position is correct. Move to one square above zero.'):
        right('You found (−3, 1) in quadrant II. Its x coordinate is negative and its y coordinate is positive.')
    },
    explain:{
      title:'Read the survey line',instruction:'The camera moves straight down from (−3, 1) to (−3, −4). Which line does it follow?',
      example:'(−3, 1) ↓ (−3, −4)',
      options:['x = −3','y = −3','x = 1'],correct:0,
      feedback:['The x coordinate stays at −3. The points form part of a vertical line.','The second coordinates differ. Which coordinate stays fixed?','The 1 is the starting y coordinate. Look at both first coordinates.'],
      hint:'Moving down changes y. Which coordinate stays the same?',help:'A vertical line has a fixed x coordinate. Read the first number in both pairs.'
    },
    challenge:{
      title:'Put the buoy halfway',instruction:'Start at A (−2, −2). Move the end point B until the midpoint of the route is (1, 0). Keep the Midpoint from A view.',
      start:{mode:2,x:2,y:0},hint:'The buoy is three squares right and two squares up from A. Repeat that move from the buoy.',
      help:'From (1, 0) add 3 to x and 2 to y to find B.',
      evaluate:s=>s.mode!==2?tryAgain('Choose Midpoint from A in Grid view to show the halfway marker.'):
        s.x===1&&s.y===0?tryAgain('You placed B on the buoy. Continue the same distance beyond the buoy.'):
        s.x!==4?tryAgain('Halfway across must be x = 1. Move B until the average of −2 and its x coordinate is 1.'):
        s.y!==2?tryAgain('The midpoint has the right x coordinate. Which number averages with −2 to give zero?'):
        right('B is (4, 2). Averaging −2 and 4 gives 1. Averaging −2 and 2 gives 0.')
    },
    questions:[
      ['Where do you finish after moving right 2 and down 3 from the origin?','(2, −3)','(−3, 2)','(−2, 3)','Right gives positive x. Down gives negative y.'],
      ['Which point lies on x = −4?','(−4, 2)','(2, −4)','(4, 2)','Every point on this vertical line has first coordinate −4.'],
      ['What is the midpoint of (2, 4) and (6, 8)?','(4, 6)','(8, 12)','(2, 2)','Average the x coordinates to get 4 and the y coordinates to get 6.'],
      ['Which quadrant contains (−2, −5)?','III','II','IV','Both coordinates are negative. The point is below and left of the origin.'],
      ['Which line passes through (−2, 3) and (5, 3)?','y = 3','x = 3','y = −2','The second coordinate is always 3, so the line is horizontal.'],
      ['A is at (−4, 2). The midpoint of AB is (0, 0). Where is B?','(4, −2)','(4, 2)','(2, −1)','From A to the midpoint, travel right 4 and down 2. Repeat that movement.']
    ]
  });
  lesson(6,{
    skill:'Area of triangles and compound shapes',hook:'How much metal does a model train need?',
    summary:'Design panels for a scale carriage and measure a cut-out for a door.',
    souvenir:'Model carriage panel',
    takeaway:()=> 'My 8 cm by 4 cm panel has a 4 cm by 2 cm cut-out. The remaining area is 24 cm².',
    recap:'A triangle covers half a rectangle of the same base and perpendicular height. For an L-shape, subtract the missing rectangle from the complete one.',
    teaching:{
      title:'Measure the space inside',idea:'Each square in this grid covers 1 cm². A 4 cm by 2 cm rectangle has two rows of four squares.',
      picture:'<p aria-label="Eight squares in two rows of four">■ ■ ■ ■<br>■ ■ ■ ■</p>',
      question:'What is the area of the rectangle?',choices:['8 cm²','12 cm²'],answer:0,
      why:'4 × 2 = 8. The perimeter is 12 cm, which measures the boundary.',clue:'Count the squares covering the inside of the shape.'
    },
    explore:{
      title:'Shape the nose panel',instruction:'Choose a triangle for the front of the model train. Use a base of 6 cm and find the perpendicular height that gives an area of 12 cm².',
      start:{shape:0,width:5,height:3},hint:'The triangle uses half the area of the dotted rectangle.',
      help:'Double 12 to find the rectangle area. Divide that area by the base of 6 cm to find the height.',
      evaluate:s=>s.shape!==2?tryAgain('Choose Triangle so the grid shows the sloping sides of the nose panel.'):
        s.width!==6?tryAgain('Set the base to 6 cm. Use the height to adjust the area.'):
        s.height!==4?tryAgain('The rectangle behind the triangle should cover 24 squares. Try a different height.'):
        right('6 × 4 ÷ 2 = 12 cm². The height meets the base at a right angle.')
    },
    explain:{
      title:'Slide the top edge',instruction:'The designer turns a 6 cm by 4 cm rectangle into a parallelogram by sliding the top sideways. What is its area?',
      example:'Base 6 cm · Perpendicular height 4 cm',
      options:['12 cm²','24 cm²','20 cm²'],correct:1,
      feedback:['That is the triangle area. The parallelogram fills the whole width at every height.','Each horizontal strip keeps the same width. Base × perpendicular height gives 24 cm².','Adding the sides of the rectangle measures its perimeter. Multiply base by perpendicular height for area.'],
      hint:'Imagine cutting a triangle from one end and sliding it to the other.',help:'Rebuild a rectangle with the same base and height. Count four rows of six squares.'
    },
    challenge:{
      title:'Leave space for the door',instruction:'Use an L-shape with an outer base of 8 cm. Adjust the height until 24 cm² of panel remains after the corner is removed.',
      start:{shape:0,width:6,height:3},hint:'The dotted lines show the full rectangle. Subtract the missing corner.',
      help:'Try an outer height of 4 cm. The missing corner is then 4 cm wide and 2 cm high.',
      evaluate:s=>s.shape!==3?tryAgain('Select L-shape to cut out the upper corner.'):
        s.width!==8?tryAgain('The full base needs to measure 8 cm.'):
        s.height!==4?tryAgain(s.height===3?'The full rectangle covers 24 cm², but the door takes some of that space. Try a taller panel.':'Compare the area after the cut with 24 cm². Change the height by one square.'):
        right('The outer rectangle covers 32 cm². Remove 8 cm² for the door and 24 cm² remains.')
    },
    questions:[
      ['A triangle has base 8 cm and perpendicular height 3 cm. What is its area?','12 cm²','24 cm²','11 cm²','8 × 3 ÷ 2 = 12 cm².'],
      ['Which length goes with the base in the area formula for a parallelogram?','Perpendicular height','Sloping side','Diagonal','Measure the distance at right angles between the two parallel bases.'],
      ['A 10 m by 5 m hall has a 3 m by 2 m corner removed. What area remains?','44 m²','50 m²','56 m²','Subtract the 6 m² corner from the 50 m² rectangle.'],
      ['A rectangle is 7 m long and 3 m wide. What is its perimeter?','20 m','21 m','10 m','Add all four sides. 7 + 3 + 7 + 3 = 20 m.'],
      ['A triangle has area 21 cm² and base 7 cm. What is its perpendicular height?','6 cm','3 cm','14 cm','Double the area, then divide by the base. 42 ÷ 7 = 6.'],
      ['A parallelogram has base 8 cm, sloping side 5 cm and perpendicular height 4 cm. Find its area.','32 cm²','40 cm²','16 cm²','Use the perpendicular height. 8 × 4 = 32 cm².']
    ]
  });
})();
