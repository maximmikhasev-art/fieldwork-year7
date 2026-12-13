"""All awards use distinct completed tasks and survive restoring the profile."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or None,args=['--disable-gpu'])
 p=b.new_page(viewport={'width':375,'height':840},is_mobile=True,has_touch=True)
 p.goto((Path(__file__).resolve().parents[2]/'index.html').as_uri())
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 print(p.evaluate("""()=>{
   let count=0,areas=0;
   for(const g of catalogue){
     for(const t of cardsIn(g.id)){
       topicCard(t.id);
       if(byId('sc-first'))main.querySelector('[data-sc-first="1"]').click();
       byId('sc-reveal').click();
       byId('sc-retry').click();
       if(!main.querySelector('#sc-end .fw-prize'))throw Error(t.id);
       byId('sc-got').click();
       if(topicState(t).visits!==1)throw Error('Double count');
       count++;
     }
     subjectPage(g.id);
     for(const el of main.querySelectorAll('.fw-area')){
       if(!el.textContent.includes('badge earned'))throw Error(g.id);
       areas++;
     }
   }
   const t=cardsIn('history')[0];
   changeTopic(t,{date:schoolDay(-1)});
   topicCard(t.id);byId('sc-reveal').click();byId('sc-retry').click();
   if(!topicState(t).returned)throw Error('Return badge');
   for(const id of ids){
     state.journey.best[id]=3;
     state.journey.practice[id]=1;
     state.checks[id]=[0,1,2,3,4,5,1,1].map(index=>({index,date:schoolDay(),ok:true}));
     if(pathStars(id)!==11)throw Error(id);
   }
   save();
   return [count,areas];
 }"""))
 p.reload()
 p.evaluate('journal()')
 print(p.locator('.fw-badge').count(),'area badges after reload')
 assert p.evaluate("ids.every(id=>pathStars(id)===11)&&topicState(cardsIn('history')[0]).returned")
 assert not errors,errors[:2]
 b.close()
