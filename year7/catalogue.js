// Subject order follows the supplied Year 7 list. Each topic has independent
// progress, review records and a journal entry. Old activity IDs stay stable.
const catalogue = [
 ['mathematics','Mathematics','Number, algebra, fractions and geometry','maths',['race','eng1','eng2','eng3','rhythm','eng4','eng5','maths','eng6']],
 ['physics','Physics','Forces and eclipses','science',['physics2','science']],
 ['chemistry','Chemistry','Particles and materials','chemistry',['chemistry','chemistry2']],
 ['biology','Biology','Cells and food webs','biology',['biology','biology2']],
 ['english','English','Reading and writing','english',['english2','english']],
 ['geography','Geography','Maps and climate','geography',['geography','geography2']],
 ['history','History','Qalhat and 1066','history',['history','history2']],
 ['ict','ICT','Privacy, data and code','computing',['safety','ict2','computing']],
 ['arabic','Arabic','Directions and reading','arabic',['arabic','arabic2']]
].map(([id,name,topics,image,items])=>({id,name,topics,image,items}));
const bySubject=id=>catalogue.find(s=>s.id===id);
const parentOf=id=>catalogue.find(s=>s.items.includes(id));
const ids=catalogue.flatMap(s=>s.items);
for(const group of catalogue){
 for(const id of group.items){
  const item=lessons[id];
  if (!item || item.reviews.length!==3 || item.steps.length!==3)throw new Error('Incomplete lesson '+id);
  if (!subjects[id])subjects[id]={skill:item.skill,hook:item.hook,summary:item.summary};
  subjects[id].name=group.name;
  if(!art[id])art[id]=art[group.image];
  if(item.teaching)teaching[id]=item.teaching;
  if(!teaching[id] || !subjects[id].hook)throw new Error('Missing topic card '+id);
 }
}
art.race=art.english;
subjects.rhythm.summary='Fill a bar with high and low notes. Compare quarters and eighths with or without sound.';
// Give Arabic passages their own direction without reversing labels, units or controls.
function languageSpans(root){
 const nodes=[];
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 for(let node=walk.nextNode();node;node=walk.nextNode()){
   if(/[\u0600-\u06FF]/.test(node.data)&&!node.parentElement.closest('[lang=ar],svg,textarea,option,script,style'))nodes.push(node);
 }
 for(const node of nodes){
   const parts=node.data.split(/([\u0600-\u06FF]+(?: +[\u0600-\u06FF]+)*)/u);
   const fragment=document.createDocumentFragment();
   parts.forEach((part,n)=>{
     if(n%2===0){fragment.append(document.createTextNode(part));return;}
     const lang=document.createElement('bdi');lang.lang='ar';lang.dir='rtl';lang.textContent=part;fragment.append(lang);
   });
   node.replaceWith(fragment);
 }
}
const languageMonitor=new MutationObserver(records=>{
 for(const record of records){
   if(record.type==='childList' && record.addedNodes.length && record.target.nodeType===1 && /[\u0600-\u06FF]/.test(record.target.textContent))languageSpans(record.target);
 }
});
