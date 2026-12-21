// Algebra. All operands, diagrams and explanations are computed together.
// Use explicit multiplication and brackets to show what a power acts on.
;(()=>{
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const superscript=n=>String(n).replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
 const power=(base,n)=>n===0?'':base+(n===1?'':superscript(n));
 const signed=n=>String(n).replace('-','−');
 const coeff=(n,x)=>n===0?'0':(n<0?'−':'')+(Math.abs(n)===1&&x?'':Math.abs(n))+x;
 const poly=(...pairs)=>pairs.filter(([n])=>n).map(([n,x],i)=>(i?(n<0?' − ':' + '):(n<0?'−':''))+coeff(Math.abs(n),x)).join('')||'0';
 const navy='#123744',mint='#7be1c2',ice='#a9e3f8',gold='#ffda87',paper='#f8faf4';
 const rect=(x,y,w,h,fill,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
 const label=(x,y,t,size=18,fill=paper)=>`<text x="${x}" y="${y}" text-anchor="middle" font-weight="700" font-size="${size}" fill="${fill}">${t}</text>`;
 const line=(path,c=paper,w=2)=>`<path d="${path}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const chip=(x,y,w,t,col=ice)=>rect(x-w/2,y-17,w,34,col)+label(x,y+6,t,18,navy);
 const scene=(body,caption)=>`<svg aria-hidden="true" viewBox="0 0 400 190" style="display:block;width:100%;max-height:250px">${rect(0,0,400,190,navy,13)}${body}</svg><p>${caption}</p>`;
 const control=(label,...choices)=>({label,choices});
 // How changes in notation affect height and width on a grid of unit tiles.
 function notation([i,j]){
  const n=[3,4,5,2][i],rows=[2,n,1][j],cols=[n,n,n+2][j];
  const eq=['2x','x²','x + 2'][j],read=['2 × '+n,n+' × '+n,n+' + 2'][j];
  const width=Math.min(27,116/rows,192/cols),x0=110-cols*width/2,y0=94-rows*width/2;
  return scene(label(110,24,cols+' across',16,ice)+
   repeat(rows,r=>repeat(cols,c=>rect(x0+c*width+1,y0+r*width+1,width-2,width-2,j===2&&c>=n?gold:r%2?ice:mint,3)))+
   label(110,175,rows+(rows===1?' row':' rows'),16,ice)+line('M218 18V172','#477380')+
   label(305,36,'x = '+n,17,gold)+label(305,75,eq,29)+label(305,109,read,21)+chip(305,149,122,rows*cols+' tiles',gold),
   eq+' gives '+read+' = '+rows*cols+'. '+['Two rows of x tiles.','A square with x tiles along each side.','Start with x tiles, then add two.'][j]+(n===2?' Compare all three rules. Will they still agree for x = 5?':' Try x = 2. How many rules agree now?'));
 }
 // Retain the sign of each term while matching letters and powers.
 function like([i,j]){
  const a=[1,4,6][i],x=['x','x²','xy'][j],b=4-a;
  const expression='4'+x+' + 3y − '+coeff(a,x)+' + y';
  const ans=poly([b,x],[4,'y']);
  return scene(label(200,32,expression,22)+line('M16 50H384','#477380')+
   chip(58,82,84,coeff(4,x),mint)+chip(151,82,84,coeff(-a,x),mint)+label(227,89,'→',24)+chip(308,82,100,coeff(b,x),mint)+
   chip(58,125,84,'3y',gold)+chip(151,125,84,'+ y',gold)+label(227,132,'→',24)+chip(308,125,100,'4y',gold)+
   label(200,175,ans,22),expression+' = '+ans+'. '+(b?'Keep '+x+' and add its signed coefficients.':'The '+x+' terms cancel.')+' One y has a coefficient of 1.');
 }
 function factors([i,j]){
  const a=[2,3,4,6][i],x=['a','b','ab'][j],ans=['a²','ab','a²b'][j],product=12*a+ans;
  return scene(label(200,29,'12a × '+a+x,22)+
   chip(86,65,118,'12 × '+a,ice)+chip(314,65,118,'a × '+x,mint)+
   line('M86 84V99H157M314 84V99H243',paper,2)+
   chip(200,99,100,product,gold)+
   label(200,147,'Reverse the multiplication',16,mint)+label(200,174,product+' ÷ ('+a+x+') = 12a',20),
   'Multiply the coefficients to get '+12*a+'. Combine the letters to get '+ans+'. Dividing by the same non-zero factor undoes the product.');
 }
 function indices([i,j]){
  const n=[2,3,4][i];
  if(j===3){
   const a=power('x',n),result='3'+power('x',n-1)+'y';
   return scene(label(200,29,'6'+a+'y² ÷ (2xy)',22)+
    chip(66,74,110,'6 ÷ 2',ice)+chip(200,74,123,a+' ÷ x',mint)+chip(334,74,110,'y² ÷ y',gold)+
    label(66,123,'3',20,ice)+label(200,123,power('x',n-1),20,mint)+label(334,123,'y',20,gold)+
    label(200,169,result,24),
    'Take x and y to be non-zero. Divide the numbers. For each letter, subtract the index in the divisor. '+n+' − 1 = '+(n-1)+' for x, and 2 − 1 = 1 for y. The result is '+result+'.');
  }
  const left=power('x',n),target=[left+' × x²',left+' ÷ x²','('+left+')²'][j];
  const m=[n+2,n-2,2*n][j],value=power('x',m)||'1';
  const row=(c,y,colour,cut=0)=>repeat(c,t=>{
   const x=200-(c-1)*22+t*44;
   return chip(x,y,37,'x',colour)+(t<cut?line('M'+(x-15)+' '+(y+15)+'l30 -30',navy,3):'');
  });
  return scene(label(200,30,target,22)+row(n,62,ice,j===1?2:0)+
   (j===1?line('M103 93H297'):label(200,98,j===2?'multiplied by':'times',15))+
   row(j===2?n:2,125,mint,j===1?2:0)+
   label(200,174,target+' = '+value,21,gold),
   ['There are '+m+' factors of x. Add the powers.',n===2?'For non-zero x, a quantity divided by itself is 1. This also explains x⁰ = 1.':'Cancel two matching pairs, one factor above and one below the bar per pair. Here x must be non-zero.','Two copies of '+left+' give '+m+' factors of x. Multiply the powers.'][j]+' '+target+' = '+value+'.');
 }
 function negatives([i,j]){
  const x=[-3,-1,0,3][i],p='('+signed(x)+')';
  const form=['2x²','(2x)²','2 − x','x³'][j];
  const rewrite=['2 × '+p+'²','(2 × '+p+')²','2 − '+p,p+'³'][j];
  const next=['2 × '+x*x,'('+signed(2*x)+')²',x<0?'2 + '+(-x):'2 − '+x,p+' × '+p+' × '+p][j];
  const value=[2*x*x,(2*x)**2,2-x,x**3][j];
  return scene(chip(80,32,105,'x = '+signed(x),gold)+chip(288,32,153,form,mint)+
    line('M80 52V64H288V52M200 64V77M195 72L200 77L205 72')+label(200,103,rewrite,23)+
    label(200,136,next,20,ice)+label(200,172,'= '+signed(value),25,gold),
    'For x = '+signed(x)+', '+form+' = '+rewrite+' = '+signed(value)+'. '+['Only x is squared.','The entire product is squared.',x<0?'Subtracting a negative means adding its opposite.':'Subtract x from 2. Try a negative value next.','A cube uses three equal factors.'][j]);
 }
 function brackets([i,j]){
  const x=[6,12,18,-12][i],a=[3*(x+6),3*x+6,(x+6)/3,x+6/3][j];
  const calc=['3 × '+paren(x+6),signed(3*x)+' + 6',paren(x+6)+' ÷ 3',signed(x)+' + 2'][j];
  const form=['3(x + 6)','3x + 6','(x + 6) ÷ 3','x + 6 ÷ 3'][j];
  return scene(chip(72,36,105,'x = '+x,gold)+
   (j<2?label(265,44,form,22):j===2?label(265,25,'x + 6',19)+line('M230 32H300')+label(265,53,3,19):label(236,42,'x +',22)+label(279,25,6,19)+line('M263 32H295')+label(279,53,3,19))+
   label(200,91,['Add inside the brackets','Multiply 3 by x','Add the whole top row','Divide 6 by 3'][j],18,mint)+
   label(200,127,calc,23)+label(200,169,'= '+a,26,gold),
   form+' becomes '+calc+' = '+a+'. Change the grouping and compare the results.');
 }

 function formula([i,j]){
  const h=[2,4,6,8][i],rate=[3,5,7][j],paid=h*rate+8;
  const xCost=8*5,xRate=rate*5;
  return scene(label(200,28,'Boat hire · cost in rials',19)+
   label(200,56,'8 once + '+rate+' each hour',18,ice)+
   rect(24,80,xCost,37,gold,3)+repeat(h,k=>rect(24+xCost+k*xRate,80,xRate-1,37,mint,3))+
   label(44,105,'8',18,navy)+repeat(h,k=>label(24+xCost+(k+.5)*xRate,105,rate,16,navy))+
   label(200,147,'8 + '+h+' × '+rate+' = '+paid,21,gold)+
   label(200,174,'('+paid+' − 8) ÷ '+rate+' = '+h+' hours',17),
   h+' hours cost '+paid+' rials. To find the hours from the cost, remove the one-off fee of 8 rials and divide by the hourly rate.');
 }
 function pick(q,options,hint,why,...diagnostics){
  return {q,options,answer:0,hint,why,wrong:['',...diagnostics]};
 }
 const number=(q,answer,hint,why)=>({q,answer,hint,why});
 const add=entry=>studioPacks.push({subject:'mathematics',...entry});
 add({
  id:'algebra-notation',title:'Read algebraic notation',goal:'Translate words into letters, signs and powers, then test the rule with tiles.',
  controls:[control('Value of x','3','4','5','2'),control('Build with tiles','2x','x²','x + 2')],model:notation,
  steps:[
   ['Name the unknown','Each full boat carries p passengers. We use p to stand for this number.'],
   ['Identify the operation','Three full boats carry p + p + p passengers. Shorten 3 × p to 3p.'],
   ['Keep the order','Four passengers leave the group. The number remaining is 3p − 4. Read the order carefully. ‘Four less than 3p’ starts with 3p.'],
   ['Test with a value','Try p = 6. Then 3p − 4 = 3 × 6 − 4 = 14. Six squared, 6², would mean 6 × 6.']
  ],
  make(n){
   const r=Math.floor(n/8),k=3+r%7,x='xmpzt'[r%5];
   switch(n%8){
    case 0:return pick('Which expression means '+k+' times '+x+'?', [k+x,x+' + '+k,power(x,k)],
      'Think of '+k+' equal groups.','The multiplication sign between a number and a letter can be left out. '+k+' × '+x+' = '+k+x+'.',
      'That adds a fixed amount. Look for multiplication.','A power multiplies the letter by itself repeatedly.');
    case 1:return pick('Which expression means '+k+' less than '+x+'?', [x+' − '+k,k+' − '+x,k+x],
      'Which quantity do you start with?','Start with '+x+' and remove '+k+'. This gives '+x+' − '+k+'.',
      'Check which quantity comes first.','This means equal groups.');
    case 2:return pick('Which expression means '+k+' divided by '+x+'? Assume '+x+' is non-zero.',[k+' ÷ '+x,x+' ÷ '+k,k+x],
      'Read the words in order.','The starting amount is '+k+'. The divisor is '+x+', so write '+k+' ÷ '+x+'.',
      'This swaps the starting amount and divisor.','Writing them side by side means multiply.');
    case 3:return pick('Write '+k+' times the square of '+x+'.',[k+x+'²','('+k+x+')²','2'+x+' + '+k],
      'What exactly gets squared?','Square '+x+' first, then take '+k+' copies. The result is '+k+x+'².',
      'The brackets make the number part of the square as well.','Twice a letter and its square are different rules.');
    case 4:return pick('A box has '+x+' rows of b beads each. Which expression counts every bead?',[x+'b',x+' + b',x+'²'],
      'Number of groups times the size of each group.','Each row holds b beads. Multiply '+x+' by b to get '+x+'b.',
      'Test your rule with two rows of three.','The number of rows and the row length can differ.');
    case 5:return pick('Which rule takes the square root of '+x+' first, then subtracts '+k+'? Assume '+x+' is positive.', ['√('+x+') − '+k,'√('+x+' − '+k+')',x+'² − '+k],
      'Read what lies inside the root.','Only '+x+' goes under the root. The subtraction happens afterwards, giving √('+x+') − '+k+'.',
      'This subtracts before taking the root.','Squaring and taking a square root are different operations.');
    case 6:return pick('A robot uses '+k+' bolts per wheel. W counts wheels and B counts bolts. Which equation gives B?', ['B = '+k+'W','W = '+k+'B','B = W + '+k],
      'What should one wheel need?','Multiply wheels by '+k+' bolts per wheel. B = '+k+'W.',
      'This would give several wheels per bolt.','Each extra wheel needs a whole new group of bolts.');
    default:return number('Compare 2'+x+' and '+x+'² when '+x+' = '+k+'. How much larger is the square?', k*k-2*k,
     'Calculate the two results separately. Subtract the smaller from the larger.',k+'² = '+k*k+' and 2 × '+k+' = '+2*k+'. The difference is '+(k*k-2*k)+'.');
   }
  },
  apply:'Draw a tile pattern with x identical groups and a fixed extra strip. Write a rule and describe the group size and the strip length.',
  criteria:['My letter stands for the number of groups.','My rule multiplies the group count by its size and adds the strip once.','I counted the tiles for two different group counts to check my rule.']
 });

 add({
  id:'algebra-terms',title:'Collect like terms',goal:'Group matching letters and powers, keeping each sign attached to its term.',
  controls:[control('Subtract this many','1','4','6'),control('Type of term','x','x²','xy')],model:like,
  steps:[
   ['Take each sign along','Simplify 3a² + 5a − 7a² + a + 9. Mark the five terms as 3a², +5a, −7a², +a and +9.'],
   ['Sort exact matches','Group 3a² with −7a² and 5a with a. Keep 9 separate. The term a means 1a.'],
   ['Combine the counts','3 − 7 = −4 and 5 + 1 = 6. The simplified expression is −4a² + 6a + 9.'],
   ['Check your result','With a = 2, the original gives 12 + 10 − 28 + 2 + 9 = 5. The result gives −16 + 12 + 9 = 5.']
  ],
  make(n){
   const r=Math.floor(n/6),a=2+r%6,b=a+3+r%4,c=1+r%5,L=coeff(a,'x'),R=coeff(b,'x');
   switch(n%6){
    case 0:return pick('Simplify '+L+' − '+R+' + x.',[coeff(a-b+1,'x'),coeff(b-a+1,'x'),coeff(a+b+1,'x')],
     'A single x counts as one. Keep the minus with the term after it.',a+' − '+b+' + 1 = '+signed(a-b+1)+'. Keep the same letter to get '+coeff(a-b+1,'x')+'.',
     'The order of the subtraction has been reversed.','The middle term removes copies of x.');
    case 1:return pick('Collect like terms in '+L+' + '+c+' − '+coeff(b,'y')+' + x + '+coeff(c,'y')+'.',
     [poly([a+1,'x'],[c-b,'y'],[c,'']),poly([a+1,'x'],[c+b,'y'],[c,'']),poly([a+c+1,'x'],[c-b,'y'])],
     'Use one group for x, another for y and a third for the number on its own.',
     'The counts are '+a+' + 1 for x and −'+b+' + '+c+' for y. Keep the constant '+c+'. The result is '+poly([a+1,'x'],[c-b,'y'],[c,''])+'.',
     'The first y term has a negative sign.','A number without a letter stays separate.');
    case 2:return pick('Simplify '+a+'x² + x + '+b+'x² − '+(c+1)+'x.',
     [poly([a+b,'x²'],[-c,'x']),poly([a+b,'x⁴'],[-c,'x']),poly([a+b-c,'x²'])],
     'Which terms have the same power?','The squared terms add to '+(a+b)+'x². The other terms give '+coeff(-c,'x')+'. Together this makes '+poly([a+b,'x²'],[-c,'x'])+'.',
     'The power stays the same when adding matching terms.','An x term and an x² term cannot be combined.');
    case 3:return pick('Simplify '+a+'ab + '+b+'ba − '+a+'ab.',[b+'ab',b+'a²b²',(a+a+b)+'ab'],
     'Look for opposite terms. Changing the order of factors keeps their product the same.',
     'The first and last terms cancel, leaving '+b+'ba. Since b × a = a × b, this is '+b+'ab.',
     'That would come from multiplying two ab factors.','The last term is negative.');
    case 4:return pick('A rectangle has sides x + '+c+' and '+a+'x + 2. Which expression gives its perimeter?',
     [poly([2*(a+1),'x'],[2*(c+2),'']),poly([a+1,'x'],[c+2,'']),poly([2*(a+1),'x'],[c+2,''])],
     'A rectangle has two of each side. Double both terms on each side.',
     'One length and one width total '+poly([a+1,'x'],[c+2,''])+'. Double that to get '+poly([2*(a+1),'x'],[2*(c+2),''])+'.',
     'This counts only two of the four sides.','The constant lengths need doubling too.');
    default:return number('After simplifying '+b+'xy − '+L+' + '+a+'yx + x, what is the coefficient of xy?',a+b,
      'Look for both orders of the same pair of letters.','xy and yx are the same product. '+b+' + '+a+' = '+(a+b)+'. The single x terms are a separate group.');
   }
  },
  apply:'Design a triangular sail with one side x + 3, one side 2x and a third side of your choice. Set x = 4. Check any two lengths add to more than the third.',
  criteria:['I added all three sides to get a perimeter rule.','I collected matching terms and kept the constants separate.','With x = 4 the rule gives the same total as my three lengths.']
 });
 add({
  id:'algebra-products',title:'Multiply and cancel factors',goal:'Simplify algebraic products and quotients, then work backwards to recover a missing factor.',
  controls:[control('Number in the second factor','2','3','4','6'),control('Letters in the second factor','a','b','ab')],model:factors,
  steps:[
   ['Multiply numbers first','For 3a × 4ab, work out 3 × 4 = 12.'],
   ['Count each letter','a × a × b = a²b. Put the number first to get 12a²b.'],
   ['Divide to check','Take a and b to be non-zero. Divide 12a²b by 4ab. Divide 12 by 4 and cancel one a and one b to leave 3a.'],
   ['Keep any leftover divisor','For 12a ÷ (4ab), the number part is 3. Cancelling a still leaves b underneath. The result is 3/b.']
  ],
  make(n){
   const r=Math.floor(n/6),a=3+r%6,b=2+r%5,p=a*b;
   switch(n%6){
    case 0:return pick('Multiply '+a+'a by '+b+'ab.',[p+'a²b',p+'ab',(a+b)+'a²b'],
     'Multiply the numbers. Count how often each letter appears.',a+' × '+b+' = '+p+' and a × a × b = a²b. This gives '+p+'a²b.',
     'There are two copies of a in the product.','The coefficients are multiplied.');
    case 1:return pick('For non-zero a and b, simplify '+p+'ab ÷ ('+b+'a).',[a+'b',a+'a',p+'b'],
     'Expand the numerator and cancel the same factors above and below.',p+' ÷ '+b+' = '+a+'. The a cancels and the b remains, giving '+a+'b.',
     'The divisor contains a. Which letter survives?','Divide the numbers as well.');
    case 2:return pick('For non-zero x and y, simplify '+p+'x ÷ ('+b+'xy).',[a+'/y',a+'y',String(a)],
     'When a letter appears only underneath, where should it stay?',
     'Divide '+p+' by '+b+' and cancel x. The y belongs to the divisor, so the result is '+a+'/y.',
     'The y is in the divisor. It stays below the fraction bar.','No y in the numerator can cancel the y below.');
    case 3:return pick('Fill the gap so that '+a+'x² × □ = '+p+'x²y for all x and y.',[b+'y',b+'xy',String(b)],
     'Which letter is still missing from the product?',p+' ÷ '+a+' = '+b+'. The x² is already present, so we only need '+b+'y.',
     'Another x would produce three x factors.','The product must contain a y.');
    case 4:return number('Multiply (½ × x) by '+(2*a)+'x. What is the coefficient of x²?',a,
     'What is half the number in front of the second x?','Half of '+2*a+' is '+a+' and x × x = x². This gives '+a+'x².');
    default:return pick('For non-zero x, choose the divisor that makes '+p+'x² ÷ □ = '+a+'x for every x.',[b+'x',a===b?p+'x':a+'x',b+'x²'],
      'Multiply the proposed divisor by the answer. Do you get the starting expression?',
      'The missing number is '+p+' ÷ '+a+' = '+b+'. One x is needed to turn x into x². The divisor is '+b+'x.',
      'Check the numerical division.','Dividing by x² cancels both x factors.');
   }
  },
  apply:'Make a multiplication puzzle using a numbered card, two a cards and one b card. Hide any two of the four cards, and show their combined product as a single blank.',
  criteria:['The product contains a²b.','My missing factor restores the product when multiplied by the visible cards.','I can check using non-zero values for a and b.']
 });

 add({
  id:'algebra-indices',title:'Powers and index laws',goal:'Use repeated factors to decide when to add, subtract or multiply powers.',
  controls:[control('Starting power of x','2','3','4'),control('Operation on the starting power','Multiply by x²','Divide by x²','Square it','Divide with x and y')],model:indices,
  steps:[
   ['Count the factors','x³ means x × x × x. Multiplying by x² adds two more factors. x³ × x² = x⁵.'],
   ['Match factors to divide','For non-zero x, x⁵ ÷ x² cancels two x factors, leaving x³. If more factors are below, x² ÷ x³ gives 1/x, also written x⁻¹.'],
   ['Repeat the entire bracket','(2x³)² means (2x³) × (2x³). Square 2 and double the number of x factors. The answer is 4x⁶.'],
   ['Use a different rule for addition','x³ + x³ counts two identical terms. This is 2x³.'],
   ['Combine the rules','For non-zero x, simplify (3x² × 4x³) ÷ (2x)². The numerator is 12x⁵ and the denominator is 4x². Divide the numbers and subtract the indices to get 3x³.']
  ],
  make(n){
   const r=Math.floor(n/6),a=3+r%6,b=2+r%5,c=2+r%3,u=power('x',a),v=power('x',b),w=power('x',a+b);
   switch(n%6){
    case 0:return number('Write '+u+' × '+v+' as one power of x. What is the new index?',a+b,
     'Count every x in both factors.',a+' + '+b+' = '+(a+b)+'. There are '+(a+b)+' factors of x in '+w+'.');
    case 1:return number('When x is non-zero, '+w+' ÷ '+v+' becomes one power of x. What is its index?',a,
     'Every x in the divisor cancels one in the numerator.',(a+b)+' − '+b+' = '+a+'. This leaves '+u+'.');
    case 2:return pick('Simplify ('+c+u+')².',[c*c+power('x',2*a),c+power('x',2*a),c*c+power('x',a+2)],
     'Write out the bracket twice.',c+' × '+c+' = '+(c*c)+' and '+a+' + '+a+' = '+(2*a)+'. This gives '+c*c+power('x',2*a)+'.',
     'The coefficient is inside the square too.','Each copy of the bracket contributes '+a+' factors of x.');
    case 3:return pick('Simplify '+a+'x²y × '+b+'xy³.',[a*b+'x³y⁴',a*b+'x²y³',(a+b)+'x³y⁴'],
     'Group the x factors and the y factors separately.',
     'The coefficients multiply to '+a*b+'. There are three x factors and four y factors, giving '+a*b+'x³y⁴.',
     'Count a factor with no visible power as power 1.','Multiply coefficients. Add indices for each matching letter.');
    case 4:return number('Simplify ('+u+' × '+v+') ÷ x², with x non-zero. What power of x remains?',a+b-2,
     'First combine the product inside the brackets. Now look at the divisor.',a+' + '+b+' − 2 = '+(a+b-2)+'. This gives '+power('x',a+b-2)+'.');
    default:return pick('For non-zero x and y, simplify '+(a*b)+w+'y² ÷ ('+b+v+'y).',[a+u+'y',a+u,a+w+'y'],
     'Split this into a number calculation, an x calculation and a y calculation.',
     (a*b)+' ÷ '+b+' = '+a+', '+w+' ÷ '+v+' = '+u+' and y² ÷ y = y. The result is '+a+u+'y.',
     'A single y remains after cancelling.','The divisor also contains x factors. Cancel them.');
   }
  },
  apply:'Use letter cards to compare (x³)², x³ × x² and x³ + x³. Record the three different results. Check again with x = 2.',
  criteria:['I counted six x factors for the first product and five for the second.','I kept the same power when adding like terms.','My numerical check gives 64, 32 and 16.']
 });
 add({
  id:'algebra-negative',title:'Substitute negative numbers',goal:'Replace a letter with a signed number and decide what the minus sign or power acts on.',
  controls:[control('Value of x','−3','−1','0','3'),control('Expression','2x²','(2x)²','2 − x','x³')],model:negatives,
  steps:[
   ['Keep the sign inside','For x = −4, write 3x² − 1 as 3 × (−4)² − 1. The brackets keep the sign with the 4.'],
   ['Square first','(−4)² = (−4) × (−4) = 16.'],
   ['Multiply, then subtract','3 × 16 − 1 = 48 − 1 = 47.'],
   ['Try moving the brackets','(3x)² − 1 squares the whole product. (−12)² − 1 = 143. Moving the brackets changes what is squared.']
  ],
  make(n){
   const r=Math.floor(n/8),a=2+r%8,b=3+r%6,c=2+r%4,neg='(−'+a+')',given='For x = −'+a+', find ';
   switch(n%8){
    case 0:return number(given+b+' − x.',b+a,'Removing a negative moves you in the positive direction.',b+' − '+neg+' = '+b+' + '+a+' = '+(b+a)+'.');
    case 1:return number(given+'−'+c+'x + '+b+'.',c*a+b,'Write a multiplication sign after the coefficient.',
     '−'+c+' × '+neg+' + '+b+' = '+c*a+' + '+b+' = '+(c*a+b)+'.');
    case 2:return number(given+c+'x².',c*a*a,'Only the letter is squared.',c+' × '+neg+'² = '+c+' × '+a*a+' = '+c*a*a+'.');
    case 3:return number(given+'('+c+'x)².',(c*a)**2,'Multiply inside the brackets first.',
     '('+c+' × '+neg+')² = (−'+c*a+')² = '+(c*a)**2+'.');
    case 4:return number(given+'x³ + '+b+'.',b-a**3,'There are three negative factors in a negative number cubed.',
     neg+' × '+neg+' × '+neg+' = −'+a**3+'. Adding '+b+' gives '+signed(b-a**3)+'.');
    case 5:return number('If x = −'+a+' and y = '+b+', calculate xy − x.',-a*b+a,
     'Write both values before you multiply. Keep the minus in front of the second x.',
     neg+' × '+b+' − '+neg+' = −'+a*b+' + '+a+' = '+signed(-a*b+a)+'.');
    case 6:return number('If y = '+c+'x + '+b+', fill in the value of y for the table row x = −'+a+'.',b-a*c,
     'Multiply first, then move right on the number line to add.',
     c+' × '+neg+' + '+b+' = −'+a*c+' + '+b+' = '+signed(b-a*c)+'.');
    default:return number('When x = −'+a+', calculate −x².',-(a**2),
     'The minus before the letter sits outside the square.',
     'Square the whole value of x to get '+a*a+'. Then take its opposite, −'+a*a+'.');
   }
  },
  apply:'Make a five-row table for y = 4x − 2, using x from −2 to 2 in steps of 1. Predict the next row and test it.',
  criteria:['My first row gives −10.','Each step of 1 in x changes y by 4.','The row for x = 0 gives −2.']
 });

 add({
  id:'algebra-grouping',title:'Brackets and fraction bars',goal:'Follow the order of operations and recognise exactly what a fraction bar groups together.',
  controls:[control('Value of x','6','12','18','−12'),control('Compare expressions','3(x + 6)','3x + 6','(x + 6) ÷ 3','x + 6 ÷ 3')],model:brackets,
  steps:[
   ['Look at the whole numerator','For (x + 6) ÷ 3, the whole expression x + 6 sits above the fraction bar. Work out that amount first.'],
   ['Replace the letter','Use x = 6. The numerator becomes 6 + 6 = 12.'],
   ['Divide the result','12 ÷ 3 = 4.'],
   ['Move the bar','In x + 6 ÷ 3 only 6 is divided by 3. Now the result is 6 + 2 = 8.'],
   ['Check a negative input','Try x = −12. The long bar gives (−12 + 6) ÷ 3 = −2. The short bar gives −12 + 2 = −10.']
  ],
  make(n){
   const r=Math.floor(n/7),a=2+r%7,b=2+r%4,c=3+r%5,x=b*c;
   switch(n%7){
    case 0:return number('For x = '+a+', calculate '+b+'(x + '+c+').',b*(a+c),
     'Add the two values in the brackets before multiplying.',b+' × ('+a+' + '+c+') = '+b+' × '+(a+c)+' = '+b*(a+c)+'.');
    case 1:return number('For x = '+a+', calculate '+b+'x + '+c+'.',b*a+c,
     'Which part follows the coefficient immediately?',b+' × '+a+' + '+c+' = '+b*a+' + '+c+' = '+(b*a+c)+'.');
    case 2:return number('If m = −'+x+', calculate ('+a*b+' − m) ÷ '+b+'.',a+c,
     'Subtract the negative value before dividing.', '('+a*b+' − (−'+x+')) ÷ '+b+' = '+(a*b+x)+' ÷ '+b+' = '+(a+c)+'.');
    case 3:return number('If m = −'+x+', calculate '+a*b+' − m ÷ '+b+'.',a*b+c,
     'Only m is divided. Find this quotient before subtracting it.',a*b+' − (−'+x+') ÷ '+b+' = '+a*b+' − (−'+c+') = '+(a*b+c)+'.');
    case 4:return number('If h = −'+a+' and t = '+(b*c-1)+', work out (t + 1) ÷ (h + '+(a+b)+').',c,
     'Calculate both brackets separately. Then divide the first by the second.',
     'The top is '+(b*c-1)+' + 1 = '+b*c+'. The bottom is −'+a+' + '+(a+b)+' = '+b+'. So '+b*c+' ÷ '+b+' = '+c+'.');
    case 5:return number('For p = '+(a+0.5)+' and q = 0.5, calculate '+b+'(p − q).',a*b,
      'Subtract the decimals inside the brackets first.',b+' × ('+(a+0.5)+' − 0.5) = '+b+' × '+a+' = '+a*b+'.');
    default:return number('For t = '+a+', how much larger is '+b+'(t + '+c+') than '+b+'t + '+c+'?',(b-1)*c,
     'Evaluate both expressions before comparing.',b+' × '+(a+c)+' = '+b*(a+c)+' and '+b*a+' + '+c+' = '+(b*a+c)+'. The difference is '+(b-1)*c+'.');
   }
  },
  apply:'Draw two fraction bars for (x + 8) ÷ 2 and x + 8 ÷ 2. Set x = 12 and check how far each bar stretches.',
  criteria:['I put both terms above the first bar.','Only 8 is above the second bar.','My results are 10 and 16.']
 });
 add({
  id:'algebra-formulas',title:'Run a formula forwards and backwards',goal:'Find a total or undo the calculation to recover a missing measurement.',
  controls:[control('Hours','2','4','6','8'),control('Rials per hour','3','5','7')],model:formula,
  steps:[
   ['Name the changing quantity','A boat costs 8 rials to book and 3 rials per hour. Let h be the hours. The cost in rials is C = 8 + 3h.'],
   ['Run it forwards','For 4 hours, replace h with 4. C = 8 + 3 × 4 = 20 rials.'],
   ['Run it backwards','If the total is 26 rials, subtract the fixed 8 first. The 18 rials left pay for 18 ÷ 3 = 6 hours.'],
   ['Check with the original rule','8 + 3 × 6 = 26. The total matches.'],
   ['Write the reverse rule','Start with C = 8 + 3h. Subtract 8 from both sides, giving C − 8 = 3h. Divide both sides by 3 to get h = (C − 8) ÷ 3.']
  ],
  make(n){
   const r=Math.floor(n/8),a=2+r%9,b=3+r%6,c=5+r%8,x=5*(r%10-5),f=x*9/5+32;
   switch(n%8){
    case 0:return number('Kayak hire costs '+c+' rials once plus '+b+' per hour. Work out the cost in rials for '+a+' hours.',c+b*a,
     'Multiply the hourly rate by time, then add the booking fee once.',b+' × '+a+' = '+b*a+' rials. Add '+c+' to get '+(b*a+c)+' rials.');
    case 1:return number('A club charges '+c+' rials to join, then '+b+' rials per session. A member has paid '+(c+b*a)+' rials in total. How many sessions did they pay for?',a,
     'Remove the joining fee first.',(c+b*a)+' − '+c+' = '+a*b+'. The number of sessions is '+a*b+' ÷ '+b+' = '+a+'.');
    case 2:return number('For a rectangle, P = 2L + 2W. If L = '+(a+b)+' m and W = '+b+' m, what is P in metres?',2*a+4*b,
     'The two lengths and two widths all count.', 'P = 2 × '+(a+b)+' + 2 × '+b+' = '+2*(a+b)+' + '+2*b+' = '+(2*a+4*b)+' m.');
    case 3:return number('Printing cost in baisa is C = 4p + 15q. Find C for '+a+' plain pages (p) and '+b+' colour pages (q).',4*a+15*b,
     'Work out each type of page separately.', 'C = 4 × '+a+' + 15 × '+b+' = '+4*a+' + '+15*b+' = '+(4*a+15*b)+' baisa.');
    case 4:return number('Use F = 1.8C + 32. What temperature in °F matches '+signed(x+1)+' °C?',(9*(x+1)+160)/5,
     'Multiply the Celsius value by 1.8 first.', '1.8 × ('+signed(x+1)+') = '+signed((x+1)*9/5)+'. Add 32 to get '+signed((9*(x+1)+160)/5)+' °F.');
    case 5:return number('Use F = 1.8C + 32. Find the temperature in °C when F = '+signed(f)+'.',x,
     'Undo the addition before undoing the multiplication.',signed(f)+' − 32 = '+signed(f-32)+'. Now '+signed(f-32)+' ÷ 1.8 = '+signed(x)+' °C.');
    case 6:return number('Find the mean of '+a+'x², '+(a+1)+'x² and '+(a+2)+'x² when x = −'+b+'.',(a+1)*b*b,
     'Add the coefficients and divide by three. Then substitute the signed value.',
     'The mean coefficient is ('+a+' + '+(a+1)+' + '+(a+2)+') ÷ 3 = '+(a+1)+'. The mean is '+(a+1)+' × (−'+b+')² = '+(a+1)*b*b+'.');
    default:return number('For a square of area A square metres, the side length in metres is √A. The side is cut shorter by '+a+' m. If A = '+(a+b)**2+', what is the new length in metres?',b,
     'Find the side length first. Then shorten it.',
     '√'+(a+b)**2+' = '+(a+b)+' because '+(a+b)+' × '+(a+b)+' = '+(a+b)**2+'. The new length is '+(a+b)+' − '+a+' = '+b+' m.');
   }
  },
  apply:'Invent a fixed fee and an hourly rate for hiring a boat. Pick a whole number of hours. Work out the cost and write the reverse calculation.',
  criteria:['My formula states the units.','The fee appears only once.','Starting from the total, I recovered my original number of hours.']
 });

 // The selected row, its calculation and its plotted point always share the same x.
 const lines=[[2,1],[1,3],[2,0],[-2,1]];
 const lineName=([m,b])=>'y = '+poly([m,'x'],[b,'']);
 const lineValue=(m,x,b)=>signed(m)+' × ('+signed(x)+')'+(b<0?' − '+(-b):b?' + '+b:'');
 function tablePlot([i,j]){
  const [m,b]=lines[i],xs=[-2,-1,0,1,2],x=xs[j],y=m*x+b;
  const X=t=>295+t*34,Y=t=>96-14*t;
  const points=xs.map(t=>[X(t),Y(m*t+b)]);
  const plot=xs.map(t=>line('M'+X(t)+' 16V176','#406775',1)).join('')+
   repeat(11,t=>line('M216 '+Y(t-5)+'H374','#406775',1))+
   line('M217 96H374M295 12V178',ice,1.4)+label(387,81,'x',15)+label(307,15,'y',15)+
   line('M'+points[0].join(' ')+'L'+points[4].join(' '),mint,2.6)+
   '<path d="M295 '+Y(y)+'H'+X(x)+'V96" fill="none" stroke="'+gold+'" stroke-width="2" stroke-dasharray="4 4"/>'+
   points.map(([a,b],k)=>'<circle cx="'+a+'" cy="'+b+'" r="'+(k===j?7:4)+'" fill="'+(k===j?gold:mint)+'" stroke="'+navy+'" stroke-width="1.5"/>').join('')+
   label(206,101,'−2',14)+label(382,101,'2',14)+label(280,115,'0',14)+label(279,31,'5',14)+label(279,171,'−5',14);
  const table=label(93,22,lineName(lines[i]),20,mint)+label(55,46,'x',16)+label(133,46,'y',16)+
   xs.map((t,k)=>(k===j?rect(18,52+k*26,152,25,gold,5):'')+label(55,70+k*26,signed(t),17,k===j?navy:paper)+label(133,70+k*26,signed(m*t+b),17,k===j?navy:paper)).join('');
  return scene(table+plot,'At x = '+signed(x)+', y = '+lineValue(m,x,b)+' = '+signed(y)+'. The point is ('+signed(x)+', '+signed(y)+'). Each step of 1 to the right moves the line '+(m>0?'up ':'down ')+Math.abs(m)+'.');
 }
 add({
  id:'algebra-table',title:'Plot a table of values',goal:'Substitute signed numbers and see each (x, y) pair on a straight line.',
  controls:[control('Rule',...lines.map(lineName)),control('Input x','−2','−1','0','1','2')],model:tablePlot,
  steps:[
   ['Choose an input','For y = 2x + 1, start at x = −2. Write y = 2 × (−2) + 1.'],
   ['Calculate the output','Multiply first. The output is −4 + 1 = −3. Put −3 beside −2 in the table.'],
   ['Plot the pair','Start at (0, 0). Move two units left, then three down. Mark (−2, −3).'],
   ['Test the pattern','When x rises to −1, y becomes −2 + 1 = −1. The output rose by 2. Try x = 0 and check that y rises by 2 again.']
  ],
  make(n){
   const r=Math.floor(n/6),m=2+r%4,b=1+r%7,x=-(2+r%6),y=m*x+b,rule=lineName([m,b]);
   switch(n%6){
    case 0:return number('Complete the table for '+rule+'. What is y when x = '+signed(x)+'?',y,'Replace x in brackets. Multiply before adding.',lineValue(m,x,b)+' = '+signed(m*x)+' + '+b+' = '+signed(y)+'.');
    case 1:return number('The line '+rule+' crosses the y-axis where x = 0. What is y there?',b,'The product of a number and zero is zero.',m+' × 0 + '+b+' = '+b+'. The point is (0, '+b+').');
    case 2:{
     const a=x-1,c=m*a-b;
     return pick('Which point belongs to '+lineName([m,-b])+' when x = '+signed(a)+'?',['('+signed(a)+', '+signed(c)+')','('+signed(c)+', '+signed(a)+')','('+signed(a)+', '+signed(m*a+b)+')'],
      'Write x first. Calculate y using the signed input.',lineValue(m,a,-b)+' = '+signed(c)+'. Write the input first and the output second.','These coordinates are in reverse order.','Subtract the constant after multiplying.');
    }
    case 3:return number('For '+rule+', y = '+signed(y)+'. Which x gives this output?',x,'Undo the addition, then undo the multiplication.',signed(y)+' − '+b+' = '+signed(m*x)+'. Dividing this by '+m+' gives '+signed(x)+'.');
    case 4:return number('On '+lineName([-m,b])+', x increases by 1. By how many units does y fall?',m,'Look at the number multiplying x. The answer is a positive distance.', 'From x = 0 to x = 1 the output moves from '+b+' to '+signed(b-m)+'. It falls by '+m+'.');
    default:return number('A table has (0, '+b+'), (1, '+(b+m)+') and (2, '+(b+2*m)+'). The points lie on a straight line. Find y at x = 3.',b+3*m,'Find the increase between consecutive outputs.', 'Each step adds '+m+'. The next output is '+(b+2*m)+' + '+m+' = '+(b+3*m)+'.');
   }
  },
  apply:'Choose a rule from the graph. Predict the output at x = 3, just beyond the table. Check it by substitution.',
  criteria:['I wrote the rule and my prediction.','I used the change from one row to the next.','I checked by replacing x with 3.']
 });

 // Sizes in the diagram are scaled from the actual side lengths.
 function splitArea([i,j,k]){
  const h=i+2,x=3+2*j,c=k+2,w=x+c,u=Math.min(28,280/w,84/h);
  const left=200-w*u/2,top=91-h*u/2,split=left+x*u;
  const expanded=poly([h,'x'],[h*c,'']),perimeter=poly([2,'x'],[2*c+2*h,'']);
  return scene(label(200,21,'Width = x + '+c,17)+
   rect(left,top,x*u,h*u,mint,0)+rect(split,top,c*u,h*u,gold,0)+line('M'+split+' '+top+'v'+h*u,navy,2)+
   label(left-22,97,h,18)+label((left+split)/2,97,h+'x',18,navy)+label(split+c*u/2,97,h*c,18,navy)+
   label((left+split)/2,top-7,'x = '+x,16,ice)+label(split+c*u/2,top-7,c,16,gold)+
   label(200,174,h+'(x + '+c+') = '+expanded+' = '+h*w,18),
   'Area in square units is '+h+' × '+x+' + '+h+' × '+c+' = '+h*w+'. The outside edge measures '+perimeter+' = '+2*(h+w)+' units. The dividing line is inside the shape.');
 }
 add({
  id:'algebra-area',title:'Expand and factorise a rectangle',goal:'Split the area into two parts and collect the outside lengths for the perimeter.',
  controls:[control('Height','2','3','4'),control('Width x of the first part','3','5','7'),control('Extra width','2','3','4')],model:splitArea,
  steps:[
   ['Measure one rectangle','Height 2 and width x + 2 give an area of 2(x + 2) square units.'],
   ['Cut at x','The first area is 2x. The second area is 2 × 2 = 4. Together they give 2x + 4. Both widths were multiplied by 2.'],
   ['Put it back together','Both terms in 2x + 4 contain the factor 2. Divide each by 2 inside the brackets to recover 2(x + 2).'],
   ['Trace the outer edge','Add the four sides. (x + 2) + 2 + (x + 2) + 2 = 2x + 8. At x = 3 the perimeter is 14 units and the area is 10 square units.']
  ],
  make(n){
   const r=Math.floor(n/6),m=2+r%5,b=2+r%7,x=3+r%6,part='(x + '+b+')',a=m+part,full=m+'x + '+m*b;
   switch(n%6){
    case 0:return pick('Expand '+a+'.',[full,m+'x + '+b,'x + '+m*b],'Multiply each term inside the brackets by '+m+'.',m+' × x + '+m+' × '+b+' = '+full+'.','Multiply the extra width as well.','The height also multiplies x.');
    case 1:return number('A rectangle is '+m+' units high and x + '+b+' units wide. When x = '+x+', what is its area in square units?',m*(x+b),'Find the whole width, then multiply by the height.',x+' + '+b+' = '+(x+b)+'. Area = '+m+' × '+(x+b)+' = '+m*(x+b)+'.');
    case 2:return pick('A rectangle has sides x + '+b+' and '+m+'. Which expression gives its perimeter?',
     ['2x + '+(2*b+2*m),'x + '+(b+m),'2x + '+(2*b+m)],'Trace two long sides and two short sides.','Double both side lengths. 2(x + '+b+') + '+2*m+' = 2x + '+(2*b+2*m)+'.','You have added just one of each side.','Count both sides of length '+m+'.');
    case 3:return number('Fill the gap so that '+full+' = '+m+'(x + □) for every x.',b,'Divide the constant by the common height.',m*b+' ÷ '+m+' = '+b+'. Multiplying out '+a+' restores both terms.');
    case 4:return number('The area is '+full+' square units. Keep the height at '+m+' and increase x by 1. How many square units are added?',m,'Imagine the new strip of width 1.', 'Its height is '+m+'. Its area is '+m+' × 1 = '+m+'.');
    default:return pick('Factorise '+(m+1)+'x − '+(m+1)*b+' using the greatest common integer factor.',
     [(m+1)+'(x − '+b+')',(m+1)+'(x + '+b+')',(m+1)+'(x − '+(m+1)*b+')'],'Keep the subtraction. Divide both terms by the common factor.', 'Both terms divide by '+(m+1)+'. Inside the brackets you get x − '+b+'.','Keep the minus sign.','The second term inside the brackets must also be divided.');
   }
  },
  apply:'Choose new lengths on the model. Write the area as a product and as a sum. Calculate the perimeter separately.',
  criteria:['Both area rules give the same result.','I counted each outside edge once.','I used square units for area and length units for perimeter.']
 });

 // Integer and decimal inputs are chosen to give exact terminating results.
 const compareOps=['s + t','s − t','st','s ÷ t','t ÷ s'];
 const compareResults=(s,t)=>[s+t,s-t,s*t,s/t,t/s].map(v=>Number(v.toFixed(6)));
 const paren=n=>n<0?'('+signed(n)+')':signed(n);
 function comparePlot([i,j,k]){
  const s=[4,2,1,-2][i],t=[0.5,2,0.1,-1][j],values=compareResults(s,t);
  const best=Math.max(...values),winners=compareOps.filter((_,n)=>values[n]===best);
  const show=(a,b)=>[a+' + '+b,a+' − '+b,a+' × '+b,a+' ÷ '+b,b+' ÷ '+a][k];
  const rows=compareOps.map((op,n)=>{
   const y=25+35*n,active=n===k;
   return (active?rect(6,y-18,158,31,gold):'')+label(51,y+3,op,17,active?navy:paper)+label(127,y+3,signed(values[n]),17,active?navy:mint);
  }).join('');
  const calc=show(paren(s),paren(t));
  return scene(rows+line('M173 12V178','#607a87')+label(285,38,'s = '+signed(s)+', t = '+signed(t),18)+
    label(285,80,compareOps[k],23,mint)+label(285,115,calc,19)+label(285,155,'= '+signed(values[k]),24,gold),
    compareOps[k]+' = '+calc+' = '+signed(values[k])+'. '+(winners.length===1?winners[0]+' is greatest.':winners.join(' and ')+' share the greatest value.')+' '+(s>0&&t>0&&t<1?'Dividing a positive number by a number between 0 and 1 increases it.':'Compare the two divisions. Which value is the divisor?'));
 }
 add({
  id:'algebra-compare',title:'Compare two-variable expressions',goal:'Substitute two values and compare the results of multiplying, adding, subtracting and dividing.',
  controls:[control('Value of s','4','2','1','−2'),control('Value of t','0.5','2','0.1','−1'),control('Show the working',...compareOps)],model:comparePlot,
  steps:[
   ['Write down both values','For s = 4 and t = 0.5, which is greater, st or s ÷ t?'],
   ['Calculate the product','st means s × t. Half of 4 is 2, so st = 2.'],
   ['Calculate the quotient','s ÷ t means 4 ÷ 0.5. There are eight halves in 4. Check by multiplying 8 × 0.5 = 4.'],
   ['Compare and reverse','8 is greater than 2. Reversing the division gives 0.5 ÷ 4 = 0.125. Try t = 2 and compare again.']
  ],
  make(n){
   const r=Math.floor(n/6),a=2+r%9,b=2+r%5,t=[0.5,0.25,0.1][r%3],times=Math.round(a/t);
   const product=Number((a*t).toFixed(2)),given='For s = '+a+' and t = '+t+', ';
   switch(n%6){
    case 0:return number(given+'find st.',product,'Letters side by side mean multiply.',a+' × '+t+' = '+product+'.');
    case 1:return number(given+'find s ÷ t.',times,'How many groups of size '+t+' fit into '+a+'?', times+' × '+t+' = '+a+', so '+a+' ÷ '+t+' = '+times+'.');
    case 2:return pick(given+'which expression has the greatest value?',['s ÷ t','st','s + t'],'Find all three values first.','The values are s ÷ t = '+times+', st = '+product+' and s + t = '+(a+t)+'.','Multiplying by '+t+' reduces the value.','Compare this small addition with division by '+t+'.');
    case 3:return number('For s = −'+a+' and t = '+b+', find t − s.',b+a,'Replace s in brackets first.',b+' − (−'+a+') = '+b+' + '+a+' = '+(a+b)+'.');
    case 4:return number('For s = '+a+' and t = −'+b+', calculate (s − t)².',(a+b)**2,'Work inside the brackets first.','('+a+' − (−'+b+'))² = '+(a+b)+'² = '+(a+b)**2+'.');
    default:return number('If s = '+a+' and t = −'+b+', work out 3s − 2t.',3*a+2*b,'Evaluate 3s and 2t separately.', '3 × '+a+' − 2 × (−'+b+') = '+3*a+' + '+2*b+' = '+(3*a+2*b)+'.');
   }
  },
  apply:'Keep s = 4. Compare st and s ÷ t for t = 0.5 and t = 2. Explain why the larger expression changes.',
  criteria:['I wrote both products and both quotients.','I checked each division by multiplying back.','I explained what happened on either side of t = 1.']
 });
})();
