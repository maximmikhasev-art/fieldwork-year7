"""Build an interactive, printable curriculum checklist from the hub's ten subject files."""
from pathlib import Path
from collections import Counter
from itertools import groupby
from io import BytesIO
import json,sys,re
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor as colour
from reportlab.lib.utils import simpleSplit
from PIL import Image,ImageOps
import fitz
here=Path(__file__).resolve().parent
root=here
data=root/'data'
art=root/'art'
font=root/'fonts'
for k,f in [('P','DMSans_400Regular'),('B','DMSans_700Bold'),('F','Fraunces_400Regular')]:
 pdfmetrics.registerFont(TTFont(k,str(font/(f+'.ttf'))))
names={'mathematics':'Mathematics','physics':'Physics','chemistry':'Chemistry','biology':'Biology','english':'English','geography':'Geography','history':'History','ict':'ICT','arabic':'Arabic','more':'Optional tasters'}
images={'mathematics':'maths','physics':'science','ict':'computing','more':'rhythm'}
source_ids={
'mathematics':[('cam','Cambridge 0862'),('eng','DfE Mathematics'),('guide','Hodder guide contents')],
'physics':[('sci','Cambridge Science 0893'),('dfe','DfE Science'),('cup7','Stage 7 textbook sample')],
'chemistry':[('sci','Cambridge Science 0893'),('dfe','DfE Science'),('cup7','Stage 7 textbook sample')],
'biology':[('csci','Cambridge 0893'),('dbio','DfE Science'),('c7','Stage 7 sample'),('c9','Stage 9 sample')],
'english':[('eng','Cambridge 0861'),('esl','Cambridge 0876'),('dfe','DfE English'),('play','Folger Shakespeare')],
'geography':[('cam','Cambridge 0839'),('geo','DfE Geography'),('maps','Ordnance Survey map reading')],
'history':[('cam','Cambridge 0839'),('hist','DfE History'),('qal','UNESCO Qalhat'),('history','Oman history')],
'ict':[('ccomp','Computing 0860'),('cdig','Digital Literacy 0082'),('dict','DfE Computing')],
'arabic':[('om','Oman standards'),('assess','Oman assessment'),('mfl','Cambridge 0771'),('ks','DfE Languages')],
'more':[('gp','Global Perspectives'),('art','Art'),('music','Music'),('pe','PE'),('well','Wellbeing'),('dt','Design'),('civ','Citizenship')]}
bands={'start':'Start here','build':'Go further','choice':'Options'}
rows={}
for s in names:
 f=data/(s+'.json')
 if f.exists():rows[s]=json.loads(f.read_text())
 elif '--draft' not in sys.argv:raise FileNotFoundError(f)
pdf=here/'draft.pdf' if '--draft' in sys.argv else root/'print/Fieldwork_Curriculum_Map.pdf'
pdf.parent.mkdir(parents=True,exist_ok=True)
W,H=A4;L=35;R=W-L;B=R-L;G=19;CW=(B-G)/2
c=canvas.Canvas(str(pdf),pagesize=A4,pageCompression=1,lang='en-GB')
c.setTitle('Fieldwork Year 7 | Curriculum map and test checklist')
c.setAuthor('Fieldwork')
ink='#163440';muted='#425D63';teal='#095E55';rust='#974218';mint='#DEF0E8';line='#CAD9D4';paper='#FDFDF9';sand='#FBEDD7';blue='#E4EFF8';blueink='#244E75';white='#FFFFFF'
palette={'start':(teal,mint),'build':(blueink,blue),'choice':(rust,sand)}
def rect(x,y,w,h,col,r=0):c.setFillColor(colour(col));c.roundRect(x,H-y-h,w,h,r,fill=1,stroke=0)
def rule(x,y,w,col=line,th=.6):c.setStrokeColor(colour(col));c.setLineWidth(th);c.line(x,H-y,x+w,H-y)
def tw(s,f,z):return pdfmetrics.stringWidth(s,f,z)
def text(x,y,s,f='P',z=10.5,col=ink,align=0):
 w=tw(s,f,z);x-=align*w
 if x<L-.5 or x+w>R+.5:raise ValueError((x,y,s,w))
 c.setFillColor(colour(col));c.setFont(f,z);c.drawString(x,H-y-z*.79,s)
 return w
