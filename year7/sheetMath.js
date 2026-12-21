// Small, local spreadsheet language. Only the supplied grid is addressable.
// Formulas are parsed as data. No network, script execution or recursive cells.
const sheetMath=(()=>{
 const fail=message=>{throw new Error(message);};
 const operators=['=','<>','<','>','<=','>=','+','-','*','/','^'];
 const rank=op=>{const n=operators.indexOf(op);return n<0?0:n<6?1:n<8?2:n<10?3:4;};
 const names=['SUM','AVERAGE','MIN','MAX','COUNT','PRODUCT','IF','VLOOKUP'];
 const numberPattern=/^(?:\d+(?:\.\d*)?|\.\d+)$/;
 const reference=/^\$?([A-Z]{1,3})\$?([1-9]\d{0,6})$/;
 function column(s){return [...s].reduce((n,c)=>26*n+c.charCodeAt(0)-64,0);}
 function letters(n){
  let out='';
  while(n>0){--n;out=String.fromCharCode(65+n%26)+out;n=Math.floor(n/26);}
  return out;
 }
 function shift(formula,rows,cols=0){
  if(!Number.isSafeInteger(rows)||!Number.isSafeInteger(cols))return '#REF!';
  // Quoted strings and the fixed parts of mixed references pass through.
  return String(formula).replace(/"(?:[^"]|"")*"|“[^”]*”|(\$?)([a-z]{1,3})(\$?)([1-9]\d*)\b/gi,(token,cLock,c,rLock,r)=>{
   if(!c)return token;
   const x=column(c.toUpperCase())+(cLock?0:cols),y=Number(r)+(rLock?0:rows);
   return x<1||x>16384||y<1||y>1048576?'#REF!':cLock+letters(x)+rLock+y;
  });
 }

 function lex(raw){
  if(typeof raw!=='string'||!raw.trim().startsWith('='))fail('Start the formula with =.');
  if(raw.length>256)fail('Use a shorter formula in this practice sheet.');
  const s=raw.trim().slice(1).replace(/[“”]/g,'"');
  const word=/\s+|"(?:[^"]|"")*"|\$?[a-z]{1,3}\$?[0-9]+|[a-z]+|\d+(?:\.\d*)?|\.\d+|<>|<=|>=|[=<>+*/^%(),:;\-]/iy;
  const tokens=[];
  for(let i=0;i<s.length;){
   word.lastIndex=i;
   const t=word.exec(s)?.[0];
   if(!t){
    if(s[i]==='×')fail('Use * to multiply, for example =B2*C2.');
    if(s[i]==='÷')fail('Use / to divide, for example =B2/C2.');
    if(s[i]==='−'||s[i]==='–')fail('Use the keyboard minus sign (-) to subtract.');
    if(s[i]==='"')fail('Close the text with a second double quote.');
    if(s[i]==="'")fail('Use double quotes for text, for example "Yes".');
    if(s[i]==='!'||s[i]==='[')fail('Use cells on this sheet only.');
    fail('Check the symbols in the formula. Use * to multiply and / to divide.');
   }
   i=word.lastIndex;
   if(!t.trim())continue;
   tokens.push(t[0]==='"'?t:t===';'?',':t.toUpperCase());
  }
  return tokens;
 }

 // Parse first, then calculate. Only the chosen IF branch needs evaluating.
 // Recording all references while parsing also lets the UI highlight inputs.
 function parse(tokens,cells,dest,refs){
  let i=0;
  const take=t=>tokens[i]===t&&!!(++i);
  const close=()=>{if(!take(')'))fail('Close the brackets with ).');};
  const read=key=>{
   if(refs.length>=256)fail('Choose a smaller range.');
   refs.push(key);
   if(key===dest)fail('The answer cell '+key+' cannot refer to itself. Use the input cells.');
   if(!Object.prototype.hasOwnProperty.call(cells,key))fail(key+' is outside this practice sheet. Check the column and row.');
   const v=cells[key];
   if(v==null||v==='')return null;
   if(typeof v==='number'&&Number.isFinite(v))return v;
   if(typeof v==='string'&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v.trim())&&Number.isFinite(Number(v)))return Number(v);
   return String(v);
  };
  function atom(){
   if(take('(')){const node=expression();close();return node;}
   if(take('-'))return {sign:-1,arg:atom()};
   if(take('+'))return {sign:1,arg:atom()};
   const t=tokens[i++];
   if(!t||t===')'||t===',')fail('Complete the formula. A cell or value is missing.');
   const start=reference.exec(t);
   if(start){
    if(!take(':'))return {literal:read(t.replaceAll('$','')),fromCell:true};
    const end=reference.exec(tokens[i++]);
    if(!end)fail('Finish the range with a cell address, for example B2:B5.');
    const x=column(start[1]),y=+start[2],u=column(end[1]),v=+end[2];
    const width=Math.abs(x-u)+1,rows=Math.abs(y-v)+1,range=[];
    if(width*rows>256)fail('Choose a smaller range on this sheet.');
    for(let row=Math.min(y,v);row<=Math.max(y,v);row++)
     for(let col=Math.min(x,u);col<=Math.max(x,u);col++)range.push(read(letters(col)+row));
    return {range,width};
   }
   if(numberPattern.test(t))return {literal:Number(t)};
   if(t[0]==='"')return {literal:t.slice(1,-1).replaceAll('""','"')};
   if(t==='TRUE'||t==='FALSE')return {literal:t==='TRUE'};
   if(names.includes(t)){
    if(!take('('))fail('Open brackets after '+t+', then add the cells.');
    const args=[];
    do{args.push(expression());}while(take(','));
    close();return {fn:t,args};
   }
   if(t==='X')fail('Use * to multiply.');
   if(/^[A-Z]+$/.test(t)&&tokens[i]==='(')fail('Try a supported function such as SUM or AVERAGE.');
   if(t==='=')fail('Start with one = sign. For comparisons use =, >= or <=.');
   fail('Use a cell address such as B2, a number or a function. Put text in double quotes.');
  }
  function expression(level=1){
   let left=atom();
   while(take('%'))left={percent:left};
   // Excel groups operators of equal precedence from left to right.
   while(rank(tokens[i])>=level){
    const op=tokens[i++];
    left={op,left,right:expression(rank(op)+1)};
   }
   return left;
  }
  const tree=expression();
  if(i!==tokens.length){
   if(tokens[i]===')')fail('There is an extra closing bracket.');
   if(tokens[i][0]==='X')fail('Use * to multiply.');
   fail('Check the operator between cells. Use a colon for a range and a comma between function arguments.');
  }
  return tree;
 }

 const show=v=>v===null?'blank':typeof v==='boolean'?String(v).toUpperCase():String(v);
 const asNumber=v=>{
  if(v===null)return 0;
  if(typeof v==='number'||typeof v==='boolean')return Number(v);
  if(typeof v==='string'&&v.trim()&&Number.isFinite(Number(v)))return Number(v);
  fail('A text label cannot be used in this calculation. Select a number.');
 };
 const checked=v=>{
  if(!Number.isFinite(v))fail('This calculation has no finite result. Check the numbers and power.');
  return +v.toPrecision(15);
 };
 const equalKey=v=>typeof v==='string'?v.toUpperCase():v;
 const displayNumber=n=>n<0?'('+n+')':String(n);
 function evaluate(node){
  const scalar=child=>evaluate(child).value;
  if('literal' in node)return {value:node.literal};
  if(node.range)fail('Choose a function for the range, for example =SUM(B2:B5).');
  if(node.sign)return {value:checked(node.sign*asNumber(scalar(node.arg)))};
  if(node.percent)return {value:checked(asNumber(scalar(node.percent))/100)};
  if(node.op){
   const op=node.op;
   let a=scalar(node.left),b=scalar(node.right);
   if(rank(op)===1){
    const empty=x=>typeof x==='string'?'':typeof x==='boolean'?false:0;
    a=equalKey(a??empty(b));b=equalKey(b??empty(a));
    const order=x=>typeof x==='number'?0:typeof x==='string'?1:2;
    const cmp=order(a)-order(b)||(a===b?0:a<b?-1:1);
    return {value:({'=':!cmp,'<>':!!cmp,'<':cmp<0,'>':cmp>0,'<=':cmp<=0,'>=':cmp>=0})[op],
     work:show(a)+' '+op+' '+show(b)};
   }
   a=asNumber(a);b=asNumber(b);
   if(op==='/'&&b===0)fail('You cannot divide by zero. Check the divisor cell for zero or a blank.');
   if(op==='^'&&a===0&&b===0)fail('Zero to the power zero gives an error in Excel.');
   const result=op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:op==='/'?a/b:a**b;
   return {value:checked(result),work:displayNumber(a)+' '+({'*':'×','/':'÷','-':'−'}[op]||op)+' '+displayNumber(b)};
  }
  const {fn,args}=node;
  if(fn==='IF'){
   if(args.length!==3)fail('Use three parts in IF. Enter the test, the result for true and the result for false.');
   const test=evaluate(args[0]);
   if(typeof test.value==='string')fail('Use a comparison for the IF test, for example B2>=10.');
   return {value:scalar(args[test.value?1:2]),work:(test.work||'The test')+' is '+(test.value?'true':'false')};
  }
  if(fn==='VLOOKUP'){
   if(args.length!==4||!args[1].range)fail('Use VLOOKUP with a key, a table range, a column number and FALSE.');
   const key=scalar(args[0]),{range,width}=args[1],index=scalar(args[2]),mode=scalar(args[3]);
   if(mode!==false&&mode!==0)fail('Use FALSE or 0 as the last argument for an exact match.');
   if(!Number.isInteger(index)||index<1||index>width)fail('Count the return column from 1 at the left edge of the table.');
   for(let k=0;k<range.length;k+=width){
    if(equalKey(range[k])===equalKey(key))return {value:range[k+index-1],work:'Match '+show(key)+', return column '+index};
   }
   fail('#N/A • No exact match in the first column. Check the key and table range.');
  }
  // Labels and empty cells are ignored in referenced ranges. Zero is a number.
  const nums=[];
  for(const arg of args){
   if(arg.range){for(const n of arg.range)if(typeof n==='number')nums.push(n);continue;}
   const v=scalar(arg);
   if(typeof v==='number')nums.push(v);
   else if(v!==null&&!arg.fromCell){
    if(fn==='COUNT'&&typeof v==='string'&&!Number.isFinite(Number(v)))continue;
    nums.push(asNumber(v));
   }
  }
  const n=nums.length,sum=nums.reduce((a,b)=>a+b,0),list=nums.map(displayNumber);
  if(fn==='COUNT')return {value:n,work:'Number of numeric cells or values'};
  if(!n&&fn==='AVERAGE')fail('AVERAGE needs at least one number. A blank is ignored.');
  if(!n)return {value:0,work:'No numeric entries'};
  if(fn==='MIN'||fn==='MAX')return {value:fn==='MIN'?Math.min(...nums):Math.max(...nums),work:(fn==='MIN'?'Smallest':'Largest')+' of '+list.join(', ')};
  if(fn==='AVERAGE')return {value:checked(sum/n),work:'('+list.join(' + ')+') ÷ '+n};
  if(fn==='PRODUCT')return {value:checked(nums.reduce((a,b)=>a*b,1)),work:list.join(' × ')};
  return {value:checked(sum),work:list.join(' + ')};
 }

 function run(raw,cells,dest=''){
  const refs=[];
  try{
   const tokens=lex(raw);
   const tree=parse(tokens,cells||{},String(dest).toUpperCase().replaceAll('$',''),refs);
   const result=evaluate(tree),value=result.value??0;
   const how=result.work?result.work+(tree.fn==='IF'||tree.fn==='VLOOKUP'?' → ':' = ')+show(value):show(value);
   return {value,refs,op:tree.op||'',fn:tree.fn||'',how,formula:'='+tokens.join('')};
  }catch(e){return {error:e.message,refs};}
 }
 return {run,shift};
})();
