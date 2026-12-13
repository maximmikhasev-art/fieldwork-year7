// The enquiry, its worked example and its test question share a topic.
// Keep these links explicit so a new topic does not point to an unrelated game.
const practiceLinks={
 race:'Rounding and estimating',
 eng1:'Decimal place value and powers of ten',
 eng2:'Highest common factor and lowest common multiple',
 eng3:'Arithmetic with negative numbers',
 rhythm:'Equivalent fractions and mixed numbers',
 eng4:'Solve a linear equation',
 eng5:'Four quadrants and midpoints',
 maths:'Perimeter and compound area',
 eng6:'Triangles and parallelograms',
 science:'Tides and eclipses',physics2:'Resultant force',
 chemistry:'Heating, cooling and changes of state',chemistry2:'Pure substances and mixtures',
 biology:'Comparing plant and animal cells',biology2:'Food chains and webs',
 english:'Descriptive writing with precise verbs',english2:'Infer from evidence',
 geography:'Contours and gradient',geography2:'Weather records and climate graphs',
 history:'Primary sources and later accounts',history2:'The Norman Conquest',
 computing:'Loops and tracing',safety:'Privacy and reporting concerns',ict2:'Cell references and formulas',
 arabic:'Directions in town',arabic2:'Main idea and supporting detail'
};
const workedTopic=new Map(),pathForCard=new Map();
for(const id of ids){
 const topic=cardsIn(parentOf(id).id).find(t=>t.title===practiceLinks[id]);
 if(!topic)throw Error('Missing worked example for '+id);
 workedTopic.set(id,topic);
 pathForCard.set(topic.id,id);
}