def para(x,y,w,s,z=10.5,lead=14,col=muted,f='P',draw=True):
 for l in simpleSplit(s,f,z,w):
  if draw:text(x,y,l,f,z,col)
  y+=lead
 return y
def link(x,y,label,url,z=9.45):
 w=text(x,y,label,'B',z,teal);rule(x,y+z+1,w,teal,.45)
 area=(x,H-y-z-4,x+w,H-y+3)
 if url.startswith('http'):c.linkURL(url,area,relative=0,thickness=0)
 else:c.linkRect('',url,area,relative=0,thickness=0)
 return x+w+15
def picture(k,x,y,w,h):
 im=Image.open(art/(images.get(k,k)+'.webp')).convert('RGB')
 buf=BytesIO(); im=ImageOps.fit(im,(int(w*3),int(h*3)),method=Image.Resampling.LANCZOS,centering=(.5,.36));im.save(buf,'JPEG',quality=91);buf.seek(0)
 c.saveState();s=c.beginPath();s.roundRect(x,H-y-h,w,h,8);c.clipPath(s,stroke=0,fill=0)
 c.drawImage(ImageReader(buf),x,H-y-h,w,h);c.restoreState()
pages=[]
bounds={}
for sub,d in rows.items():
 sets=[('',list(enumerate(d['topics'])))]
 if sub=='mathematics':sets=[(b,[(i,t) for i,t in sets[0][1] if (t[2]=='start')==(b=='Foundations')]) for b in ['Foundations','Extensions']]
 if sub=='arabic':sets=[(b,[(i,t) for i,t in sets[0][1] if t[0].startswith(b)]) for b in ['Foundation','Fluent']]
 low=len(pages)+2
 for a,p in sets:pages.append((sub,a,p))
 bounds[sub]=(low,len(pages)+1)
def header(n,label,bookmark,title):
 rect(0,0,W,H,paper);c.bookmarkPage(bookmark);c.addOutlineEntry(title,bookmark)
 text(L,20,'Fieldwork','F',14);text(L+76,23,'YEAR 7    /    CURRICULUM MAP','B',9.4,teal)
 text(R,23,label.upper(),'B',9.3,muted,1);rule(L,42,B)
 rule(L,794,B)
 if n==1:text(L,808,'Independent planning guide   /   Muscat   /   13 December 2026','P',9.3,muted)
 else:
  link(L,808,'Return to subject index','index',9.5)
  text(L+135,808,'Fieldwork   /   Muscat   /   13 December 2026','P',9.25,muted)
 text(R,808,f'{n:02d}    /    {len(pages)+1:02d}','B',9.7,teal,1)
tot=Counter(t[2] for k,d in rows.items() if k!='more' for t in d['topics']);optional=len(rows['more']['topics'])
header(1,'Family and teacher guide','index','Subject index and assessment guidance')
text(L,62,'What should we revise?','F',31.3)
para(L,106,B,'Muscat International School by Amity follows England’s national curriculum. It places Years 7 and 8 in Key Stage 3 and aligns its subjects and assessments with Cambridge International. This independent map looks across Cambridge Lower Secondary Stages 7–9 and the wider English KS3 programme.',11.4,14.9)
text(L,179,'Choose a subject','F',17.6)
text(R,184,'Select a name to open its checklist.','P',10.1,muted,1)
cols=[L+12,L+204,L+286,L+359,L+421,R-13]
rect(L,209,B,25,ink,5)
for i,label in enumerate(['Subject','Start here','Go further','Options','Total','Pages']):text(cols[i],217,label,'B',9.6,white,int(i>0))
def countrow(y,name,ctr,pg,shade=None,sub=None):
 if shade:rect(L,y,B,24,shade,3)
 if sub:link(cols[0],y+6.1,name,'p'+str(bounds[sub][0]),10.55)
 else:text(cols[0],y+6.1,name,'B',10.55,ink)
 for i,k in enumerate(bands,1):text(cols[i],y+6.4,str(ctr[k]) if ctr[k] else '–','P',10.35,ink,1)
 text(cols[4],y+6.2,str(sum(ctr.values())),'B',10.55,ink,1);text(cols[5],y+6.4,pg,'P',10.3,muted,1)
