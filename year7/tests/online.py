"""Simulate two trusted devices and an unavailable network. No live service access.

Run after building with Python Playwright. CHROME and HUB_FILE are optional.
All browser requests are offline. The in-memory fake only sees encrypted envelopes.
"""
import os, json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
target=os.getenv('HUB_FILE') or next(root.glob('Fieldwork_Year_7_*.html'))
html=Path(target).read_text('utf-8')
site='https://maximmikhasev-art.github.io/fieldwork-year7/'
records,requests={},[]
offline=False
def server(params):
    if offline: return None
    method, token, expected, body=params
    assert token.startswith('Bearer ') and len(token)==71
    requests.append(params)
    old=records.get(token)
    if method=='GET':return [200,old] if old else [404,{}]
    revision=(old or {}).get('revision',0)
    if expected!='"'+str(revision)+'"':return [409,{}]
    if method=='DELETE':
        records.pop(token)
        return [200,{'removed':True}]
    assert method=='PUT'
    data=json.loads(body)
    assert set(data)=={'iv','box'} and len(data['iv'])==16 and len(data['box'])<=174784
    data['revision']=revision+1
    records[token]=data
    return [200,{'revision':data['revision']}]
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path=os.getenv('CHROME') or None,args=['--disable-dev-shm-usage','--disable-gpu'])
    issues=[]
    def device(address=site,width=768):
        ctx=br.new_context(offline=True,viewport={'width':width,'height':1024},has_touch=True,is_mobile=True,service_workers='block')
        ctx.route('**/*',lambda route:route.fulfill(status=200,body=html,content_type='text/html') if route.request.url==address else route.abort())
        ctx.expose_function('fakeSave',server)
        ctx.add_init_script("""window.fetch=async(url,config)=>{
          if(!url.endsWith('/v1/profile'))throw Error('unknown origin');
          const res=await window.fakeSave([config.method,config.headers.Authorization,config.headers['If-Match'],config.body]);
          if(!res)throw Error('no connection');
          return new Response(JSON.stringify(res[1]),{status:res[0]});
        }""")
        p=ctx.new_page()
        p.set_default_timeout(4500)
        p.on('pageerror',lambda e:issues.append(str(e)))
        p.goto(address)
        return p
    def profile(p):
        p.locator('#profile').click()
        p.locator('#hc-panel>summary').click()
    def make(p):
        p.locator('#profile').click()
        p.locator('#nickname').fill('Fictional pupil')
        p.locator('#create-pupil button').click()
        p.locator('#modal').wait_for(state='hidden')
    def status(p):
        return p.evaluate('window.hubConnect.status()')
    def ready(p):
        p.wait_for_function("window.hubConnect.status().startsWith('Saved on this device and online')")
    def dismiss(p):
        if p.locator('#modal').is_visible():p.locator('#dismiss').click()
    def link(p,code):
        p.locator('#hc-agree').check()
        p.locator('#hc-enter').fill(code)
        p.locator('#hc-link button').click()
    def setnote(p,text):p.evaluate("t=>{state.notes.race=t;save()}",text)
    def note(p):return p.evaluate('state.notes.race')
    def refresh(p):
        profile(p);p.locator('#hc-refresh').click()
    def waitconflict(p):p.wait_for_function("window.hubConnect.status().includes('differ')")
    local=device('https://example.invalid/hub/')
    make(local);local.locator('#profile').click()
    assert not local.locator('#hc-panel').count() and not requests
    a=device();profile(a)
    assert not a.locator('#hc-enable').count()
    dismiss(a);make(a);setnote(a,'Local story')
    # Store a completed survey and a partial filtration experiment.
    a.locator('[data-bay=map]').first.click()
    a.locator('[data-bay-chapter="0"]').click()
    for k in ('0-1','1-1'): a.locator('[data-bay-pick="'+k+'"]').click()
    a.locator('#bay-test').click()
    a.locator('#bay-next').click()
    a.locator('[data-bay-pick="0-2"]').click()
    a.locator('.mainnav [data-go=today]').click()
    a.locator('[data-studios=index]').first.click()
    a.locator('.st-row[data-lab="ict-functions"]').click()
    a.locator('#osheet-b2').fill('10')
    a.locator('.st-tabs [data-part="3"]').first.click()
    a.locator('#st-draft').fill('A test chart')
    profile(a);a.locator('#hc-enable').click()
    assert not requests and 'permission' in a.locator('#hc-alert').inner_text()
    a.locator('#hc-agree').check();a.locator('#hc-enable').click();ready(a)
    a.locator('#hc-reveal').click()
    code=a.locator('#hc-pass').input_value()
    assert len(code.replace('-',''))==32
    assert 'Local story' not in str(requests) and 'Fictional pupil' not in str(requests)
    assert code.replace('-','') not in str(requests)
    with a.expect_download() as saved:a.locator('.backup-panel #backup-save').evaluate('n=>n.click()')
    exported=saved.value.path().read_text()
    assert 'Local story' in exported and code.replace('-','') not in exported
    dismiss(a)
    a.wait_for_function("document.getElementById('hc-pass').value===''")
    b=device(width=390);profile(b);link(b,code)
    b.locator('#modal').wait_for(state='hidden');ready(b)
    assert note(b)=='Local story'
    assert b.evaluate('state.bay.runs[0].solved')==[[1,1]]
    assert b.evaluate('state.bay.runs[0].draft')==[2,0]
    assert b.evaluate("state.studios.work['ict-functions'].draft")=='A test chart'
    assert b.evaluate("state.studios.work['ict-functions'].tools[0]")=='10'
    setnote(b,'A fresh draft');ready(b);refresh(a)
    a.wait_for_function("state.notes.race==='A fresh draft'");ready(a);dismiss(a)
    a.reload();ready(a)
    assert note(a)=='A fresh draft'
    setnote(a,'On device one');ready(a)
    setnote(b,'On device two');waitconflict(b)
    profile(b);b.locator('#hc-remote').click();ready(b)
    assert note(b)=='On device one'
    assert b.evaluate("Object.keys(book.people).length")==3
    dismiss(b)
    setnote(a,'Another change');ready(a)
    setnote(b,'Keep this change');waitconflict(b)
    profile(b);b.locator('#hc-local').click();ready(b)
    assert note(b)=='Keep this change'
    assert b.evaluate("Object.keys(book.people).length")==4
    dismiss(b);refresh(a);a.wait_for_function("state.notes.race==='Keep this change'");ready(a);dismiss(a)
    offline=True
    setnote(a,'Offline work')
    a.wait_for_function("window.hubConnect.status().includes('paused')")
    assert note(a)=='Offline work'
    offline=False
    a.evaluate("window.dispatchEvent(new Event('online'))");ready(a)
    refresh(b);b.wait_for_function("state.notes.race==='Offline work'");ready(b);dismiss(b)
    # Tampered records must never become local profiles.
    token=next(iter(records))
    prior=records[token]['box']
    records[token]['box']='!'+prior[1:]
    c=device();profile(c);link(c,code)
    c.wait_for_function("document.getElementById('hc-alert').textContent.includes('Could not open')")
    assert c.evaluate("book.active==='guest' && Object.keys(book.people).length===1")
    records[token]['box']=prior
    # Exceeding the cloud limit preserves both the earlier online save and local work.
    before=records[token]['revision']
    a.evaluate("()=>{for(let t of allCards)state.study[t.id]={answer:'x'.repeat(650)};save()}")
    a.wait_for_function("window.hubConnect.status().includes('paused')")
    assert records[token]['revision']==before and a.evaluate('Object.keys(state.study).length')==406
    a.evaluate("state.study={};save()");ready(a)
    profile(a);a.locator('#hc-panel details summary').click()
    a.locator('#hc-unlink').click();dismiss(a)
    n=len(requests);setnote(a,'Local after disconnect');a.reload();a.wait_for_timeout(1300)
    assert note(a)=='Local after disconnect' and n==len(requests)
    # Explicit removal of a fake record only, preserving local progress.
    profile(b);b.locator('#hc-panel details summary').click();b.locator('#hc-delete').click()
    assert records
    b.locator('#hc-sure').check();b.locator('#hc-delete').click()
    b.wait_for_function("window.hubConnect.status()===''")
    assert not records and note(b)=='Offline work'
    assert not issues,issues
    print('PASS. Offline synthetic devices, opt-in, encryption, pass isolation, sync, both conflicts, offline recovery, invalid payload, size limit, unlink and deletion.')
    br.close()
