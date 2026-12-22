
(function(){
const IM={"a": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2NDAiIGhlaWdodD0iMzYwIj48cmVjdCB3aWR0aD0iNjQwIiBoZWlnaHQ9IjM2MCIgZmlsbD0iIzFFMjM1MCIvPjxyZWN0IHg9IjQwIiB5PSI0OCIgd2lkdGg9IjI4MCIgaGVpZ2h0PSIyMiIgcng9IjYiIGZpbGw9IiNGRkZGRkYiIG9wYWNpdHk9Ii45Ii8+PHJlY3QgeD0iNDAiIHk9IjkyIiB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyIiByeD0iNCIgZmlsbD0iI0ZGRkZGRiIgb3BhY2l0eT0iLjUiLz48cmVjdCB4PSI0MCIgeT0iMTE2IiB3aWR0aD0iMjQwIiBoZWlnaHQ9IjEyIiByeD0iNCIgZmlsbD0iI0ZGRkZGRiIgb3BhY2l0eT0iLjUiLz48cmVjdCB4PSIzNjAiIHk9IjE1MCIgd2lkdGg9IjI0MCIgaGVpZ2h0PSIxNzAiIHJ4PSIxMiIgZmlsbD0iI0ZGRkZGRiIgb3BhY2l0eT0iLjI1Ii8+PHRleHQgeD0iNDAiIHk9IjMyMCIgZm9udC1mYW1pbHk9Ikdlb3JnaWEsc2VyaWYiIGZvbnQtc2l6ZT0iMzAiIGZpbGw9IiNGRkZGRkYiPkFubnVhbCBTdW1taXQ8L3RleHQ+PC9zdmc+", "b": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2NDAiIGhlaWdodD0iMzYwIj48cmVjdCB3aWR0aD0iNjQwIiBoZWlnaHQ9IjM2MCIgZmlsbD0iI0U4RjFGRiIvPjxyZWN0IHg9IjQwIiB5PSI0OCIgd2lkdGg9IjI4MCIgaGVpZ2h0PSIyMiIgcng9IjYiIGZpbGw9IiMwQTNCQjUiIG9wYWNpdHk9Ii45Ii8+PHJlY3QgeD0iNDAiIHk9IjkyIiB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyIiByeD0iNCIgZmlsbD0iIzBBM0JCNSIgb3BhY2l0eT0iLjUiLz48cmVjdCB4PSI0MCIgeT0iMTE2IiB3aWR0aD0iMjQwIiBoZWlnaHQ9IjEyIiByeD0iNCIgZmlsbD0iIzBBM0JCNSIgb3BhY2l0eT0iLjUiLz48cmVjdCB4PSIzNjAiIHk9IjE1MCIgd2lkdGg9IjI0MCIgaGVpZ2h0PSIxNzAiIHJ4PSIxMiIgZmlsbD0iIzBBM0JCNSIgb3BhY2l0eT0iLjI1Ii8+PHRleHQgeD0iNDAiIHk9IjMyMCIgZm9udC1mYW1pbHk9Ikdlb3JnaWEsc2VyaWYiIGZvbnQtc2l6ZT0iMzAiIGZpbGw9IiMwQTNCQjUiPlEzIFJldmlldzwvdGV4dD48L3N2Zz4=", "c": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2NDAiIGhlaWdodD0iMzYwIj48cmVjdCB3aWR0aD0iNjQwIiBoZWlnaHQ9IjM2MCIgZmlsbD0iI0ZERTlEQyIvPjxyZWN0IHg9IjQwIiB5PSI0OCIgd2lkdGg9IjI4MCIgaGVpZ2h0PSIyMiIgcng9IjYiIGZpbGw9IiM4QTNCMTIiIG9wYWNpdHk9Ii45Ii8+PHJlY3QgeD0iNDAiIHk9IjkyIiB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyIiByeD0iNCIgZmlsbD0iIzhBM0IxMiIgb3BhY2l0eT0iLjUiLz48cmVjdCB4PSI0MCIgeT0iMTE2IiB3aWR0aD0iMjQwIiBoZWlnaHQ9IjEyIiByeD0iNCIgZmlsbD0iIzhBM0IxMiIgb3BhY2l0eT0iLjUiLz48cmVjdCB4PSIzNjAiIHk9IjE1MCIgd2lkdGg9IjI0MCIgaGVpZ2h0PSIxNzAiIHJ4PSIxMiIgZmlsbD0iIzhBM0IxMiIgb3BhY2l0eT0iLjI1Ii8+PHRleHQgeD0iNDAiIHk9IjMyMCIgZm9udC1mYW1pbHk9Ikdlb3JnaWEsc2VyaWYiIGZvbnQtc2l6ZT0iMzAiIGZpbGw9IiM4QTNCMTIiPkJyYW5kIFJlZnJlc2g8L3RleHQ+PC9zdmc+", "d": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2NDAiIGhlaWdodD0iMzYwIj48cmVjdCB3aWR0aD0iNjQwIiBoZWlnaHQ9IjM2MCIgZmlsbD0iI0U0RjVFQyIvPjxyZWN0IHg9IjQwIiB5PSI0OCIgd2lkdGg9IjI4MCIgaGVpZ2h0PSIyMiIgcng9IjYiIGZpbGw9IiMwRjZCNDciIG9wYWNpdHk9Ii45Ii8+PHJlY3QgeD0iNDAiIHk9IjkyIiB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyIiByeD0iNCIgZmlsbD0iIzBGNkI0NyIgb3BhY2l0eT0iLjUiLz48cmVjdCB4PSI0MCIgeT0iMTE2IiB3aWR0aD0iMjQwIiBoZWlnaHQ9IjEyIiByeD0iNCIgZmlsbD0iIzBGNkI0NyIgb3BhY2l0eT0iLjUiLz48cmVjdCB4PSIzNjAiIHk9IjE1MCIgd2lkdGg9IjI0MCIgaGVpZ2h0PSIxNzAiIHJ4PSIxMiIgZmlsbD0iIzBGNkI0NyIgb3BhY2l0eT0iLjI1Ii8+PHRleHQgeD0iNDAiIHk9IjMyMCIgZm9udC1mYW1pbHk9Ikdlb3JnaWEsc2VyaWYiIGZvbnQtc2l6ZT0iMzAiIGZpbGw9IiMwRjZCNDciPk9uYm9hcmRpbmc8L3RleHQ+PC9zdmc+", "e": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2NDAiIGhlaWdodD0iMzYwIj48cmVjdCB3aWR0aD0iNjQwIiBoZWlnaHQ9IjM2MCIgZmlsbD0iI0YzRUVGRiIvPjxyZWN0IHg9IjQwIiB5PSI0OCIgd2lkdGg9IjI4MCIgaGVpZ2h0PSIyMiIgcng9IjYiIGZpbGw9IiM0NzNDOTAiIG9wYWNpdHk9Ii45Ii8+PHJlY3QgeD0iNDAiIHk9IjkyIiB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyIiByeD0iNCIgZmlsbD0iIzQ3M0M5MCIgb3BhY2l0eT0iLjUiLz48cmVjdCB4PSI0MCIgeT0iMTE2IiB3aWR0aD0iMjQwIiBoZWlnaHQ9IjEyIiByeD0iNCIgZmlsbD0iIzQ3M0M5MCIgb3BhY2l0eT0iLjUiLz48cmVjdCB4PSIzNjAiIHk9IjE1MCIgd2lkdGg9IjI0MCIgaGVpZ2h0PSIxNzAiIHJ4PSIxMiIgZmlsbD0iIzQ3M0M5MCIgb3BhY2l0eT0iLjI1Ii8+PHRleHQgeD0iNDAiIHk9IjMyMCIgZm9udC1mYW1pbHk9Ikdlb3JnaWEsc2VyaWYiIGZvbnQtc2l6ZT0iMzAiIGZpbGw9IiM0NzNDOTAiPlJvYWRtYXA8L3RleHQ+PC9zdmc+"};
const now=Date.now(), iso=(m)=>new Date(now-m*60000).toISOString();
const user={id:'dm1',email:'ridho@24slides.com',user_metadata:{name:'Ridho',team:'Cascade'}};
// ?viewer=1: signed in as designer Budi (Distribution read-only); ?viewer=out: a designer who isn't a member
const VIEWER=new URLSearchParams(location.search).get('viewer');
if(VIEWER){user.id='uBudi';user.email='budi@24slides.com';user.user_metadata={name:'Budi',team:'Cascade'};}
let n=0;
function shot(project,num,sid,img,status,mins,team,designer){return {id:'s'+(++n),file_key:'fk'+project.replace(/\W/g,''),project:project,slide_id:sid,slide_number:num,total_slides:10,version:1,designer:designer||'Bela',designer_id:'u'+designer,note:'',image_path:img,details:(new URLSearchParams(location.search).get('fonts')?{fonts:[{font:'Georgia',size:40,roles:['title'],count:1,sample:'Annual Summit'},{font:'Arial',size:18,roles:['body'],count:3,sample:'Revenue grew 24% year over year'},{font:'Arial',size:9,roles:['footnote'],count:1,sample:'Source: internal data'}],smallest:9,notes:{present:true,text:'Open with the headline number, then walk through the three drivers.'},size:{w:13.33,h:7.5}}:{fonts:[],notes:{present:false,text:''},size:{w:13.33,h:7.5}}),status:status,reviewed_by:null,reviewed_at:null,created_at:iso(mins),team:team||'Cascade'};}
const db={slide_files:[],order_links:[],deliveries:[{order_key:"45236",stage:"Revision 1",file_name:"45236_Northwind Pitch_Revision 1.pptx",link:"https://drive.google.com/file/d/mock2/view",uploaded_at:new Date().toISOString(),uploaded_by_name:"Uda"},{order_key:"999000",stage:"First Draft",file_name:"999000_x_First Draft.pptx",link:"https://drive.google.com/file/d/mock3/view",uploaded_at:new Date(Date.now()-800*60000).toISOString(),uploaded_by_name:"Uda"},{order_key:"351164",stage:"First Draft",file_name:"351164_x_First Draft.pptx",link:"https://drive.google.com/file/d/mock4/view",uploaded_at:new Date(Date.now()-30*60000).toISOString(),uploaded_by_name:"Uda"}],
 slide_shots:[
  // order A: tag team, 3 slides, 1 approved
  shot('Order #351265',1,'a1','a','approved',120,'Cascade','Thomas'),shot('Order #351265',2,'a2','b','ready',60,'Cascade','Thomas'),shot('Order #351265',3,'a3','c','ready',30,'Trident','Syarif'),
  // order B: a single slide, none approved
  shot('Order #351164',1,'b1','d','ready',12,'Cascade','Budi'),
  // order C: all approved (2 slides)
  shot('Order #45236',1,'c1','e','approved',300,'Cascade','Rama'),shot('Order #45236',2,'c2','a','approved',290,'Cascade','Rama'),
  // order D: sent to customer
  shot('Order #999000',1,'d1','b','approved',900,'Cascade','Lina'),shot('Order #999000',2,'d2','c','approved',880,'Cascade','Lina'),shot('Order #999000',3,'d3','d','approved',870,'Cascade','Lina')
 ],
 shot_comments:[], teams:[...'Ablaze Alpha Avvenger Bright Cascade Clementine Clover Cosmic Fortis Fourtastic Horme Hustle Jackdaw Magnetic Meraki Nucleonz Phoenix Radiant Sirius Titant Vincero'.split(' ').map(n=>({name:n,office:'Indonesia',active:true})),...'Alpaka Kaleido Polaris'.split(' ').map(n=>({name:n,office:'Peru',active:true}))], profiles:[{user_id:'dm1',name:'Ridho',team:'Cascade'}],
 project_status:[{key:'order #999000',name:'Order #999000',sent_at:iso(600),sent_by:'Ridho',updated_at:iso(600)}],
 design_managers:[{user_id:'dm1'}],
 slide_assignments:[{order_key:'123',order_name:'Order #123',assignee_id:'u2',assignee_name:'Kevin',assignee_team:'Cascade',assignee_team_:'',slides:[1,2,3],created_by:'dm1',created_team:'Cascade',created_at:iso(500)}]
};
// Realtime mock (load reduction, 16 Dec 2026): channels keep their bindings; window.__rtEmit(table, type, row) calls the
// handlers whose filter matches (eq / in; DELETE bindings get {old:{id}} only). ?rt=fail: the channel answers CHANNEL_ERROR.
window.__rt=[];window.__qlog=[];
// Like Supabase: order (several keys), then range / limit, and never more than MAX ROWS (1000) per request (17 Dec 2026)
const __page=(d,o)=>{d=d.slice();if(o._ord)d.sort((a,b)=>{for(const[k,asc]of o._ord){const x=a[k]??'',y=b[k]??'';if(x<y)return asc?-1:1;if(x>y)return asc?1:-1}return 0});const st=o._rng?o._rng[0]:0;const n=Math.min(o._rng?o._rng[1]-o._rng[0]+1:1e9,o._lim||1e9,1000);return d.slice(st,st+n)};
const __okey=(p)=>{const t=String(p||'').trim();const m=t.match(/^(?:order\s*)?#?\s*(\d+)\s*$/i)||t.match(/^(?:order\s*)?#?\s*(\d{5,7})(?!\d)/i);return m?m[1]:t.toLowerCase()};
const __rtMatch=(f,row)=>{if(!f)return true;const m=f.match(/^(\w+)=(eq|in)\.(.*)$/);if(!m||!row)return false;const v=row[m[1]]==null?'':String(row[m[1]]);return m[2]==='eq'?v===m[3]:m[3].replace(/^\(|\)$/g,'').split(',').includes(v)};
window.__rtEmit=(table,type,row)=>{let n=0;window.__rt.filter(c=>!c.removed&&c.joined).forEach(c=>c.binds.forEach(([ev,o,fn])=>{if(o.table!==table)return;if(o.event!=='*'&&o.event!==type)return;
 if(type==='DELETE'){if(o.filter)return;n++;return fn({eventType:type,new:{},old:{id:row.id}})}
 if(!__rtMatch(o.filter,row))return;n++;fn({eventType:type,new:row,old:{}})}));return n};
const __channel=(topic)=>{const c={topic,binds:[],removed:false,joined:false,on(ev,o,fn){c.binds.push([ev,o,fn]);return c},subscribe(cb){window.__rt.push(c);setTimeout(()=>{if(c.removed)return;const fail=new URLSearchParams(location.search).get('rt')==='fail';c.joined=!fail;if(cb)cb(fail?'CHANNEL_ERROR':'SUBSCRIBED',fail?new Error('Unable to subscribe to changes with given parameters (column order_key)'):undefined)},50);return c}};return c};
function q(t){let f=[],op='select',payload=null;const o={_k:[],_sel:'',select(c){o._sel=c||'';return o},order(k,opt){(o._ord=o._ord||[]).push([k,!(opt&&opt.ascending===false)]);return o},limit(n){o._lim=n;return o},range(a,b){o._rng=[a,b];return o},upsert(p,opt){op='upsert';payload=p;o._on=((opt&&opt.onConflict)||'order_key').split(',');return o},in(k,v){o._k.push(k);f.push(r=>v.includes(r[k]));return o},neq(k,v){f.push(r=>r[k]!==v);return o},gte(k,v){f.push(r=>String(r[k]??'')>=String(v));return o},lt(k,v){f.push(r=>String(r[k]??'')<String(v));return o},lte(k,v){f.push(r=>String(r[k]??'')<=String(v));return o},gt(k,v){f.push(r=>String(r[k]??'')>String(v));return o},not(k,op,v){f.push(r=>op==='is'&&v===null?r[k]!=null:true);return o},is(k,v){f.push(r=>(r[k]==null?null:r[k])===v);return o},eq(k,v){o._k.push(k);f.push(r=>r[k]===v);return o},insert(p){op='insert';payload=p;return o},update(p){op='update';payload=p;return o},delete(){op='delete';return o},single(){o._one=1;return o},maybeSingle(){o._one=1;return o},
 then(r,j){if(t==='notification_settings'&&(window.__nsMode==='missing'||(window.__nsMode==='fail'&&op==='upsert')))return r({data:null,error:{message:window.__nsMode==='fail'?'network error':'relation "public.notification_settings" does not exist',code:window.__nsMode==='fail'?'':'42P01'}});if(t==='order_decks'&&new URLSearchParams(location.search).get('decks')==='0')return r({data:null,error:{message:'relation "public.order_decks" does not exist',code:'42P01'}});{const nk=new URLSearchParams(location.search).get('nokey');window.__qlog.push(t+(o._k.length?'['+o._k.join(',')+']':''));if(nk&&(t==='slide_shots'||t==='shot_comments')&&(o._k.includes('order_key')||/order_key/.test(o._sel)))return r({data:null,error:{message:'column '+t+'.order_key does not exist',code:'42703'}});if(!nk&&t==='slide_shots')db[t].forEach(x=>{if(x.order_key==null)x.order_key=__okey(x.project)});if(!nk&&t==='shot_comments')db[t].forEach(x=>{if(x.order_key==null){const s=db.slide_shots.find(y=>y.id===x.shot_id);if(s){x.order_key=__okey(s.project);x.team=s.team||null}}})}if(op==='upsert'){[].concat(payload).forEach(x=>{const i=db[t].findIndex(y=>o._on.every(k=>y[k]===x[k]));if(i>=0)db[t][i]=Object.assign(db[t][i],x);else db[t].push(x)});return r({data:null,error:null})}if(op==='insert'){[].concat(payload).forEach(x=>db[t].push(Object.assign({id:'m'+Math.random().toString(36).slice(2),created_at:new Date().toISOString()},x)));return r({data:null,error:null})}if(op==='update'){db[t].filter(x=>f.every(g=>g(x))).forEach(x=>Object.assign(x,payload));return r({data:null,error:null})}if(op==='delete'){db[t]=db[t].filter(x=>!f.every(g=>g(x)));return r({data:null,error:null})}let d=db[t].filter(x=>f.every(g=>g(x)));if(!o._one)d=__page(d,o);window.__reads=(window.__reads||0)+1;if(op==='select'&&t==='slide_shots'&&o._sel&&o._sel!=='*'){const cols=o._sel.split(',').map(c=>c.trim());d=d.map(x=>Object.fromEntries(cols.filter(c=>c in x).map(c=>[c,x[c]])))}r({data:o._one?(d[0]||null):d,error:null})}};return o}
const OUT=!!new URLSearchParams(location.search).get('out');
if(new URLSearchParams(location.search).get('bignum')){db.slide_assignments[0].slides=[2312];}
// ?alt=1: order #45236 gets two alternatives of slide 1 (1a sent first, 1b later) and one of slide 2
if(new URLSearchParams(location.search).get('alt')){const a=(sid,base,mins)=>Object.assign(shot('Order #45236',base,sid,'a','ready',mins,'Cascade','Rama'),{alternative_of:base});db.slide_shots.push(a('alt1a',1,120),a('alt1b',1,60),a('alt2a',2,90));}
// ?dist=1: designers of team Cascade (Dewi has no orders) and distributions with deadlines, for the Distribution tab
if(new URLSearchParams(location.search).get('dist')){const h=(x)=>new Date(Date.now()+x*3600000).toISOString();
 db.order_links.push({order_key:'351265',link:'https://inner.24slides.com/orders/351265'});
 db.slide_shots.push(shot('Order #351164',2,'b2','e','changes',40,'Cascade','Budi'),shot('Order #351164',3,'b3','a','approved',50,'Cascade','Budi'));
 const PH=(c)=>'data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" fill="'+c+'"/><circle cx="24" cy="19" r="9" fill="#fff" opacity=".85"/><ellipse cx="24" cy="44" rx="16" ry="12" fill="#fff" opacity=".85"/></svg>');
 db.profiles.push(...['Thomas','Budi','Rama','Lina','Dewi'].map(n=>({user_id:'u'+n,name:n,team:'Cascade',avatar_url:n==='Thomas'?PH('#8AA4D6'):n==='Lina'?PH('#C99A7A'):null})),{user_id:'uSyarif',name:'Syarif',team:'Trident'});
 const A=(order,id,name,team,slides,dl)=>({id:'a'+Math.random().toString(36).slice(2),order_key:order.replace(/\D/g,''),order_name:order,assignee_id:id,assignee_name:name,assignee_team:team,slides,deadline:dl,created_by:'Ridho',created_team:'Cascade',created_at:new Date().toISOString()});
 db.slide_assignments.push(A('Order #351265','uThomas','Thomas','Cascade',[1,2],h(-1)),A('Order #351265','uSyarif','Syarif','Trident',[3],h(3)),A('Order #351164','uBudi','Budi','Cascade',[1,2,3,4,5,7,9],h(1)),
  A('Order #45236','uRama','Rama','Cascade',[1,2],h(-2)),A('Order #999000','uLina','Lina','Cascade',[1,2,3],h(30)),A('Order #351164','uThomas','Thomas','Cascade',[6,8],h(26)),A('Order #351164','dm1','Ridho','Cascade',[10],h(5)));
 // order-level stage/internal and per-designer treatments + notes (sql/assignment-details.sql)
 const X=(o,f)=>db.slide_assignments.filter(a=>a.order_name===o).forEach(a=>Object.assign(a,f(a)));
 const dl=h(26);
 X('Order #351164',a=>({stage:'Revision 1',deadline:dl,treatments:a.assignee_id==='uBudi'?{f025:[1,2,3],f05:[4],f1:[5,7],f4:[9]}:{f1:a.slides},note:a.assignee_id==='uBudi'?'Please make sure you use typeface no more than 10px and use the correct company background as seen on the CVI':null,note_by:'dm1'}));
 X('Order #351265',a=>({stage:'First Draft',internal:true,treatments:{fu:[],rd:a.slides,rw:[]}}));
 X('Order #999000',a=>({stage:'First Draft',treatments:{fu:[1],rd:[2],rw:[3]},note:'Redraw the map on slide 3 as vector.',note_by:'dm1'}));
 // a sample order two days ahead, and Thomas's order from yesterday (still waiting: shows on today with its date)
 db.slide_assignments.push(Object.assign(A('Order #777001','uBudi','Budi','Cascade',[1,2,3],h(50)),{stage:'Sample Draft',treatments:{fu:[1,2],rd:[3],rw:[]}}));
 X('Order #351265',a=>({deadline:h(-26)}));
 // the First Draft of #351164, three days ago: history kept under the Revision 1 rows above
 db.slide_assignments.push(Object.assign(A('Order #351164','uBudi','Budi','Cascade',[1,2,3,4,5,7,9],h(-72)),{stage:'First Draft',treatments:{fu:[1,2,3,4],rd:[5,7],rw:[9]}}));
 // &up=1 (upcoming row, 22 Dec 2026): fixed days at 15:00; Dewi only upcoming; Rama a completed order in 3 days (not counted);
 // Lina an order without a deadline (stays on today); Thomas a tag team order with Syarif in 2 days
 if(new URLSearchParams(location.search).get('up')){const day=(n)=>{const x=new Date();x.setDate(x.getDate()+n);x.setHours(15,0,0,0);return x.toISOString()};
  db.slide_assignments.push(Object.assign(A('Order #888001','uDewi','Dewi','Cascade',[1,2,3],day(2)),{stage:'First Draft',treatments:{fu:[1,2,3],rd:[],rw:[]}}),
   Object.assign(A('Order #888002','uDewi','Dewi','Cascade',[1],day(4)),{stage:'First Draft',treatments:{fu:[1],rd:[],rw:[]}}),
   Object.assign(A('Order #888003','uRama','Rama','Cascade',[1,2],day(3)),{stage:'First Draft',treatments:{fu:[1,2],rd:[],rw:[]}}),
   Object.assign(A('Order #888004','uLina','Lina','Cascade',[1],null),{stage:'First Draft',treatments:{fu:[1],rd:[],rw:[]}}),
   Object.assign(A('Order #888005','uThomas','Thomas','Cascade',[1,2],day(2)),{stage:'First Draft',treatments:{fu:[1,2],rd:[],rw:[]}}),
   Object.assign(A('Order #888005','uSyarif','Syarif','Trident',[3],day(2)),{stage:'First Draft',treatments:{fu:[3],rd:[],rw:[]}}));
  db.slide_shots.push(shot('Order #888003',1,'r1','a','approved',30,'Cascade','Rama'),shot('Order #888003',2,'r2','b','approved',35,'Cascade','Rama'));}}
// ?tdm=1: an active temporary DM (Budi, with a note) and a scheduled one (Rama, tomorrow); ?viewer=temp: signed in as Budi, temporary DM now
db.temp_dms=[];
if(new URLSearchParams(location.search).get('tdm')||VIEWER==='temp'){const at=(d,hh)=>{const x=new Date();x.setDate(x.getDate()+d);x.setHours(hh,0,0,0);return x.toISOString()};const hr=new Date().getHours();
 db.temp_dms.push({id:'t1',user_id:'uBudi',name:'Budi',team:'Cascade',starts_at:at(0,Math.max(0,hr-1)),ends_at:at(0,Math.min(23,hr+3)),note:'Approve the Northwind slides first, the customer is waiting.',created_by:'dm1'},
  {id:'t2',user_id:'uRama',name:'Rama',team:'Cascade',starts_at:at(1,13),ends_at:at(1,17),note:null,created_by:'dm1'});}
// ?big=1 (v3.01, pilot #354635): slide 2 of order #45236 was too big to store for compile (56 MB): open it with
// /review?big=1&order=45236&slide=2 to see the "Too big to compile" band (big=link: with the Drive copy, "Open on Drive")
if(new URLSearchParams(location.search).get('big')){const b=db.slide_shots.filter(r=>/45236/.test(r.project)&&r.slide_number===2&&!r.alternative_of).sort((x,y)=>String(y.created_at).localeCompare(String(x.created_at)))[0];
 if(b)db.slide_files.push({id:'big1',order_key:'45236',file_key:b.file_key,slide_id:b.slide_id,shot_id:b.id,version:b.version,storage_path:null,size_bytes:58720256,status:'too_big',drive_link:new URLSearchParams(location.search).get('big')==='link'?'https://drive.google.com/file/d/mockbig1/view':null});}
// ?xfile=1 (v2.87, pilot #354513): order #354513, Bela's First Draft in file A (slide 4 up to v3), Revision 1 (slides 2, 4) from
// file B with the same slide ids, versions restarted at v1. ?xfile=twice: Kevin also sent slide 4 in Revision 1.
{const XF=new URLSearchParams(location.search).get('xfile');if(XF){const P='Order #354513';
 const R=(id,fk,num,ver,mins,status,des)=>Object.assign(shot(P,num,'sid'+num,'a',status||'approved',mins,'Cascade',des||'Bela'),{id,file_key:fk,version:ver});
 for(let k=1;k<=5;k++)db.slide_shots.push(R('A'+k,'fkA',k,1,800-k));
 db.slide_shots.push(R('A4v2','fkA',4,2,700),R('A4v3','fkA',4,3,600),R('B2','fkB',2,1,150,'approved'),R('B4','fkB',4,1,140,'ready'));
 if(XF==='moved')db.slide_shots.push(Object.assign(R('K4','fkK',4,1,100,'approved','Kevin'),{slide_id:'kevin4',designer_id:'uKevin'}));
 if(XF==='twice')db.slide_shots.push(Object.assign(R('K4','fkK',4,1,100,'ready','Kevin'),{slide_id:'kevin4'}));
 const A=(st,sl,mins)=>({order_key:'354513',order_name:P,assignee_id:'uBela',assignee_name:'Bela',assignee_team:'Cascade',slides:sl,stage:st,created_by:'dm1',created_team:'Cascade',created_at:iso(mins)});
 db.slide_assignments.push(A('First Draft',[1,2,3,4,5],900),A('Revision 1',XF==='moved'?[2]:[2,4],250));
 if(XF==='moved')db.slide_assignments.push(Object.assign(A('Revision 1',[4],250),{assignee_id:'uKevin',assignee_name:'Kevin'}));}}
// ?rev=… Revision rounds (explicit stages, Figma 1719:8845), order #351265 with 8 slides (First Draft: Thomas 1-4, Budi 5-8):
//   fd       First Draft running (5 approved, 3 waiting)
//   fddone   First Draft all approved and on Drive (green banner, Add Revision 1)
//   r1empty  Revision 1 added (Thomas 2, 5; Budi 7), nothing sent yet (carried slides greyed, empty state)
//   r1       Revision 1 running (2 approved, 5 waiting); &stage=First%20Draft opens the earlier stage (purple banner)
//   r1done   Revision 1 approved and on Drive (Add Revision 2)
//   mix      Revision 1 running, Thomas also has RD 3-4 in a second (Original) row (FB per row, 15 Dec 2026)
//   new2     Revision 1 with new slides from two designers (Thomas 10, Budi 11-12; the deck had 8 slides + alternative 1a = 9)
{const RV=new URLSearchParams(location.search).get('rev');if(RV){const P='Order #351265',K='351265',IMGS='abcde';
 db.slide_shots=db.slide_shots.filter(x=>x.project!==P);db.slide_assignments=db.slide_assignments.filter(x=>x.order_key!==K);
 db.profiles.push(...['Thomas','Budi'].filter(nm=>!db.profiles.some(p=>p.user_id==='u'+nm)).map(nm=>({user_id:'u'+nm,name:nm,team:'Cascade'})));
 const S=(num,st,stage,mins,who,o)=>Object.assign(shot(P,num,'p'+num+(o&&o.alternative_of?'alt':''),IMGS[(num-1)%5],st,mins,'Cascade',who),{stage,total_slides:8},st==='approved'?{reviewed_by:'Ridho',reviewed_at:iso(mins-5)}:{},o||{});
 const A=(stage,who,slides,mins,o)=>Object.assign({id:'a'+Math.random().toString(36).slice(2),order_key:K,order_name:P,assignee_id:'u'+who,assignee_name:who,assignee_team:'Cascade',slides,stage,kind:'work',deadline:new Date(Date.now()+5*3600000).toISOString(),created_by:'Ridho',created_team:'Cascade',created_at:iso(mins)},o||{});
 const fdDone=RV!=='fd', r1=['r1empty','r1','r1done','new2','mix'].includes(RV);
 // First Draft: every slide sent (and approved once delivered); one alternative of slide 1
 for(let k=1;k<=8;k++)db.slide_shots.push(S(k,fdDone||k<=5?'approved':'ready','First Draft',3000-k*10,k<=4?'Thomas':'Budi'));
 db.slide_shots.push(S(1,fdDone?'approved':'ready','First Draft',2900,'Thomas',{alternative_of:1}));
 db.slide_assignments.push(A('First Draft','Thomas',[1,2,3,4],3200,{treatments:{fu:[1,2],rd:[3,4],rw:[]}}),A('First Draft','Budi',[5,6,7,8],3200,{treatments:{fu:[5,6,7,8],rd:[],rw:[]}}));
 db.order_stages=[{order_key:K,stage:'First Draft',base_count:null,final_count:fdDone?9:null,alt_positions:fdDone?{'1a':9}:null,delivered_at:fdDone?iso(1500):null,created_at:iso(3200)}];
 if(fdDone)db.deliveries.push({order_key:K,stage:'First Draft',file_name:K+'_Northwind_First Draft.pptx',link:'https://drive.google.com/file/d/mockfd/view',uploaded_at:iso(1500),uploaded_by_name:'Ridho'});
 if(r1){
  db.order_stages.push({order_key:K,stage:'Revision 1',base_count:9,final_count:RV==='r1done'?(9):null,alt_positions:null,delivered_at:RV==='r1done'?iso(30):null,created_at:iso(1000)});
  db.slide_assignments.push(A('Revision 1','Thomas',[2,5],1000,{treatments:{f025:[],f05:[2],f1:[5],f4:[]}}),A('Revision 1','Budi',[7],1000,{treatments:{f025:[],f05:[],f1:[],f4:[7]},note:'Customer wants the chart as a donut.'}));
  if(RV==='mix')db.slide_assignments.push(A('Revision 1','Thomas',[3,4],1000,{treatments:{rd:[3,4]}}));   // FB per row: Thomas again, as Original (RD 3-4)
  if(RV==='new2')db.slide_assignments.push(A('Revision 1','Thomas',[10],1000,{kind:'new',treatments:{fu:[],rd:[10],rw:[]}}),A('Revision 1','Budi',[11,12],1000,{kind:'new',treatments:{fu:[11],rd:[],rw:[12]},note:'Two new slides for the Q4 numbers.'}));
  if(RV!=='r1empty'){db.slide_shots.push(S(2,'approved','Revision 1',300,'Thomas'),S(5,RV==='r1done'?'approved':'ready','Revision 1',200,'Thomas'));
   if(RV==='r1done')db.slide_shots.push(S(7,'approved','Revision 1',150,'Budi'));
   if(RV==='new2')db.slide_shots.push(S(10,'ready','Revision 1',100,'Thomas'),S(11,'ready','Revision 1',90,'Budi'));}
  if(RV==='r1done')db.deliveries.push({order_key:K,stage:'Revision 1',file_name:K+'_Northwind_Revision 1.pptx',link:'https://drive.google.com/file/d/mockr1/view',uploaded_at:iso(30),uploaded_by_name:'Ridho'});}}}
// ?sd=1 (v3.06): order #351265 had a Sample Draft of slides 1-3, compiled as Only approved slides (a 3-slide file) and on
// Drive; the add-in recorded the customer's 24-slide deck (Sample Draft base_count). ?sd=old: compiled before v3.06 (no count)
// ?sd=fb: First Draft assigned with feedback and treatment rows (see below)
{const SD=new URLSearchParams(location.search).get('sd');if(SD){const P='Order #351265',K='351265';
 db.slide_shots=db.slide_shots.filter(x=>x.project!==P);db.slide_assignments=db.slide_assignments.filter(x=>x.order_key!==K);
 db.profiles.push(...['Thomas'].filter(nm=>!db.profiles.some(p=>p.user_id==='u'+nm)).map(nm=>({user_id:'u'+nm,name:nm,team:'Cascade'})));
 for(let k=1;k<=3;k++)db.slide_shots.push(Object.assign(shot(P,k,'sd'+k,'abc'[k-1],'approved',2000-k*10,'Cascade','Thomas'),{stage:'Sample Draft',total_slides:24,reviewed_by:'Ridho',reviewed_at:iso(1900)}));
 db.slide_assignments.push({id:'asd',order_key:K,order_name:P,assignee_id:'uThomas',assignee_name:'Thomas',assignee_team:'Cascade',slides:[1,2,3],stage:'Sample Draft',kind:'work',treatments:{fu:[1,2,3],rd:[],rw:[]},deadline:new Date(Date.now()+5*3600000).toISOString(),created_by:'Ridho',created_team:'Cascade',created_at:iso(2100)});
 db.order_stages=[{order_key:K,stage:'Sample Draft',base_count:SD==='old'?null:24,final_count:3,alt_positions:null,delivered_at:iso(1500),created_at:iso(2100)}];
 db.deliveries.push({order_key:K,stage:'Sample Draft',file_name:K+'_Northwind_Sample Draft.pptx',link:'https://drive.google.com/file/d/mocksd/view',uploaded_at:iso(1500),uploaded_by_name:'Ridho'});
 // ?sd=fb (FB per row, 15 Dec 2026): the First Draft is assigned: Thomas FB 1-2 at 0.5 and 3 at 0.25 (sample feedback) plus FU 4-10
 // in a second row, Budi RD 11-14 (Thomas = 1 + 0.25 + 7 = 8.25 points)
 if(SD==='fb'){db.profiles.push(...['Budi'].filter(nm=>!db.profiles.some(p=>p.user_id==='u'+nm)).map(nm=>({user_id:'u'+nm,name:nm,team:'Cascade'})));
  const A=(who,sl,tr,note)=>({id:'afd'+who,order_key:K,order_name:P,assignee_id:'u'+who,assignee_name:who,assignee_team:'Cascade',slides:sl,stage:'First Draft',kind:'work',treatments:tr,note:note||null,deadline:new Date(Date.now()+5*3600000).toISOString(),created_by:'Ridho',created_team:'Cascade',created_at:iso(1400)});
  db.slide_assignments.push(A('Thomas',[1,2,3,4,5,6,7,8,9,10],{f05:[1,2],f025:[3],fu:[4,5,6,7,8,9,10]},'Sample slides: apply the customer\'s feedback'),A('Budi',[11,12,13,14],{rd:[11,12,13,14]}));
  db.order_stages.push({order_key:K,stage:'First Draft',base_count:24,final_count:null,alt_positions:null,delivered_at:null,created_at:iso(1400)});}}}
// ?decks=… Multiple decks per order (18 Dec 2026; sql/order-decks.sql): order #351265 has 3 decks, each its own file:
//   Deck 1 "Annual report" 12 slides (Thomas), Deck 2 "Appendix" 8 slides (Budi 1-5, Thomas 6-8), Deck 3 "Speaker notes" 5 (Syarif).
//   3       First Draft running: Deck 1 all approved, Deck 2 slides 1-5 sent (1-2 approved), Deck 3 nothing sent.
//           Slide 1 is sent in Deck 1 and in Deck 2 (the same position in two decks never conflicts).
//   up      Deck 1 and Deck 3 on Drive, Deck 2 not (Information banner "2 of 3 decks are uploaded…")
//   done    every deck on Drive (green banner, Add Revision 1)
//   r1      Revision 1: Thomas FB on Deck 1 slide 2, Budi a new slide 9 in Deck 2
// ?decks=0: before sql/order-decks.sql (no order_decks table; every order is one deck)
{const DK=new URLSearchParams(location.search).get('decks');if(DK&&DK!=='0'){const P='Order #351265',K='351265',IMGS='abcde';
 db.slide_shots=db.slide_shots.filter(x=>x.project!==P);db.slide_assignments=db.slide_assignments.filter(x=>x.order_key!==K);
 db.profiles.push(...['Thomas','Budi','Syarif'].filter(nm=>!db.profiles.some(p=>p.user_id==='u'+nm)).map(nm=>({user_id:'u'+nm,name:nm,team:'Cascade'})));
 db.order_decks=[{order_key:K,deck_no:1,name:'Annual report'},{order_key:K,deck_no:2,name:'Appendix'},{order_key:K,deck_no:3,name:'Speaker notes'}];
 const up=DK==='up'||DK==='done'||DK==='r1', all=DK==='done'||DK==='r1';
 const S=(deck,num,st,stage,mins,who)=>Object.assign(shot(P,num,'d'+deck+'s'+num,IMGS[(num+deck)%5],st,mins,'Cascade',who),{file_key:'fk'+K+'deck'+deck,deck_no:deck,stage,total_slides:[0,12,8,5][deck]},st==='approved'?{reviewed_by:'Ridho',reviewed_at:iso(mins-5)}:{});
 const A=(deck,stage,who,slides,mins,o)=>Object.assign({id:'ad'+Math.random().toString(36).slice(2),order_key:K,order_name:P,deck_no:deck,assignee_id:'u'+who,assignee_name:who,assignee_team:'Cascade',slides,stage,kind:'work',treatments:{fu:slides},deadline:new Date(Date.now()+5*3600000).toISOString(),created_by:'Ridho',created_team:'Cascade',created_at:iso(mins)},o||{});
 for(let k=1;k<=12;k++)db.slide_shots.push(S(1,k,'approved','First Draft',3000-k*10,'Thomas'));
 for(let k=1;k<=(all?8:5);k++)db.slide_shots.push(S(2,k,all||k<=2?'approved':'ready','First Draft',2500-k*10,k<=5?'Budi':'Thomas'));
 if(up)for(let k=1;k<=5;k++)db.slide_shots.push(S(3,k,'approved','First Draft',2400-k*10,'Syarif'));
 db.slide_assignments.push(A(1,'First Draft','Thomas',[1,2,3,4,5,6,7,8,9,10,11,12],3200),A(2,'First Draft','Budi',[1,2,3,4,5],3200),A(2,'First Draft','Thomas',[6,7,8],3200,{note:'Appendix tables: keep the customer\'s numbers.'}),A(3,'First Draft','Syarif',[1,2,3,4,5],3200));
 const done=(d)=>all||(up&&d!==2);
 db.order_stages=[1,2,3].map(d=>({order_key:K,stage:'First Draft',deck_no:d,base_count:[0,12,8,5][d],final_count:done(d)?[0,12,8,5][d]:null,alt_positions:null,delivered_at:done(d)?iso(1500):null,created_at:iso(3200)}));
 [1,2,3].filter(done).forEach(d=>db.deliveries.push({order_key:K,stage:'First Draft',deck_no:d,file_name:K+'_'+db.order_decks[d-1].name+'_First Draft.pptx',link:'https://drive.google.com/file/d/mockdeck'+d+'/view',uploaded_at:iso(1500-d),uploaded_by_name:'Ridho'}));
 if(DK==='r1'){
  [1,2,3].forEach(d=>db.order_stages.push({order_key:K,stage:'Revision 1',deck_no:d,base_count:[0,12,8,5][d],final_count:null,alt_positions:null,delivered_at:null,created_at:iso(1000)}));
  db.slide_assignments.push(A(1,'Revision 1','Thomas',[2],1000,{treatments:{f05:[2]}}),A(2,'Revision 1','Budi',[9],1000,{kind:'new',treatments:{fu:[9]},note:'New slide after the appendix tables.'}));
  db.slide_shots.push(S(1,2,'ready','Revision 1',200,'Thomas'));}}}
// ?ns=… Slack notification settings (22 Dec 2026, sql/notification-settings.sql): ns=missing before the SQL (table unreadable:
// the account menu has no "Notification settings"), ns=hourly|designer|off a saved choice, ns=fail saving fails (error in the dialog)
{const NS=new URLSearchParams(location.search).get('ns');db.notification_settings=['hourly','designer','off'].includes(NS)?[{user_id:user.id,review_mode:NS}]:[];window.__nsMode=NS;}
if(!db.order_decks)db.order_decks=[];
if(!db.order_stages)db.order_stages=[];window.__db=db;
// ?many=2500 (17 Dec 2026, Max rows bug): that many shots over 60 orders #800000-#800059 sent over the last 27 days (order
// #800000 the oldest), plus #700001 (a slide 40 days old and one 20 days old: active, keep both) and #700002 (only a slide 40
// days old: removed by the daily clean-up). Supabase (and this mock) return at most 1000 rows per request.
const MANY=+new URLSearchParams(location.search).get('many')||0;
if(MANY){const per=Math.ceil(MANY/60),IMG='abcde';let made=0;
 for(let i=0;i<60&&made<MANY;i++)for(let k=1;k<=per&&made<MANY;k++,made++){const mins=27*1440-i*(26*1440/60)-k;
  db.slide_shots.push(shot('Order #'+(800000+i),k,'m'+i+'_'+k,IMG[(i+k)%5],k%3?'approved':'ready',mins,'Cascade',['Thomas','Budi','Rama'][i%3]));}
 db.slide_shots.push(shot('Order #700001',1,'o1a','a','approved',40*1440,'Cascade','Lina'),shot('Order #700001',2,'o1b','b','ready',20*1440,'Cascade','Lina'),shot('Order #700002',1,'o2a','c','approved',40*1440,'Cascade','Lina'));}
if(new URLSearchParams(location.search).get('empty')){db.slide_shots=[];db.slide_assignments=[];db.project_status=[];}
// ?act=1: Activity panel events today (sent with note, v2, alternative, approved, changes, comment with pin, voice note) and yesterday;
// ?act=empty: nothing happened today (everything is 2+ days old); &actopen=1 opens the panel after load (for screenshots)
const ACT=new URLSearchParams(location.search).get('act');
if(ACT){const S2=db.slide_shots, f=(p,num)=>S2.find(x=>x.project===p&&x.slide_number===num);
 const B1=f('Order #351164',1); B1.note='I used custom font for this order. File will be sent via Slack'; B1.created_at=iso(2);
 const A1=f('Order #351265',1); Object.assign(A1,{reviewed_by:'Ridho',reviewed_at:iso(15)});
 const A2=f('Order #351265',2); Object.assign(A2,{status:'changes',reviewed_by:'Kevin',reviewed_at:iso(60),version:2});
 const C1=f('Order #45236',1); Object.assign(C1,{reviewed_by:'Ridho',reviewed_at:iso(60*26)});
 db.slide_shots.push(Object.assign(shot('Order #45236',1,'altx','a','ready',45,'Cascade','Rama'),{alternative_of:1}));
 db.shot_comments.push({id:'c1',shot_id:A2.id,author:'Kevin',author_id:'uKevin',body:'Can we make the title shorter?',x:.4,y:.3,resolved:false,created_at:iso(62)},
  {id:'c2',shot_id:A2.id,author:'Kevin',author_id:'uKevin',body:'',audio_path:'voice/c2.webm',audio_duration:120,x:.6,y:.5,resolved:false,created_at:iso(64)},
  {id:'c3',shot_id:C1.id,author:'Ridho',author_id:'dm1',body:'Looks good, thanks!',x:null,y:null,resolved:false,created_at:iso(60*25)});
 if(ACT==='empty'){const old=(t)=>t&&new Date(new Date(t).getTime()-2*864e5).toISOString();db.slide_shots.forEach(x=>{x.created_at=old(x.created_at);x.reviewed_at=old(x.reviewed_at);});db.shot_comments.forEach(c=>{c.created_at=old(c.created_at);});}}
// ?details=mix: slide details on order #351265: slide 1 notes + 3 fonts (one long "Applied at"), slide 2 fonts but no notes, slide 3 none (older send)
if(new URLSearchParams(location.search).get('details')){const g=(n)=>db.slide_shots.filter(x=>x.project==='Order #351265'&&x.slide_number===n);
 const F3=[{font:'Arial',size:44,roles:['title'],count:1,sample:'OKAM Account Management Expectations'},{font:'Calibri',size:28,roles:['body'],count:2,sample:'What successful ownership looks like across the account'},{font:'Arial',size:9,roles:['footnote'],count:1,sample:'US Air % Sea freight volumes, FY2026'}];
 g(1).forEach(x=>{x.details={fonts:F3,smallest:9,notes:{present:true,text:'Client: keep the CFO quote on this slide. Chart values updated per call on Monday.'},size:{w:13.33,h:7.5}};});
 g(2).forEach(x=>{x.details={fonts:F3.slice(0,2),smallest:28,notes:{present:false,text:''},size:{w:13.33,h:7.5}};});
 g(3).forEach(x=>{x.details=null;});
 if(new URLSearchParams(location.search).get('details')==='many')g(1).forEach(x=>{x.details.fonts=Array.from({length:14},(_,i)=>({font:['Arial','Calibri','Georgia'][i%3],size:10+i*2,roles:['body'],count:1,sample:'Sample text line '+(i+1)}));});}
// &rvact=1: opens the order activity popover on the review page (use with &order=N&slide=M)
if(new URLSearchParams(location.search).get('rvact'))window.addEventListener('load',()=>setTimeout(()=>{const b=document.getElementById('rvActBtn');if(b)b.click();},1500));
if(new URLSearchParams(location.search).get('actopen'))window.addEventListener('load',()=>setTimeout(()=>{const b=document.getElementById('actBtn');if(b)b.click();},900));
window.supabase={createClient(){return{auth:{getSession:async()=>({data:{session:OUT?null:{user}}}),signInWithOAuth:async()=>({data:{},error:null}),signOut:async()=>{},updateUser:async()=>({data:{user},error:null}),signInWithPassword:async()=>({data:{user},error:null})},from:q,
 rpc:async(name)=>({data:name==='is_member'?VIEWER!=='out':name==='is_temp_dm'?VIEWER==='temp':null,error:null}),
 storage:{from(){return{createSignedUrls:async(p)=>({data:p.map(x=>({path:x,signedUrl:IM[x]})),error:null}),createSignedUrl:async(x)=>({data:{signedUrl:IM[x]},error:null}),upload:async()=>({data:{},error:null}),remove:async()=>({data:{},error:null})}}},
 channel:__channel,removeChannel(c){if(c){c.removed=true;c.joined=false}}}}};
})();