for i,(sub,d) in enumerate(rows.items()):
 if sub=='more':continue
 a,b=bounds[sub];countrow(235+i*24,names[sub],Counter(t[2] for t in d['topics']),str(a) if a==b else f'{a}–{b}',None if i%2==0 else '#EFF4F2',sub)
countrow(451,'Nine subjects',tot,'',mint)
countrow(480,'Optional tasters',Counter({'choice':optional}),str(bounds['more'][0]),sand,'more')
text(L,521,'Set the scope for one test','F',17.1)
para(L,548,B,f'The {sum(tot.values())} subject topics and {optional} additional tasters are study prompts. Tick a box only when a teacher’s brief or class notice confirms the topic for the test. Track attainment separately. Save a fresh copy for each test or print the subject pages.',10.8,14.1)
for i,(k,detail) in enumerate([('start','Suggested Year 7 starting points'),('build','Broader KS3 study and extension'),('choice','Depends on route or local choice')]):
 x=L+i*(B+9)/3;fg,bg=palette[k];rect(x,601,(B-18)/3,55,bg,6);text(x+10,609,bands[k],'B',11,fg);para(x+10,627,(B-18)/3-18,detail,9.5,11.5,ink)
text(L,670,'How the assessments fit','F',16.5)
para(L,695,B,'Cambridge offers school-marked Progression Tests at Stages 7, 8 and 9 for English or English as a Second Language, mathematics and science. Checkpoint is an end-of-Stage-9 assessment. Schools choose which tests to use. Ask the teacher which paper, texts and response format apply. The three bands above are Fieldwork suggestions.',10.5,13.6)
x=link(L,769,'MIS curriculum','https://mis.edu.om/learning-at-mis-by-amity/');x=link(x,769,'MIS secondary','https://mis.edu.om/secondary');link(x,769,'Cambridge Lower Secondary assessment','https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-lower-secondary/assessment/')
c.showPage()

def layout(records,x,y,z,draw=False):
 # Group by band and strand without leaving a heading detached from its first topic.
 for band,group in groupby(records,key=lambda r:r[1][2]):
  g=list(group);fg,bg=palette[band]
  if draw:
   rect(x,y,CW,22,bg,5);text(x+9,y+5.3,bands[band],'B',11.15,fg)
   text(x+CW-9,y+5.65,str(len(g))+' in this column','P',9.0,fg,1)
  y+=24
  for name,seq in groupby(g,key=lambda r:r[1][0]):
   name=re.sub(r'^(Foundation|Fluent) · ','',name)
   y=para(x,y+4,CW,name,z+.25,z+2.9,fg,'B',draw)+2.5
   for i,t in seq:
    title=t[1]
    if draw:
     c.acroForm.checkbox(name=f'{sub}_{i+1:03d}',tooltip=names[sub]+' / '+title,x=x+1,y=H-y-10.7,size=9.3,buttonStyle='check',annotationFlags='print',fieldFlags='',checked=False,borderWidth=.72,borderColor=colour('#64857D'),textColor=colour(teal),fillColor=colour(white))
    y=para(x+16,y,CW-18,title,z,z+2.8,ink,'P',draw)+2.3
   y+=1.1
  y+=5
 return y
def plan(data,top):
 strands=list(dict.fromkeys(r[1][0] for r in data))
 ordered=sorted(data,key=lambda r:(list(bands).index(r[1][2]),strands.index(r[1][0])))
 for z in (11.4,11.2,11,10.8,10.6,10.4,10.2,10,9.8,9.6,9.4,9.2,9.0):
  options=[]
  for split in range(2,len(data)-1):
   a=layout(ordered[:split],L,top,z);b=layout(ordered[split:],L,top,z)
   if max(a,b)<=741:
    old=ordered[split-1][1];new=ordered[split][1]
    cost=abs(a-b)+(110 if old[2]==new[2] else 0)+(50 if old[0]==new[0] else 0)
    options.append((cost,split,a,b))
  if options:
   _,s,a,b=min(options)
   return (ordered[:s],ordered[s:],z,a,b)
 raise ValueError(('too many topics',sub))
