"""Build a single offline page with Python 3. No internet or external packages required."""
import base64,json,hashlib,sys,os
from pathlib import Path
root=Path(__file__).resolve().parent
repo=Path(os.getenv('FW_REPO',root.parent))
offline='--web' not in sys.argv
out=root/'Fieldwork_Year_7_Expanded.html' if offline else repo/'index.html'
fonts=root/'fonts'
modules='science maths english computing geography rhythm mutrah digital chemistry biology history arabic extra field'.split()
def data_uri(p,mime):
    if not offline:return 'year7/'+p.relative_to(root).as_posix()
    return 'data:'+mime+';base64,'+base64.b64encode(p.read_bytes()).decode()
font_css=''
licences=[]
for family,stem in [('DM Sans','DMSans'),('Fraunces','Fraunces'),('Noto Naskh Arabic','NotoNaskhArabic')]:
    licences.append((fonts/(stem+'.txt')).read_text())
    for weight,suffix in [(400,'400Regular'),(700,'700Bold')]:
        url=data_uri(fonts/(stem+'_'+suffix+'.ttf'),'font/ttf')
        font_css+=f"@font-face{{font-family:'{family}';font-weight:{weight};src:url({url}) format('truetype');font-display:swap}}\n"
art={s.stem:data_uri(s,'image/webp') for s in sorted((root/'art').glob('*.webp'))}
data={}
seen=set()
for src in sorted((root/'data').glob('*.json')):
    unit=json.loads(src.read_text(encoding='utf-8'))
    assert all(s['url'].startswith(('https://','http://')) for s in unit['sources'].values())
    assert {row[1] for row in unit['topics']}==set(unit.get('firstMoves',{})),src
    for row in unit['topics']:
        assert len(row)==8 and all(isinstance(x,str) and x.strip() for x in row),row
        assert row[2] in ('start','build','choice')
        assert set(row[3].split(','))<=set('CDOX') and all(k in unit['sources'] for k in row[4].split(','))
        token=src.stem+'-'+hashlib.sha256(row[1].encode('utf-8')).hexdigest()[:12]
        assert token not in seen
        row.append(token)
        seen.add(token)
    data[src.stem]=unit
assert set(data)==set('mathematics english physics biology chemistry geography history arabic ict more'.split())
print('Topics',len(seen))
shared=repo/'src'
# The project artwork and calculations are data and functions used by the same
# player as all nine subjects. No nested application or run-time loader.
import re
def bundle_module(name,source):
    exports=[]
    def record(m):
        exports.append(m[2])
        return m[1]+' '+m[2]
    source=re.sub(r"""^import\s+\{([^}]+)\}\s+from\s+['"]\./([\w-]+)\.js['"];?\s*$""",
                  lambda m:'const {'+m[1]+'}=modules["'+m[2]+'"];',source,flags=re.M)
    source=re.sub(r'^export (async function|function|const|class) (\w+)',record,source,flags=re.M)
    return 'modules["'+name+'"]=(()=>{\n'+source+'\nreturn {'+','.join(exports)+'};\n})();\n'

assets={'manual-'+p.parent.name+'-'+p.stem:
        (data_uri(p,'image/webp') if offline else p.relative_to(repo).as_posix())
        for p in sorted((repo/'public/art/manual').glob('*/*.webp'))}
assert len(assets)==48
code='const modules=Object.create(null);\nconst FIELD_ASSETS='+json.dumps(assets)+';\n'
for n in 'units-a units-b projects project-art test-bench place-support engine models profiles cloud-config cloud'.split():
    code+=bundle_module(n,(shared/(n+'.js')).read_text())
# Each edition has independent encryption, profile lookup and local storage.
old='fieldwork-maths/progress/v1/'
code+=bundle_module('legacy-hub',(shared/'cloud.js').read_text().replace(old,'fieldwork-hub/progress/v1/'))
client='\n'.join((shared/f'{n}.js').read_text().replace('export ','') for n in ('cloud-config','cloud','pupil-sync'))
client=client.replace(old,'fieldwork-year7/progress/v1/')
assert 'fieldwork-year7/progress/v1/' in client
client=';(()=>{\n'+client+'\n'+(root/'connect.js').read_text()+'\n})();\n'
extras='fair playScience playTech playWords engProjects engPractice engImport'.split()
style=font_css+'\n'.join((shared/f'{name}.css').read_text() for name in ('project-art','models','place-support'))
style+='\n'.join((root/f'{name}.css').read_text() for name in ['shell',*modules,'engLessons','hub','scope',*extras,'checks','connect','journey','coast','expedition','studios','term','sheetProjects'])
book=repo/'public/Year7-Spreadsheets.xlsx'
workbook=('data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,'+base64.b64encode(book.read_bytes()).decode()) if offline else 'public/'+book.name
code+='const workbookUrl='+json.dumps(workbook)+';\n'
code+='const studioPacks=[];\n'
code+='const topicData = '+json.dumps(data,ensure_ascii=False)+';\nconst art = '+json.dumps(art)+';\n'
code+='\n'.join((root/f'{name}.js').read_text() for name in ['core',*modules,'engLessons','teaching','catalogue','transfer','scope',*extras,'photo','checks','sequenceBank','links','discover','journey','coast','coastWater','coastBeacon','coastMuseum','expedition','studioAlgebra','studioScience','studioEnglish','studioPlaces','studioComputing','studioAdvanced','studioArabic','studioArts','ownNumbers','sheetMath','ownSheet','sheetProjects','ownGraph','term','topicLinks','studios'])
code+='\n'+client+(root/'app.js').read_text()
assert '</script' not in code.lower()
content=(root/'shell.html').read_text().replace('/*STYLES*/',style).replace('/*APP*/',code).replace('FONT_LICENCES','\n'.join(licences).replace('--','—'))
out.write_text(content)
print(out, out.stat().st_size)
