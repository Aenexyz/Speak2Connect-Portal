import fs from 'node:fs';
const cfg=fs.readFileSync(new URL('../firebase-config.js',import.meta.url),'utf8');const pick=k=>(cfg.match(new RegExp(k+'\\s*:\\s*"([^"]+)"'))||[])[1];
const apiKey=pick('apiKey'),projectId=pick('projectId');const BASE=`https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;
const t=(await (await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({returnSecureToken:true})})).json()).idToken;
const H={Authorization:'Bearer '+t,'Content-Type':'application/json'};
const val=v=>'stringValue'in v?v.stringValue:'integerValue'in v?+v.integerValue:'doubleValue'in v?v.doubleValue:'booleanValue'in v?v.booleanValue:'nullValue'in v?null:'mapValue'in v?F(v.mapValue.fields):'arrayValue'in v?(v.arrayValue.values||[]).map(val):v;
const F=f=>Object.fromEntries(Object.entries(f||{}).map(([k,v])=>[k,val(v)]));
async function q(w){const r=await fetch(`${BASE}:runQuery`,{method:'POST',headers:H,body:JSON.stringify({structuredQuery:{from:[{collectionId:'timesheets'}],where:{fieldFilter:{field:{fieldPath:'wk'},op:'EQUAL',value:{stringValue:w}}}}})});return(await r.json()).filter(x=>x.document).map(x=>F(x.document.fields))}
async function list(c){const out=[];let p='';do{const j=await (await fetch(`${BASE}/${c}?pageSize=300${p?'&pageToken='+encodeURIComponent(p):''}`,{headers:H})).json();for(const d of j.documents||[])out.push({id:decodeURIComponent(d.name.split('/').pop()),...F(d.fields)});p=j.nextPageToken}while(p);return out}
const people=await list('people');const cts=await list('contracts');
const ini=s=>String(s||'').split(/\s+/).map(x=>x[0]).join('');
const want=['aian','jennifer joy'];const pids=people.filter(p=>want.some(w=>String(p.name||'').toLowerCase().startsWith(w))).map(p=>p.id);
for(const w of ['2026-11-23','2026-11-30','2026-12-07','2026-12-14'])for(const e of await q(w)){if(!pids.includes(e.pid))continue;
 const c=cts.filter(c=>c.pid===e.pid&&String(c.client).toLowerCase()===String(e.client).toLowerCase()).map(c=>`fee=${c.upworkFee} ${c.status}`).join(';');
 console.log([ini(people.find(p=>p.id===e.pid).name),'wk='+e.wk,e.date,ini(e.client),e.timeIn||'-',e.timeOut||'-','brk='+(e.breakMin||0),'h='+e.hours,e.manual?'manual':'',e.addedBy?'added':'',c].join(' | '))}