for no,(sub,suffix,subrows) in enumerate(pages,2):
 title=names[sub]+('  /  '+suffix if suffix else '')
 header(no,'Beyond the nine subjects' if sub=='more' else 'Subject checklist    /    '+str(list(names).index(sub)+1).zfill(2),'p'+str(no),title)
 text(L,58,title,'F',25 if suffix else 27.5)
 picture(sub,R-126,56,126,90)
 scope=rows[sub]['scope']
 if sub=='arabic':
  scope=('For pupils learning Standard Arabic as an additional language. Cambridge Modern Foreign Language 0771 and England’s KS3 languages programme provide adaptable skills references. Check the language level and assigned vocabulary with the school.' if suffix=='Foundation' else 'For confident readers of Standard Arabic. These examples draw on Omani language standards across several grades. Confirm the local grade, required texts, assessment guidance and language route with the teacher.')
 scope=scope.replace('The starting priorities are our teaching choices, not a Cambridge year-by-year sequence.', 'The starting priorities reflect our teaching choices.')
 bottom=para(L,95,B-142,scope,10.2,12.8)
 y=max(161,bottom+11)
 rule(L,y,B)
 text(L,y+10,f'{len(subrows)} topics    /    Tick only those confirmed for this test.','B',10.15,teal)
 text(R-163,y+10,'Test date','B',9.8,muted)
 c.acroForm.textfield(name='date_'+str(no),tooltip='Test date for '+title,maxlen=20,x=R-110,y=H-y-26,width=110,height=21,fillColor=colour(white),textColor=colour(ink),borderColor=colour(line),borderStyle='underlined',borderWidth=.8,fontName='Helvetica',fontSize=10,fieldFlags='',annotationFlags='print')
 top=y+35
 left,right,z,a,b=plan(subrows,top)
 print(no,title,len(subrows),'font',z,'height',round(a),round(b))
 layout(left,L,top,z,True);layout(right,L+CW+G,top,z,True)
 if max(a,b)<662:
  q=max(a,b)+16
  text(L,q,'Class reference or teacher’s note','B',10.6,teal)
  c.acroForm.textfield(name='note_'+str(no),tooltip='Class reference for '+title,maxlen=100,x=L,y=H-q-45,width=B,height=24,fillColor=colour(white),textColor=colour(ink),borderColor=colour(line),borderStyle='underlined',borderWidth=.8,fontName='Helvetica',fontSize=10,fieldFlags='',annotationFlags='print')
 rule(L,744,B)
 text(L,752,'Selected references','B',9.6,muted)
 x=L
 for k,label in source_ids[sub]:
  x=link(x,770,label,rows[sub]['sources'][k]['url'],9.15)
 c.showPage()
c.save()
print(tot,sum(tot.values()),optional)
doc=fitz.open(pdf)
for page in doc:
 pix=page.get_pixmap(matrix=fitz.Matrix(1.25,1.25),alpha=False); pix.save(str(pdf.parent/f'page{page.number+1:02}.png'))
widgets=[(w.field_name,w.field_type) for page in doc for w in page.widgets()]
assert len({k for k,_ in widgets})==len(widgets)
assert sum(w[1]==fitz.PDF_WIDGET_TYPE_CHECKBOX for w in widgets)==sum(tot.values())+optional
print('Widgets',len(widgets),'links',sum(len(page.get_links()) for page in doc))

# Each topic must appear once with its current title, even after changing a subject file.
expected={f'{s}_{i+1:03d}':names[s]+' / '+t[1] for s,d in rows.items() for i,t in enumerate(d['topics'])}
assert expected=={w.field_name:w.field_label for p in doc for w in p.widgets() if w.field_type==fitz.PDF_WIDGET_TYPE_CHECKBOX}
assert len(doc.get_toc())==len(doc)==1+len(pages)
# Test a tick and date in memory to avoid writing pupil data into the published copy.
sample=doc[1]
date,topic,*_=list(sample.widgets())
assert date.field_type==fitz.PDF_WIDGET_TYPE_TEXT and topic.field_type==fitz.PDF_WIDGET_TYPE_CHECKBOX
topic.field_value=True
topic.update()
date.field_value='25 March'
date.update()
with fitz.open('pdf',doc.tobytes()) as copy:
 p=copy[1]
 a,b,*_=list(p.widgets())
 assert a.field_value=='25 March' and b.field_value=='Yes'
