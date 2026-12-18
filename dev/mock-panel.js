(function(){
const IMG="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="#1e2350"/><text x="20" y="40" fill="#fff" font-family="serif" font-size="22">Annual Summit</text></svg>');
const qs=new URLSearchParams(location.search); const st=qs.get('st')||'notsent'; const n=+(qs.get('n')||1);
// Distributed order #45236: this user (Bela) assigned slides 1-5, matching deck ids
const ids=[...Array(10)].map((_,i)=>'deck'+(i+1)+'#'+(i+1));
const user={id:'u-bela',email:'bela@24slides.com',user_metadata:{name:'Bela',team:'Cascade'}};
const settings={'slideqa.orderSet':'1','slideqa.project':'Order #45236','slideqa.fileKey':'fk-1234'};
// Document settings survive a reload of the panel (as in PowerPoint), so Change Order ID's reload keeps the new order
{let saved=null;try{const nav=performance.getEntriesByType('navigation')[0];if(nav&&nav.type==='reload')saved=JSON.parse(sessionStorage.getItem('mock.settings')||'null');else sessionStorage.removeItem('mock.settings');}catch(e){}
 window.__mockSettingsSaved=saved;}
const keepSettings=()=>{try{sessionStorage.setItem('mock.settings',JSON.stringify(settings))}catch(e){}};
window.Office={HostType:{PowerPoint:1},EventType:{DocumentSelectionChanged:1},context:{requirements:{isSetSupported:()=>true},document:{url:'/x/45236_Deck.pptx',settings:{get:k=>settings[k]||'',set:(k,v)=>settings[k]=v,remove:k=>{delete settings[k]},saveAsync(cb){keepSettings();cb&&cb()}},addHandlerAsync(){}}},onReady(cb){setTimeout(()=>cb({host:'PowerPoint'}),20)}};
window.PowerPoint={run:async(fn)=>{await fn({sync:async()=>{},presentation:{insertSlidesFromBase64(b64,o){if(window.__insThrow&&window.__insThrow(b64,ids,o))return;const i=ids.indexOf(o.targetSlideId);ids.splice(i<0?ids.length:i+1,0,window.__nextInsertId||('compiled'+(++window.__ins||(window.__ins=1))+'#'+Math.random().toString(36).slice(2,6)));window.__nextInsertId=null;window.__inserted=(window.__inserted||[]).concat([{after:o.targetSlideId,fmt:o.formatting,bytes:b64.length}])},slides:{load(){},get items(){return ids.map(id=>({id}))},getItem:(gid)=>({delete(){const i=ids.indexOf(gid);if(i>=0)ids.splice(i,1);window.__deleted=(window.__deleted||[]).concat(gid)},shapes:{load(){},items:(window.__shapes||[])},setSelectedShapes(ids){window.__selectedShapes=ids;},getImageAsBase64:()=>({value:window.__imgB64||'iVBORw0KGgoAAAANSUhEUgAAAUAAAAC0CAIAAABqhmJGAAACKElEQVR4nO3TMQ0AIQDAwOeFsGAI/2rwwEKa3Cno0jHX/oCm/3UAcM/AEGZgCDMwhBkYwgwMYQaGMANDmIEhzMAQZmAIMzCEGRjCDAxhBoYwA0OYgSHMwBBmYAgzMIQZGMIMDGEGhjADQ5iBIczAEGZgCDMwhBkYwgwMYQaGMANDmIEhzMAQZmAIMzCEGRjCDAxhBoYwA0OYgSHMwBBmYAgzMIQZGMIMDGEGhjADQ5iBIczAEGZgCDMwhBkYwgwMYQaGMANDmIEhzMAQZmAIMzCEGRjCDAxhBoYwA0OYgSHMwBBmYAgzMIQZGMIMDGEGhjADQ5iBIczAEGZgCDMwhBkYwgwMYQaGMANDmIEhzMAQZmAIMzCEGRjCDAxhBoYwA0OYgSHMwBBmYAgzMIQZGMIMDGEGhjADQ5iBIczAEGZgCDMwhBkYwgwMYQaGMANDmIEhzMAQZmAIMzCEGRjCDAxhBoYwA0OYgSHMwBBmYAgzMIQZGMIMDGEGhjADQ5iBIczAEGZgCDMwhBkYwgwMYQaGMANDmIEhzMAQZmAIMzCEGRjCDAxhBoYwA0OYgSHMwBBmYAgzMIQZGMIMDGEGhjADQ5iBIczAEGZgCDMwhBkYwgwMYQaGMANDmIEhzMAQZmAIMzCEGRjCDAxhBoYwA0OYgSHMwBBmYAgzMIQZGMIMDGEGhjADQ5iBIczAEGZgCDMwhBkYwgwMYQaGMANDmIEhzMAQZmAIO6hIAfmFdwRCAAAAAElFTkSuQmCC'}),exportAsBase64:()=>({value:window.__fccExport?btoa('SLIDE:'+gid):(window.__exportB64||'')})})},setSelectedSlides(a){const i=ids.indexOf(a[0]);if(i>=0)window.__sel=i+1;},getSelectedSlides:()=>({load(){},items:[{id:ids[(window.__sel||n)-1]}]})}})}};
const now=Date.now(),iso=(m)=>new Date(now-m*60000).toISOString();
const db={design_managers:new URLSearchParams(location.search).get('dm')?[{user_id:'u-bela'}]:[],slide_shots:[],shot_comments:[],
 teams:[...'Ablaze Alpha Avvenger Bright Cascade Clementine Clover Cosmic Fortis Fourtastic Horme Hustle Jackdaw Magnetic Meraki Nucleonz Phoenix Radiant Sirius Titant Vincero'.split(' ').map(n=>({name:n,office:'Indonesia',active:true})),...'Alpaka Kaleido Polaris'.split(' ').map(n=>({name:n,office:'Peru',active:true}))],
 profiles:[{user_id:'u-bela',name:'Bela',team:new URLSearchParams(location.search).get('team')==='none'?null:(new URLSearchParams(location.search).get('team')||'Cascade')}],
 slide_files:[],deliveries:[],compile_errors:[],order_stages:[],order_decks:[],slide_assignments:[{order_key:'45236',order_name:'Order #45236',assignee_id:'u-bela',assignee_name:'Bela',assignee_team:'Cascade',slides:[1,2,3,4,5,6,7,8,9,10]},
                    {order_key:'45236',order_name:'Order #45236',assignee_id:'u-kevin',assignee_name:'Kevin',assignee_team:'Cascade',slides:[11]}]};
// ?pilot=A|B (v3.09, pilot #355266): Bela is assigned 32-42. A = the original 42-slide deck; B = a WIP file with slides 1-31
// deleted and "Number slides from" 32 (11 slides, 32-42). &wf=1: the file carries the working-file flag. &sent=32: slide 32 was
// already sent from the original deck (B is a copy, so same slide ids; &newids=1: B's slides were pasted in, so new ids)
{const pl=qs.get('pilot');if(pl){ids.splice(0,ids.length,...[...Array(42)].map((_,i)=>'deck'+(i+1)+'#'+(i+1)));
 db.slide_assignments=[{order_key:'45236',order_name:'Order #45236',assignee_id:'u-bela',assignee_name:'Bela',assignee_team:'Cascade',slides:[32,33,34,35,36,37,38,39,40,41,42]},{order_key:'45236',order_name:'Order #45236',assignee_id:'u-kevin',assignee_name:'Kevin',assignee_team:'Cascade',slides:[...Array(31)].map((_,i)=>i+1)}];
 if(pl==='B'){ids.splice(0,31);if(qs.get('newids'))ids.splice(0,11,...[...Array(11)].map((_,i)=>'wip'+(i+32)+'#'+(i+101)));window.__exportB64=window.__exportB64||'UEsDBBQAAAAAAPNukF1b+FJ2swAAALMAAAAUAAAAcHB0L3ByZXNlbnRhdGlvbi54bWw8P3htbCB2ZXJzaW9uPSIxLjAiPz48cDpwcmVzZW50YXRpb24geG1sbnM6cD0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL3ByZXNlbnRhdGlvbm1sLzIwMDYvbWFpbiIgZmlyc3RTbGlkZU51bT0iMzIiPjxwOnNsZFN6IGN4PSIxMjE5MjAwMCIgY3k9IjY4NTgwMDAiLz48L3A6cHJlc2VudGF0aW9uPlBLAQIUAxQAAAAAAPNukF1b+FJ2swAAALMAAAAUAAAAAAAAAAAAAACAAQAAAABwcHQvcHJlc2VudGF0aW9uLnhtbFBLBQYAAAAAAQABAEIAAADlAAAAAAA=';settings['slideqa.fileKey']='fk-wip';}
 if(qs.get('wf'))settings['slideqa.workfile']='45236';
 if(qs.get('sent'))db.slide_shots.push({id:'p32',order_key:'45236',file_key:'fk-1234:u-bela',slide_id:'deck32#32',project:'Order #45236',slide_number:32,designer:'Bela',designer_id:'u-bela',team:'Cascade',status:'ready',version:1,image_path:'p',created_at:iso(30),total_slides:42});}}
// ?pilot=U (v3.12, Uda's test on #111111): a 69-slide file, Bela assigned 33-34, Kevin the rest. In the page:
// __setFirst(34) changes "Number slides from"; __keepOnly([33,34]) deletes every other slide (1-based places in the file)
{if(qs.get('pilot')==='U'){ids.splice(0,ids.length,...[...Array(69)].map((_,i)=>'deck'+(i+1)+'#'+(i+1)));
 db.slide_assignments=[{order_key:'45236',order_name:'Order #45236',assignee_id:'u-bela',assignee_name:'Bela',assignee_team:'Cascade',slides:[33,34]},{order_key:'45236',order_name:'Order #45236',assignee_id:'u-kevin',assignee_name:'Kevin',assignee_team:'Cascade',slides:[...Array(69)].map((_,i)=>i+1).filter(n=>n!==33&&n!==34)}];}
 window.__deckIds=ids;window.__keepOnly=(places)=>{const keep=places.map(p=>ids[p-1]);ids.splice(0,ids.length,...keep);};
 window.__setFirst=async(n)=>{if(!window.JSZip)await needJSZip();const z=new JSZip();z.file('ppt/presentation.xml','<?xml version="1.0"?><p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"'+(n>1?' firstSlideNum="'+n+'"':'')+'><p:sldSz cx="12192000" cy="6858000"/></p:presentation>');window.__exportB64=await z.generateAsync({type:'base64'});};}
// ?alt=free: Bela has slides 1-8, so 9 and 10 are unassigned · ?alt=sent: slide 10 was sent as an alternative of slide 1
// ?alt=mid: slide 2 of the file is marked as an alternative of slide 1 (inserted mid-deck), the rest must keep their numbers
// ?first=7: the file numbers its slides from 7 (Design > Slide Size); Bela is assigned 7-16
{if(qs.get('first')==='7'){window.__exportB64=window.__exportB64||'UEsDBBQAAAAAAAeHel3BKPvcsgAAALIAAAAUAAAAcHB0L3ByZXNlbnRhdGlvbi54bWw8P3htbCB2ZXJzaW9uPSIxLjAiPz48cDpwcmVzZW50YXRpb24geG1sbnM6cD0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL3ByZXNlbnRhdGlvbm1sLzIwMDYvbWFpbiIgZmlyc3RTbGlkZU51bT0iNyI+PHA6c2xkU3ogY3g9IjEyMTkyMDAwIiBjeT0iNjg1ODAwMCIvPjwvcDpwcmVzZW50YXRpb24+UEsBAhQDFAAAAAAAB4d6XcEo+9yyAAAAsgAAABQAAAAAAAAAAAAAAIABAAAAAHBwdC9wcmVzZW50YXRpb24ueG1sUEsFBgAAAAABAAEAQgAAAOQAAAAAAA==';db.slide_assignments[0].slides=[7,8,9,10,11,12,13,14,15,16];db.slide_assignments[1].slides=[17];}}
{const alt=qs.get('alt');if(alt==='free'||alt==='sent')db.slide_assignments[0].slides=[1,2,3,4,5,6,7,8];
 if(alt==='sent')db.slide_shots.push({id:'alt1',file_key:'fk-1234:u-bela',slide_id:ids[9],project:'Order #45236',slide_number:1,alternative_of:1,designer:'Bela',designer_id:'u-bela',team:'Cascade',status:'ready',version:1,image_path:'p',created_at:iso(3),total_slides:10});
 if(alt==='mid')settings['slideqa.alt']=JSON.stringify({[ids[1]]:1});}
if(st==='seed'){db.slide_shots.push({id:'a8',file_key:'fk-1234:u-bela',slide_id:ids[7],project:'Order #45236',slide_number:8,designer:'Bela',designer_id:'u-bela',status:'ready',version:1,image_path:'p',created_at:iso(9),total_slides:10},{id:'a9',file_key:'fk-1234:u-bela',slide_id:ids[8],project:'Order #45236',slide_number:4,designer:'Bela',designer_id:'u-bela',status:'ready',version:1,image_path:'p',created_at:iso(8),total_slides:10});}
// ?teamid=1 (v3.01, pilot #354635): Bela 1-5, Kevin 6-10. Kevin sent position 7 from his own file with the same slide id as
// Bela's slide 2 (her file was copied from his): slide 2 stays Bela's slide 2. Bela also sent her slide 3 from another file
// (fk-A) at position 5: her own send still places it (Slide 3 → Slide 5).
if(qs.get('teamid')){db.slide_assignments=[{order_key:'45236',order_name:'Order #45236',assignee_id:'u-bela',assignee_name:'Bela',assignee_team:'Cascade',slides:[1,2,3,4,5]},{order_key:'45236',order_name:'Order #45236',assignee_id:'u-kevin',assignee_name:'Kevin',assignee_team:'Cascade',slides:[6,7,8,9,10]}];
 db.slide_shots.push({id:'k7',file_key:'fk-9:u-kevin',slide_id:ids[1],project:'Order #45236',slide_number:7,designer:'Kevin',designer_id:'u-kevin',team:'Cascade',status:'ready',version:1,image_path:'p',created_at:iso(30),total_slides:10},
  {id:'b5',file_key:'fk-A:u-bela',slide_id:ids[2],project:'Order #45236',slide_number:5,designer:'Bela',designer_id:'u-bela',team:'Cascade',status:'ready',version:1,image_path:'p',created_at:iso(40),total_slides:10});}
// ?replace=1 (v2.82): Bela sent slide 8 (v1) and Kevin sent his own slide at position 3, so 3 stays locked for Bela.
// window.__pasteOver(8) replaces file slide 8 with a pasted slide (new slide id), as a designer would.
if(qs.get('replace')){db.slide_shots.push({id:'r8',file_key:'fk-1234:u-bela',slide_id:ids[7],project:'Order #45236',slide_number:8,designer:'Bela',designer_id:'u-bela',team:'Cascade',status:'changes',version:1,image_path:'p',created_at:iso(20),total_slides:10},{id:'k3',file_key:'fk-9:u-kevin',slide_id:'kevin-3',project:'Order #45236',slide_number:3,designer:'Kevin',designer_id:'u-kevin',team:'Cascade',status:'ready',version:1,image_path:'p',created_at:iso(15),total_slides:10});}
// ?xfile=1 (v2.87, pilot #354513): Bela did the First Draft in file A (fk-A; slide 4 up to v3) and Revision 1 (slides 2, 4)
// in this file (fk-1234) with the same slide ids; versions restarted at v1 here. ?xfile=twice: Kevin also sent slide 4 in Revision 1.
if(qs.get('xfile')){const R=(o)=>Object.assign({project:'Order #45236',alternative_of:null,designer:'Bela',designer_id:'u-bela',team:'Cascade',status:'approved',image_path:'p',total_slides:10},o);
 db.slide_assignments=[{order_key:'45236',order_name:'Order #45236',assignee_id:'u-bela',assignee_name:'Bela',assignee_team:'Cascade',slides:[1,2,3,4,5,6],stage:'First Draft',created_at:iso(900)},
  {order_key:'45236',order_name:'Order #45236',assignee_id:'u-bela',assignee_name:'Bela',assignee_team:'Cascade',slides:[2,4],stage:'Revision 1',created_at:iso(250)}];
 [1,2,3,4,5,6].forEach(k=>db.slide_shots.push(R({id:'A'+k+'v1',file_key:'fk-A:u-bela',slide_id:ids[k-1],slide_number:k,version:1,created_at:iso(800-k)})));
 db.slide_shots.push(R({id:'A4v2',file_key:'fk-A:u-bela',slide_id:ids[3],slide_number:4,version:2,created_at:iso(700)}),R({id:'A4v3',file_key:'fk-A:u-bela',slide_id:ids[3],slide_number:4,version:3,created_at:iso(600)}));
 db.slide_shots.push(R({id:'B2v1',file_key:'fk-1234:u-bela',slide_id:ids[1],slide_number:2,version:1,created_at:iso(150)}),R({id:'B4v1',file_key:'fk-1234:u-bela',slide_id:ids[3],slide_number:4,version:1,created_at:iso(140)}));
 if(qs.get('xfile')==='moved'){db.slide_assignments[1].slides=[2];db.slide_assignments.push({order_key:'45236',order_name:'Order #45236',assignee_id:'u-kevin',assignee_name:'Kevin',assignee_team:'Cascade',slides:[4],stage:'Revision 1',created_at:iso(250)});db.slide_shots.push(R({id:'K4',file_key:'fk-9:u-kevin',slide_id:'kevin-4',slide_number:4,version:1,designer:'Kevin',designer_id:'u-kevin',created_at:iso(100)}));}
 if(qs.get('xfile')==='twice')db.slide_shots.push(R({id:'K4',file_key:'fk-9:u-kevin',slide_id:'kevin-4',slide_number:4,version:1,designer:'Kevin',designer_id:'u-kevin',created_at:iso(100)}));
 db.deliveries.push({order_key:'45236',stage:'First Draft',name:'Deck',link:'https://drive.google.com/file/d/mock0/view',uploaded_at:iso(60)});
 const lat={};db.slide_shots.forEach(r=>{const k=r.file_key+'|'+r.slide_id;if(!lat[k]||r.version>lat[k].version)lat[k]=r});
 Object.values(lat).forEach(r=>db.slide_files.push({order_key:'45236',file_key:r.file_key,slide_id:r.slide_id,version:r.version,storage_path:'45236/'+r.designer_id+'/'+r.slide_id+'.pptx',size_bytes:900000}));}
window.__db=db;window.__pasteOver=(k)=>{const old=ids[k-1];ids.splice(k-1,1,'pasted'+k+'#'+Math.random().toString(36).slice(2,6));return old;};
if(st==='changes'){db.slide_shots.push({id:'s1',file_key:'fk-1234:u-bela',slide_id:ids[0],project:'Order #45236',slide_number:1,designer:'Bela',designer_id:'u-bela',status:'changes',reviewed_by:'Habillian B Putro',reviewed_at:iso(4),version:1,image_path:'p',created_at:iso(5),total_slides:5});db.shot_comments.push({id:'c1',shot_id:'s1',author:'Habillian B Putro',author_id:'u-dm',body:'Make the title bigger and align the chart to the left.',x:0.6,y:0.4,resolved:false,created_at:iso(4)});}
if(st==='approved')db.slide_shots.push({id:'s1',file_key:'fk-1234:u-bela',slide_id:ids[0],project:'Order #45236',slide_number:1,designer:'Bela',designer_id:'u-bela',status:'approved',reviewed_by:'Habillian B Putro',reviewed_at:iso(4),version:1,image_path:'p',created_at:iso(5),total_slides:5});
if(st==='waiting'||st==='ready'||st==='update') db.slide_shots.push({id:'s1',file_key:'fk-1234:u-bela',slide_id:ids[0],project:'Order #45236',slide_number:1,designer:'Bela',designer_id:'u-bela',status:'ready',version:1,image_path:'p',created_at:iso(5),total_slides:5});
// ?compile=ready|blocked|dlfail: this file is a compile starter for order 45236 (needs dm=1 to compile)
// ?gone=1: the file's saved order (#99999) was deleted, so it has no distribution rows: the order step asks again with a banner
// ?gone=err: same file, but the distribution query fails (network): the saved order is kept
if(qs.get('gone'))settings['slideqa.project']='Order #99999';
// ?wrong=1 (v3.02, pilot #354971): the file was first linked to the wrong order #11111 (Bela assigned 1-5 there) and Bela sent
// slides 1 and 10 (the latter moved to Slide 2) there; slide 1 has changes requested with Danny's comment. Change the Order ID to
// 45236 with the pencil: none of #11111's sends, status or feedback may show. (Settings survive the reload, see above.)
if(qs.get('wrong')){settings['slideqa.project']='Order #11111';
 db.slide_assignments.push({order_key:'11111',order_name:'Order #11111',assignee_id:'u-bela',assignee_name:'Bela',assignee_team:'Cascade',slides:[1,2,3,4,5]});
 db.slide_shots.push({id:'w1',file_key:'fk-1234:u-bela',slide_id:ids[0],project:'Order #11111',slide_number:1,designer:'Bela',designer_id:'u-bela',team:'Cascade',status:'changes',reviewed_by:'Danny',reviewed_at:iso(30),version:2,image_path:'p',created_at:iso(40),total_slides:10},
  {id:'w10',file_key:'fk-1234:u-bela',slide_id:ids[9],project:'Order #11111',slide_number:2,designer:'Bela',designer_id:'u-bela',team:'Cascade',status:'ready',version:1,image_path:'p',created_at:iso(35),total_slides:10});
 db.shot_comments.push({id:'wc1',shot_id:'w1',author:'Danny',author_id:'u-danny',body:'Wrong order: this feedback belongs to #11111.',x:0.5,y:0.5,resolved:false,created_at:iso(30)});}
if(window.__mockSettingsSaved)Object.keys(settings).forEach(k=>delete settings[k]),Object.assign(settings,window.__mockSettingsSaved);
// ?ask=1: the file has no order yet ("Which order is this?")
if(qs.get('ask'))settings['slideqa.orderSet']='';
{const cm=qs.get('compile');if(cm){
 window.__shapes=[{id:'s1',name:'Slideshot compile',type:'Placeholder',textFrame:{textRange:{text:'Compile Order #45236',load(){}}}}];
 ids.splice(1);settings['slideqa.orderSet']='';
 const A=(id,num,des,alt,stat,ver,min)=>({id,file_key:'fk-'+des+':u-'+des,slide_id:'slide-'+id,project:'Order #45236',slide_number:num,alternative_of:alt||null,designer:des,designer_id:'u-'+des,team:'Cascade',status:stat||'approved',version:ver||1,image_path:'p',created_at:iso(min||30),total_slides:4});
 db.slide_shots.push(A('1',1,'bela'),A('2',2,'rio'),A('3',3,'bela',null,cm==='blocked'?'ready':'approved'),A('4',1,'rio',1,'approved',1,20),A('5',1,'bela',1,'approved',1,10));
 db.slide_assignments=[{order_key:'Order #45236',order_name:'Order #45236',assignee_id:'u-bela',assignee_name:'Bela',assignee_team:'Cascade',slides:cm==='blocked'?[1,3,6]:[1,3]},{order_key:'Order #45236',order_name:'Order #45236',assignee_id:'u-rio',assignee_name:'Rio',assignee_team:'Cascade',slides:[2]}];
 db.slide_shots.forEach(r=>{if(!(cm==='blocked'&&r.slide_id==='slide-2'))db.slide_files.push({order_key:'45236',file_key:r.file_key,slide_id:r.slide_id,version:r.version,storage_path:'45236/'+r.designer_id+'/'+r.slide_id+'.pptx',size_bytes:900000})});
}}
// ?decks=d1|d2 (v3.14, designer Bela): order #45236 has 3 decks. d1 = Bela is assigned in Deck 2 only (slides 1-5; Kevin has
// Deck 1 slides 1-10 and Deck 2 slides 6-8, and already sent Deck 1 slide 1 from his file): the deck question is skipped.
// d2 = Bela also has Deck 1 slide 11: the question is asked. &deck=N = the file already knows its deck.
{const dk=qs.get('decks');if(dk==='d1'||dk==='d2'){
 db.order_decks.push({order_key:'45236',deck_no:1,name:'Annual report'},{order_key:'45236',deck_no:2,name:'Appendix'},{order_key:'45236',deck_no:3,name:'Speaker notes'});
 const A=(id,nm,sl,d)=>({order_key:'45236',order_name:'Order #45236',assignee_id:id,assignee_name:nm,assignee_team:'Cascade',slides:sl,deck_no:d,stage:'First Draft'});
 db.slide_assignments=[A('u-kevin','Kevin',[1,2,3,4,5,6,7,8,9,10],1),A('u-bela','Bela',[1,2,3,4,5],2),A('u-kevin','Kevin',[6,7,8],2)].concat(dk==='d2'?[A('u-bela','Bela',[11],1)]:[]);
 db.slide_shots.push({id:'k1',order_key:'45236',file_key:'fk-kevin:u-kevin',slide_id:'k-1',project:'Order #45236',slide_number:1,designer:'Kevin',designer_id:'u-kevin',team:'Cascade',status:'ready',version:1,image_path:'p',created_at:iso(30),total_slides:10,deck_no:1,stage:'First Draft'});
 db.order_stages.push(...[[1,10],[2,8],[3,5]].map(([d,n])=>({order_key:'45236',stage:'First Draft',deck_no:d,base_count:n})));
 if(qs.get('deck'))settings['slideqa.deck']=qs.get('deck');
}}
// ?stage=ready|notready|short|rev|revonly|again|sample|fdsample|full|onlyagain|onlychanged (+ dm=1): compile into the customer's file (v2.77). The open file is the customer's 12-slide deck
// (its slide ids don't match the sent ones); First Draft: Anwar 1-4, Ridho 5 and 12 (+ alternative 5a). rev = Revision 1 (Anwar 2-3)
// after a First Draft upload; short = the file has only 10 slides; again = this file was compiled for First Draft before.
{const sm=qs.get('stage');if(sm){
 ids.splice(0,ids.length,...[...Array(sm==='short'?10:12)].map((_,i)=>'cust'+(i+1)+'#'+(i+1)));
 const S=(num,des,o)=>Object.assign({id:'st'+des+num+(o&&o.v||1),file_key:'fk-'+des+':u-'+des,slide_id:'d-'+des+'-'+num,project:'Order #45236',slide_number:num,alternative_of:null,designer:des==='anwar'?'Anwar':'Ridho',designer_id:'u-'+des,team:'Cosmic',status:'approved',version:1,image_path:'p',created_at:iso(40),total_slides:12},o||{});
 const rows=(st,a,r)=>[{order_key:'45236',order_name:'Order #45236',assignee_id:'u-anwar',assignee_name:'Anwar',assignee_team:'Cosmic',slides:a,stage:st},...(r?[{order_key:'45236',order_name:'Order #45236',assignee_id:'u-ridho',assignee_name:'Ridho',assignee_team:'Cosmic',slides:r,stage:st}]:[])];
 db.slide_assignments=rows('First Draft',[1,2,3,4],[5,12]);
 db.slide_shots.push(S(1,'anwar'),S(2,'anwar'),S(3,'anwar',sm==='notready'?{status:'ready'}:{}),S(4,'anwar'),S(5,'ridho'),S(5,'ridho',{slide_id:'d-ridho-5a',alternative_of:5,created_at:iso(35)}));
 if(sm!=='notready')db.slide_shots.push(S(12,'ridho'));
 if(sm==='rev'||sm==='revonly'){db.slide_shots.forEach(r=>{r.created_at=iso(300)});db.slide_assignments=db.slide_assignments.concat(rows('Revision 1',[2,3]));
  db.deliveries.push({order_key:'45236',stage:'First Draft',name:'Northwind Pitch',link:'https://drive.google.com/file/d/mock0/view',uploaded_at:iso(200)});
  db.slide_shots.push(S(2,'anwar',{id:'r2',version:2,created_at:iso(30)}),S(3,'anwar',{id:'r3',version:2,created_at:iso(20)}));}
 // late (v2.86, pilot #354513): Revision 1 assigned 250 min ago, revised slides sent from another working file 150/120 min ago,
 // the First Draft uploaded to Drive only 60 min ago. ?stage=late&rowsat=0 = rows without created_at (falls back to the upload).
 if(sm==='late'){db.slide_shots.forEach(r=>{r.created_at=iso(400)});db.slide_assignments.forEach(a=>{a.created_at=iso(500)});db.slide_assignments=db.slide_assignments.concat(rows('Revision 1',[2,3]).map(a=>Object.assign(a,qs.get('rowsat')==='0'?{}:{created_at:iso(250)})));
  db.deliveries.push({order_key:'45236',stage:'First Draft',name:'Northwind Pitch',link:'https://drive.google.com/file/d/mock0/view',uploaded_at:iso(60)});
  db.slide_shots.push(S(2,'anwar',{id:'r2',file_key:'fk-anwar2:u-anwar',slide_id:'w-anwar-2',version:1,created_at:iso(150)}),S(3,'anwar',{id:'r3',file_key:'fk-anwar2:u-anwar',slide_id:'w-anwar-3',version:1,created_at:iso(120)}));}
 // revonly (v3.05, pilot #354971): Revision 1 (Anwar 2-3) in a file compiled for the First Draft with Only approved slides
 // (7 slides: 1-5, 12 and the alternative 5a). Must compile as Keep all: 2 approved + 5 unchanged, nothing deleted.
 if(sm==='revonly'){ids.splice(0,ids.length,'c1#1','c2#2','c3#3','c4#4','c5#5','c12#6','c5a#7');settings['slideshot.compiled']=JSON.stringify({order:'45236',stage:'First Draft',at:iso(250),alts:['c5a#7'],news:[],mode:'only',slots:[1,2,3,4,5,12].map((n,i)=>({n,id:['c1#1','c2#2','c3#3','c4#4','c5#5','c12#6'][i]}))});}
 if(sm==='again')settings['slideshot.compiled']=JSON.stringify({order:'45236',stage:'First Draft',at:iso(90),alts:[]});
 // v2.90 compile options. sample = Sample Draft (Anwar 1-2, Ridho 5) in the 12-slide file: choice shown, Only approved preselected.
 // fdsample = First Draft after a Sample Draft of 1 and 3 (uploaded); First Draft = Anwar 2, 4, Ridho 5, 12: row "From the Sample Draft 1, 3".
 // full = 6-slide file, every slide assigned: no choice. onlyagain = a 3-slide file compiled with Only approved slides (Replace again);
 // onlychanged = the same, but slide 3 was added to the Sample Draft since (stop: open the customer's file again).
 // onlygone = the same file, but the DM deleted slide 2 from it; onlystage = that file opened when the order is in First Draft.
 if(['sample','fdsample','full','onlyagain','onlychanged','onlygone','onlystage'].includes(sm)){
  db.slide_shots=db.slide_shots.filter(r=>!(r.project==='Order #45236'&&/^st/.test(r.id)));
  if(sm==='onlystage'){db.slide_assignments=rows('First Draft',[1,2,3],[5]);db.slide_shots.push(...[1,2,3].map(n=>S(n,'anwar')),S(5,'ridho'));}
  if(sm==='sample'||sm==='onlyagain'||sm==='onlychanged'||sm==='onlygone'){const a=sm==='onlychanged'?[1,2,3]:[1,2];db.slide_assignments=rows('Sample Draft',a,[5]);db.slide_shots.push(...a.map(n=>S(n,'anwar')),S(5,'ridho'));}
  if(sm==='fdsample'){db.slide_assignments=rows('Sample Draft',[1,3]).map(x=>Object.assign(x,{created_at:iso(600)})).concat(rows('First Draft',[2,4],[5,12]).map(x=>Object.assign(x,{created_at:iso(400)})));
   db.deliveries.push({order_key:'45236',stage:'Sample Draft',name:'Northwind Pitch',link:'https://drive.google.com/file/d/mocks/view',uploaded_at:iso(450)});
   db.slide_shots.push(S(1,'anwar',{created_at:iso(500)}),S(3,'anwar',{created_at:iso(500)}),S(2,'anwar'),S(4,'anwar'),S(5,'ridho'),S(12,'ridho'));}
  if(sm==='full'){ids.splice(6);db.slide_assignments=rows('First Draft',[1,2,3,4],[5,6]);db.slide_shots.push(...[1,2,3,4].map(n=>S(n,'anwar')),S(5,'ridho'),S(6,'ridho'));}
  if(['onlyagain','onlychanged','onlygone','onlystage'].includes(sm)){ids.splice(0,ids.length,...(sm==='onlygone'?['c1#1','c5#3']:['c1#1','c2#2','c5#3']));settings['slideshot.compiled']=JSON.stringify({order:'45236',stage:'Sample Draft',at:iso(90),alts:[],mode:'only',slots:[{n:1,id:'c1#1'},{n:2,id:'c2#2'},{n:5,id:'c5#3'}]});}
 }
 // Multiple decks (v3.14) with stage=ready&dm=1: ?decks=3 = the First Draft above is Deck 1 (Annual report, 12 slides); Deck 2
 // (Appendix, 8): Anwar 1-3, approved; Deck 3 (Speaker notes, 5): Ridho 1-2, one waiting. &deck=1 = the file already knows its deck
 // (else "Which deck is this?"). &dfile=8 = the open file has 8 slides (wrong deck). &up=23 = decks 2 and 3 are on Drive (this
 // upload is the last: "All 3 decks are on Drive"); &up=2 = deck 2 only. &cmp=3 = deck 3 is compiled.
 if(qs.get('decks')==='3'){
  db.order_decks.push({order_key:'45236',deck_no:1,name:'Annual report'},{order_key:'45236',deck_no:2,name:'Appendix'},{order_key:'45236',deck_no:3,name:'Speaker notes'});
  db.slide_assignments.forEach(a=>{a.deck_no=1});db.slide_shots.forEach(r=>{r.deck_no=1});
  db.slide_assignments.push(Object.assign(rows('First Draft',[1,2,3])[0],{deck_no:2}),Object.assign(rows('First Draft',[],[1,2])[1],{deck_no:3}));
  db.slide_shots.push(...[1,2,3].map(n=>S(n,'anwar',{id:'d2a'+n,file_key:'fk-anwar-d2:u-anwar',slide_id:'d2-anwar-'+n,deck_no:2})),S(1,'ridho',{id:'d3r1',file_key:'fk-ridho-d3:u-ridho',slide_id:'d3-ridho-1',deck_no:3}),S(2,'ridho',{id:'d3r2',file_key:'fk-ridho-d3:u-ridho',slide_id:'d3-ridho-2',deck_no:3,status:'ready'}));
  db.order_stages.push({order_key:'45236',stage:'First Draft',deck_no:1,base_count:12},{order_key:'45236',stage:'First Draft',deck_no:2,base_count:8},{order_key:'45236',stage:'First Draft',deck_no:3,base_count:5,compiled_at:qs.get('cmp')==='3'?iso(20):null});
  const up=qs.get('up')||'';[2,3].forEach(k=>{if(up.includes(String(k)))db.deliveries.push({order_key:'45236',stage:'First Draft',deck_no:k,name:k===2?'Appendix':'Speaker notes',link:'https://drive.google.com/file/d/mockdeck'+k+'/view',uploaded_at:iso(30)})});
  if(qs.get('deck'))settings['slideqa.deck']=qs.get('deck');
  if(qs.get('dfile'))ids.splice(+qs.get('dfile'));
 }
 const lat={};db.slide_shots.forEach(r=>{const k=r.file_key+'|'+r.slide_id;if(!lat[k]||r.version>lat[k].version)lat[k]=r});
 Object.values(lat).forEach(r=>db.slide_files.push({order_key:'45236',file_key:r.file_key,slide_id:r.slide_id,version:r.version,deck_no:r.deck_no||1,storage_path:'45236/'+r.designer_id+'/'+r.slide_id+'.pptx',size_bytes:900000}));
 db.profiles.push({user_id:'u-anwar',name:'Anwar',team:'Cosmic'},{user_id:'u-ridho',name:'Ridho',team:'Cosmic'});
 }}
// Revision rounds (v2.98, explicit stages: order_stages rows). Designer (Bela, order #45236, 10-slide deck):
// ?rv=r1     First Draft (Bela 1-10) on Drive; Revision 1: Bela revises 2, 3 and makes new slides 11, 12. The file has 12
//            slides: 11 and 12 map to the new slots. Slide 2 was v2 in the First Draft; its Revision 1 send is v1.
// ?rv=ask    the same, but the file has 13 slides (one extra): the panel asks "Which slide is for slide 11?"
// ?rv=done   Revision 1 is already on Drive too: sending shows the "already on Google Drive" error
// DM compile (with dm=1): ?stage=rnew  Revision 1 in a 12-slide customer file (First Draft final = 12): Anwar revises 2, 3
//            (+ alternative 2a), Ridho makes new slides 13, 14. ?stage=rnewcount  the same, file has 11 slides (warning).
{const rv=qs.get('rv');if(rv){
 ids.splice(0,ids.length,...[...Array(rv==='ask'?13:12)].map((_,i)=>'deck'+(i+1)+'#'+(i+1)));
 const B=(o)=>Object.assign({project:'Order #45236',alternative_of:null,designer:'Bela',designer_id:'u-bela',team:'Cascade',file_key:'fk-1234:u-bela',status:'approved',image_path:'p',total_slides:10,version:1},o);
 db.slide_assignments=[{order_key:'45236',order_name:'Order #45236',assignee_id:'u-bela',assignee_name:'Bela',assignee_team:'Cascade',slides:[1,2,3,4,5,6,7,8,9,10],stage:'First Draft',kind:'work',created_at:iso(900)},
  {order_key:'45236',order_name:'Order #45236',assignee_id:'u-bela',assignee_name:'Bela',assignee_team:'Cascade',slides:[2,3],stage:'Revision 1',kind:'work',created_at:iso(100)},
  {order_key:'45236',order_name:'Order #45236',assignee_id:'u-bela',assignee_name:'Bela',assignee_team:'Cascade',slides:[11,12],stage:'Revision 1',kind:'new',created_at:iso(100)}];
 for(let i=1;i<=10;i++)db.slide_shots.push(B({id:'fd'+i,slide_id:ids[i-1],slide_number:i,stage:'First Draft',created_at:iso(800-i)}));
 db.slide_shots.push(B({id:'fd2b',slide_id:ids[1],slide_number:2,stage:'First Draft',version:2,created_at:iso(700)}));
 db.order_stages.push({order_key:'45236',stage:'First Draft',final_count:10,delivered_at:iso(300)},{order_key:'45236',stage:'Revision 1',base_count:10,delivered_at:rv==='done'?iso(10):null});
 db.deliveries.push({order_key:'45236',stage:'First Draft',uploaded_at:iso(300)});
 if(rv==='done')db.deliveries.push({order_key:'45236',stage:'Revision 1',uploaded_at:iso(10)});
}}
{const sm=qs.get('stage');if(sm==='rnew'||sm==='rnewcount'){
 ids.splice(0,ids.length,...[...Array(sm==='rnewcount'?11:12)].map((_,i)=>'cust'+(i+1)+'#'+(i+1)));
 db.slide_shots=[];db.slide_files=[];
 const S=(num,des,o)=>Object.assign({id:'rn'+des+num+(o&&o.slide_id||''),file_key:'fk-'+des+':u-'+des,slide_id:'d-'+des+'-'+num,project:'Order #45236',slide_number:num,alternative_of:null,designer:des==='anwar'?'Anwar':'Ridho',designer_id:'u-'+des,team:'Cosmic',status:'approved',version:1,image_path:'p',stage:'Revision 1',created_at:iso(40),total_slides:12},o||{});
 const row=(id,nm,sl,kind,st,at)=>({order_key:'45236',order_name:'Order #45236',assignee_id:'u-'+id,assignee_name:nm,assignee_team:'Cosmic',slides:sl,stage:st,kind,created_at:iso(at)});
 db.slide_assignments=[row('anwar','Anwar',[1,2,3,4,5,6],'work','First Draft',900),row('ridho','Ridho',[7,8,9,10,11,12],'work','First Draft',900),
  row('anwar','Anwar',[2,3],'work','Revision 1',100),row('ridho','Ridho',[13,14],'new','Revision 1',100)];
 for(let i=1;i<=12;i++)db.slide_shots.push(S(i,i<7?'anwar':'ridho',{id:'fdc'+i,stage:'First Draft',version:i===2?3:1,created_at:iso(700)}));
 db.slide_shots.push(S(2,'anwar'),S(3,'anwar'),S(2,'anwar',{slide_id:'d-anwar-2a',alternative_of:2,created_at:iso(35)}),S(13,'ridho'),S(14,'ridho',{created_at:iso(30)}));
 db.order_stages.push({order_key:'45236',stage:'First Draft',final_count:12,delivered_at:iso(300)},{order_key:'45236',stage:'Revision 1',base_count:12});
 db.deliveries.push({order_key:'45236',stage:'First Draft',name:'Northwind Pitch',link:'https://drive.google.com/file/d/mock0/view',uploaded_at:iso(300)});
 const lat={};db.slide_shots.forEach(r=>{const k=r.file_key+'|'+r.slide_id;if(!lat[k]||r.created_at>lat[k].created_at)lat[k]=r});
 Object.values(lat).forEach(r=>db.slide_files.push({order_key:'45236',file_key:r.file_key,slide_id:r.slide_id,shot_id:r.id,version:r.version,storage_path:'45236/'+r.designer_id+'/'+r.slide_id+'.pptx',size_bytes:900000}));
 db.profiles.push({user_id:'u-anwar',name:'Anwar',team:'Cosmic'},{user_id:'u-ridho',name:'Ridho',team:'Cosmic'});
}}
window.__errLog=db.compile_errors;   // compile / Drive error log (v2.95)
// ?bigids=1 (with stage=ready&dm=1&cmt=1): the customer's deck has slide ids at PowerPoint's limit, as order #354830
// (2147483635-2147483646). The mock gives new slides highest + 1, else the lowest free id, and refuses (InvalidArgument) a
// slide file whose comments name an id past 2147483647 (v2.97). bigids=skip: past the limit it gives another free id than the
// lowest, so the first try misses and the second asks for that id
if(qs.get('bigids')){setTimeout(()=>{if(!/^cust/.test(ids[0]||''))return;ids.splice(0,ids.length,...ids.map((_,i)=>(2147483635+i)+'#'+(i+1)));window.__cmtOn=[ids[1],ids[11]];},0);
 const MAX=2147483647,num=(x)=>parseInt(x,10)||0;
 setTimeout(()=>{window.__cmtPrepare=async(b64,b,want)=>{window.__cmtPrepared=(window.__cmtPrepared||[]).concat(want);return 'BIG:'+want+':'+b64};
 window.__insThrow=(b64,list,o)=>{const m=String(b64).match(/^BIG:(\d+)#/);
  if(m&&+m[1]>MAX)throw Object.assign(new Error('InvalidArgument'),{name:'RichApi.Error',code:'InvalidArgument',debugInfo:{code:'InvalidArgument',errorLocation:'Presentation.insertSlidesFromBase64'}});
  const used=new Set(list.map(num));let id=Math.max(...used)+1;if(id>MAX){id=256;while(used.has(id))id++;if(qs.get('bigids')==='skip'){id+=5;while(used.has(id))id++;}}
  list.splice(list.indexOf(o.targetSlideId)+1,0,id+'#'+(m?'c':'p')+Math.random().toString(36).slice(2,6));
  const w=m&&String(b64).match(/^BIG:([^:]+):/)[1];if(w&&num(w)===id)list[list.indexOf(o.targetSlideId)+1]=w;   // the comments' own creationId when the id matches
  window.__inserted=(window.__inserted||[]).concat([{after:o.targetSlideId}]);return true};},0);}
// Customer comments on compile (v2.91): ?cmt=1 = old slides 2 and 12 of the customer's file have comments; cmt=fail = reading them fails;
// cmt=lost = the slide lands with another id twice, so slide 2's comments can't be kept (needs stage=…&dm=1)
{const cm=qs.get('cmt');window.__cmtRead=async()=>({});if(cm){
 window.__cmtRead=async(t)=>{await new Promise(r=>setTimeout(r,400));if(cm==='fail')throw new Error('mock read failure');const o={};t.forEach(id=>{if(/^(cust2|cust12|c2)#/.test(id)||(window.__cmtOn||[]).includes(id))o[id]={modern:[{xml:''}],legacy:null,authors:[],legacyAuthors:[],summary:{threads:1}}});return o};
 window.__cmtPrepare=async(b64,b,want)=>{window.__cmtPrepared=(window.__cmtPrepared||[]).concat(want);if(cm!=='lost')window.__nextInsertId=want;return /^throw/.test(cm)?'CMT:'+b64:b64};
 // cmt=throw: inserting the slide WITH comments throws (as on Windows, #354830) after half-adding it: compile goes on without comments.
 // cmt=throwall: the plain insert that follows throws too: compile stops with the reason line and a compile_errors row.
 if(/^throw/.test(cm))window.__insThrow=(b64,list,o)=>{const E=()=>Object.assign(new Error('An internal error has occurred.'),{name:'RichApi.Error',code:'GeneralException',debugInfo:{code:'GeneralException',message:'An internal error has occurred.',errorLocation:'Presentation.insertSlidesFromBase64'}});
  if(String(b64).startsWith('CMT:')){window.__nextInsertId=null;list.splice(list.indexOf(o.targetSlideId)+1,0,'half'+Date.now()+'#1');window.__plainThrow=cm==='throwall';throw E()}
  if(String(b64).startsWith('PROBE:ids')&&cm==='throwall')throw E();
  if(String(b64).startsWith('PROBE:'))return false;
  if(window.__plainThrow){throw E()}return false};
 window.__cmtProbe=async(b64,kind)=>'PROBE:'+kind+':'+b64;
}}
// Drive (phase 3): ?drive=fail makes the upload fail (prevfail: only the slide previews, prevold: drive-upload not redeployed yet; v2.94: big = 245 MB file, pdffail, gsfail); ?delivery=1 = a compiled file opened again (needs dm=1)
{const dm=qs.get('drive'),files={};
 if(qs.get('delivery')){ids.splice(3);settings['slideshot.delivery']=JSON.stringify({order:'45236',stage:'First Draft',name:'Northwind Pitch',link:'https://drive.google.com/file/d/mock1/view'});settings['slideqa.orderSet']='';db.deliveries.push({order_key:'45236',stage:'First Draft',name:'Northwind Pitch',link:'https://drive.google.com/file/d/mock1/view',uploaded_at:iso(60)});}
 window.__readFile=(onPct,pdf)=>new Promise(ok=>{let i=0;const iv=setInterval(()=>{onPct(++i/4);if(i===4){clearInterval(iv);ok(new Blob([new Uint8Array(Math.round((pdf?1.6:dm==='huge'?430:dm==='big'?245:3)*1048576))]))}},120)});
 window.__fileSize=()=>new Promise(ok=>setTimeout(()=>ok((dm==='huge'?430:dm==='big'?245:3)*1048576),300));
 window.__driveCall=async(action,b)=>{await new Promise(r=>setTimeout(r,150));
  // v3.01 too-big slide files to Drive: ?bigdrive=old (drive-upload not redeployed: DMs only) | fail (the upload fails)
  const bd=qs.get('bigdrive');
  if(action==='bigslide_start'){if(bd==='old')return Promise.reject(new Error('Only a DM can upload final files.'));const k='big/'+b.order+'/'+b.slide;files[k]=files[k]||{id:'mockbig'+Math.random().toString(36).slice(2,8),fn:b.order+'_Slide '+b.slide+'.pptx'};window.__driveReset('mock:'+k);return{uploadUrl:'mock:'+k,fileName:files[k].fn}}
  if(action==='bigslide_finish'){if(bd==='fail')return Promise.reject(new Error('Drive 503: backend error'));return{link:'https://drive.google.com/file/d/'+b.fileId+'/view',name:'x'}}
  if(action==='slides'){if(dm==='gsfail')return Promise.reject(new Error('Drive 500: conversion failed'));return{link:'https://docs.google.com/presentation/d/mockgs'+Math.random().toString(36).slice(2,6)+'/edit',name:b.order+'_'+b.name+'_'+b.stage}}
  if(action==='start'){window.__start=b;const pdf=b.kind==='pdf',fn=b.order+'_'+b.name+'_'+b.stage+(pdf?'.pdf':'.pptx'),k=b.order+'/'+b.stage+(b.deck?'/'+b.deck.folder:'')+(pdf?'/pdf':'');const rep=!!files[k]&&files[k].fn===fn;files[k]=files[k]&&rep?files[k]:{id:'mock'+Math.random().toString(36).slice(2,8),fn};window.__driveReset('mock:'+k);return{uploadUrl:'mock:'+k,fileName:fn,path:k+'/'+fn,replacing:rep,kind:pdf?'pdf':'pptx'}}
  if(action==='previews'){if(dm==='prevold')return Promise.reject(new Error('unknown action'));return{folderLink:'https://drive.google.com/drive/folders/mockprev',uploads:b.files.map(f=>(window.__driveReset('mockjpg:'+f.name),{name:f.name,uploadUrl:'mockjpg:'+f.name})),removed:0}}
  if(action==='finish'){const f=Object.values(files).find(x=>x.id===b.fileId);const link='https://drive.google.com/file/d/'+b.fileId+'/view';const dn=b.deck?b.deck.no:1;window.__finish=b;if(b.kind==='pdf')return{link,name:f.fn};const i=db.deliveries.findIndex(d=>d.order_key===b.order&&d.stage===b.stage&&(d.deck_no||1)===dn);const row={order_key:b.order,stage:b.stage,deck_no:dn,name:b.name,link,uploaded_at:new Date().toISOString()};if(i>=0)db.deliveries[i]=row;else db.deliveries.push(row);return{link,name:f.fn,stageFolderLink:b.deck?'https://drive.google.com/drive/folders/mock'+b.order:undefined}}};
 // v3.04: a fake resumable session per upload URL (chunks with Content-Range, "bytes */size" asks what it has).
 // ?drive=huge: 430 MB file. &net=drop: the connection drops once at 60% (half a chunk arrived); noprog: no upload progress
 // events (as a webview might); slow: ~0.6 s per 8 MB chunk (time left shows after 10 s). window.__upLog lists every request.
 const net=qs.get('net'),sess={};let dropped=false;window.__retryWait=[150,150,150];window.__upLog=[];
 const idFor=(url)=>url.startsWith('mockjpg:')?'j'+Math.random().toString(36).slice(2,8):files[url.slice(5)].id;
 window.__driveReset=(url)=>{delete sess[url]};
 window.__driveSend=(url,body,h,onLoaded)=>new Promise((ok,fail)=>{
  const st=sess[url]=sess[url]||{got:0},cr=h['Content-Range'],total=cr?+cr.split('/')[1]:body.size,rng=()=>st.got?'bytes=0-'+(st.got-1):null;
  const fin=()=>({status:200,range:null,text:JSON.stringify({id:idFor(url)})});
  window.__upLog.push({url,cr:cr||'(whole)',size:body?body.size:0,had:st.got});
  if(!body)return setTimeout(()=>ok(st.got>=total?fin():{status:308,range:rng(),text:''}),40);
  if(url.startsWith('mockjpg:')&&dm==='prevfail')return setTimeout(()=>ok({status:503,range:null,text:''}),40);
  const start=cr?+cr.slice(6).split('-')[0]:0,n=body.size;
  if(start!==st.got)return setTimeout(()=>ok({status:308,range:rng(),text:''}),30);
  const ms=!cr?750:net==='slow'?600:Math.max(60,n/8388608*60),steps=5;
  const bad=dm==='fail'||(dm==='pdffail'&&url.endsWith('/pdf')),drop=net==='drop'&&!dropped&&!url.startsWith('mockjpg:')&&(start+n)/total>=0.6;
  let i=0;const iv=setInterval(()=>{i++;if(onLoaded&&net!=='noprog')onLoaded(Math.round(n*i/steps));
   if((drop||bad)&&i===3){clearInterval(iv);if(drop){dropped=true;st.got=start+Math.floor(n*0.5/262144)*262144;}return fail(new Error('the upload was interrupted (check your connection)'))}
   if(i===steps){clearInterval(iv);st.got=start+n;ok(st.got>=total?fin():{status:308,range:'bytes=0-'+(st.got-1),text:''})}},ms/steps);
 });}
// Slide files: seeded shots count as saved unless ?file=missing; uploads take ~1.5 s (?file=slow: 6 s, ?file=fail: always fail)
// ?big=N (v3.01, pilot #354635): the slide file at position N was too big to store (56 MB): a slide_files row with status
// too_big and no file. With stage=…&dm=1 compile skips it; for a designer (st=seed&n=8&big=8) the bar says so.
// ?file=big: the next send of this session is over the limit (the panel's size check uses window.__fileMax); it goes to Drive.
// &bigdrive=link: the ?big=N row has a Drive link (compile shows Open slide file).
if(qs.get('file')==='big'){window.__fileMax=1;window.__exportB64=window.__exportB64||'UEsDBBQAAAAAAA==';}
setTimeout(()=>{const bn=+qs.get('big');if(!bn)return;const sh=db.slide_shots.filter(r=>r.slide_number===bn&&!r.alternative_of).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)))[0];if(!sh)return;
 const f=db.slide_files.find(x=>x.file_key===sh.file_key&&x.slide_id===sh.slide_id),row={order_key:'45236',file_key:sh.file_key,slide_id:sh.slide_id,shot_id:sh.id,version:sh.version,storage_path:null,size_bytes:58720256,status:'too_big',drive_link:qs.get('bigdrive')==='link'?'https://drive.google.com/file/d/mockbig1/view':null};
 if(f)Object.assign(f,row);else db.slide_files.push(row);},0);
{const fm=qs.get('file');if(fm!=='missing'&&!qs.get('stage'))db.slide_shots.forEach(r=>db.slide_files.push({file_key:r.file_key,slide_id:r.slide_id,version:r.version,size_bytes:2400000}));
 window.__slidePut=(path,blob,onPct,job)=>new Promise((ok,fail)=>{const total=fm==='slow'?6000:1500;let t=0;const iv=setInterval(()=>{if(job.aborted){clearInterval(iv);const e=new Error('aborted');e.aborted=true;return fail(e)}t+=150;onPct(Math.min(99,Math.round(t/total*100)));if(t>=total){clearInterval(iv);if(fm==='fail'){const e=new Error('Storage 500: mock');e.status=500;fail(e)}else ok()}},150)});}
// Realtime mock (load reduction, 16 Dec 2026): channels keep their bindings; window.__rtEmit(table, type, row) calls the
// handlers whose filter matches (eq / in; DELETE bindings get {old:{id}} only). ?rt=fail: the channel answers CHANNEL_ERROR.
window.__rt=[];window.__qlog=[];
const __okey=(p)=>{const t=String(p||'').trim();const m=t.match(/^(?:order\s*)?#?\s*(\d+)\s*$/i)||t.match(/^(?:order\s*)?#?\s*(\d{5,7})(?!\d)/i);return m?m[1]:t.toLowerCase()};
const __rtMatch=(f,row)=>{if(!f)return true;const m=f.match(/^(\w+)=(eq|in)\.(.*)$/);if(!m||!row)return false;const v=row[m[1]]==null?'':String(row[m[1]]);return m[2]==='eq'?v===m[3]:m[3].replace(/^\(|\)$/g,'').split(',').includes(v)};
window.__rtEmit=(table,type,row)=>{let n=0;window.__rt.filter(c=>!c.removed&&c.joined).forEach(c=>c.binds.forEach(([ev,o,fn])=>{if(o.table!==table)return;if(o.event!=='*'&&o.event!==type)return;
 if(type==='DELETE'){if(o.filter)return;n++;return fn({eventType:type,new:{},old:{id:row.id}})}
 if(!__rtMatch(o.filter,row))return;n++;fn({eventType:type,new:row,old:{}})}));return n};
const __channel=(topic)=>{const c={topic,binds:[],removed:false,joined:false,on(ev,o,fn){c.binds.push([ev,o,fn]);return c},subscribe(cb){window.__rt.push(c);setTimeout(()=>{if(c.removed)return;const fail=new URLSearchParams(location.search).get('rt')==='fail';c.joined=!fail;if(cb)cb(fail?'CHANNEL_ERROR':'SUBSCRIBED',fail?new Error('Unable to subscribe to changes with given parameters (column order_key)'):undefined)},50);return c}};return c};
function q(t){let f=[],op='select',payload=null;const o={_k:[],_sel:'',select(c){o._sel=c||'';return o},order(k,opt){(o._ord=o._ord||[]).push([k,!(opt&&opt.ascending===false)]);return o},limit(n){o._lim=n;return o},range(a,b){o._rng=[a,b];return o},upsert(p){op='upsert';payload=p;return o},update(p){op='update';payload=p;return o},in(k,v){o._k.push(k);f.push(r=>v.includes(r[k]));return o},neq(k,v){f.push(r=>r[k]!==v);return o},gte(){return o},lt(){o._n=1;return o},eq(k,v){o._k.push(k);f.push(r=>r[k]===v);return o},ilike(k,v){o._k.push(k+'~');const re=new RegExp('^'+String(v).replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/%/g,'.*')+'$','i');f.push(r=>re.test(String(r[k]||'')));return o},insert(p){op='insert';payload=p;return o},single(){o._one=1;return o},maybeSingle(){o._one=1;return o},
 then(r){{const nk=new URLSearchParams(location.search).get('nokey');window.__qlog.push(t+(o._k.length?'['+o._k.join(',')+']':''));if(nk&&(t==='slide_shots'||t==='shot_comments')&&(o._k.includes('order_key')||/order_key/.test(o._sel)))return r({data:null,error:{message:'column '+t+'.order_key does not exist',code:'42703'}});if(!nk&&t==='slide_shots')db[t].forEach(x=>{if(x.order_key==null)x.order_key=__okey(x.project)});if(!nk&&t==='shot_comments')db[t].forEach(x=>{if(x.order_key==null){const s=db.slide_shots.find(y=>y.id===x.shot_id);if(s){x.order_key=__okey(s.project);x.team=s.team||null}}})}if(t==='slide_assignments'&&qs.get('gone')==='err')return r({data:null,error:{message:'Failed to fetch'}});let d=o._n?[]:db[t].filter(x=>f.every(g=>g(x)));if(op==='upsert'){const x=payload;const i=db[t].findIndex(y=>y.file_key===x.file_key&&y.slide_id===x.slide_id);if(i>=0)db[t][i]=x;else db[t].push(x);d=[x]}if(op==='update'){d.forEach(x=>Object.assign(x,payload));window.__updates=(window.__updates||[]).concat([[t,payload]])}if(op==='insert'&&t==='slide_shots'){const num=s=>s==='Sample Draft'?0:s==='First Draft'?1:/Revision (\d+)/.test(s||'')?+RegExp.$1+1:-1;const st=db.slide_assignments.filter(a=>a.stage).sort((a,b)=>num(b.stage)-num(a.stage))[0];if(st&&db.order_stages.some(x=>x.stage===st.stage)&&db.deliveries.some(x=>x.stage===st.stage))return r({data:null,error:{message:'SLIDESHOT_STAGE_DONE: '+st.stage+' of order #45236 is already on Google Drive.',code:'P0001'}});(Array.isArray(payload)?payload:[payload]).forEach(x=>{if(st)x.stage=st.stage})}if(op==='insert'){const rows=(Array.isArray(payload)?payload:[payload]).map(x=>({id:'i'+Math.random(),created_at:new Date().toISOString(),designer_id:user.id,status:'ready',...x}));db[t].push(...rows);d=rows}if(op==='select'&&!o._one){d=d.slice();if(o._ord)d.sort((a,b)=>{for(const[k,asc]of o._ord){const x=a[k]??'',y=b[k]??'';if(x<y)return asc?-1:1;if(x>y)return asc?1:-1}return 0});const st=o._rng?o._rng[0]:0;d=d.slice(st,st+Math.min(o._rng?o._rng[1]-o._rng[0]+1:1e9,o._lim||1e9,1000))}if(op==='select'&&t==='slide_shots'&&o._sel&&o._sel!=='*'){const cols=o._sel.split(',').map(c=>c.trim());d=d.map(x=>Object.fromEntries(cols.filter(c=>c in x).map(c=>[c,x[c]])))}r({data:o._one?(d[0]||null):d,error:null})}};return o}
const OUT=!!qs.get('out');
window.supabase={createClient(){return{auth:{getSession:async()=>({data:{session:OUT?null:{user}}}),signOut:async()=>{},setSession:async()=>({data:{session:{user}},error:null}),updateUser:async(o)=>({data:{user:Object.assign({},user,{user_metadata:Object.assign({},user.user_metadata,o.data)})},error:null}),signInWithPassword:async()=>{const m=new URLSearchParams(location.search).get('signin');if(m==='throw')throw new Error('Acquiring an exclusive Navigator LockManager lock timed out');if(m==='hang')return new Promise(()=>{});if(m==='bad')return{data:{},error:{message:'Invalid login credentials'}};return{data:{user},error:null}}},from:q,rpc:async(n)=>({data:n==='is_member'?new URLSearchParams(location.search).get('member')!=='0':null,error:null}),storage:{from(){return{download:async(path)=>(qs.get('compile')==='dlfail'&&path.includes('slide-3')?{data:null,error:{message:'Object not found'}}:{data:new Blob([new Uint8Array([80,75,3,4])]),error:null}),upload:async()=>({data:{},error:null}),createSignedUrls:async(p)=>({data:p.map(x=>({path:x,signedUrl:IMG})),error:null}),createSignedUrl:async()=>({data:{signedUrl:IMG},error:null})}}},channel:__channel,removeChannel(c){if(c){c.removed=true;c.joined=false}}}}};
})();
// Slack sign-in handoff (Edge Function login-handoff + system browser). ?handoff=ok (default) | fail | wait
(function(){const mode=new URLSearchParams(location.search).get('handoff')||'ok';let takes=0;window.__opened=[];
 window.open=(u)=>{const t={closed:false,close(){t.closed=true},location:{set href(v){window.__opened.push(v)}}};if(u)window.__opened.push(u);return t;};
 const real=window.fetch.bind(window);
 window.fetch=async(u,o)=>{if(!String(u).includes('/functions/v1/login-handoff'))return real(u,o);
  const b=JSON.parse(o.body||'{}');let r={status:'error'};
  if(b.action==='start')r={status:'started'};
  else if(b.action==='cancel')r={status:'cancelled'};
  else if(b.action==='take'){takes++;r=mode==='wait'||takes<2?{status:'pending'}:mode==='fail'?{status:'failed',error:'Signups not allowed for this instance'}:{status:'ok',access_token:'at',refresh_token:'rt'};}
  window.__handoff=(window.__handoff||[]).concat(b.action);
  return new Response(JSON.stringify(r),{headers:{'Content-Type':'application/json'}});};})();

// ?fcc=diff|ok|none|fail (with stage=…&dm=1): Final content check (v2.99). The real compare-original.js loads, then readDeck /
// compare are swapped for fakes: a slide export reads "SLIDE:<id>", the customer's original has 12 slides ("orig1"…).
// marks = Marks in table (26 marks), mark1 = one mark; diff = some compiled slides differ (by their id), all = every slide has one difference, ok = every slide matches, none = no original on this computer
// (choosing any .pptx gives the fake original), fail = the check throws. The original is seeded in IndexedDB (not for none).
{const fm=new URLSearchParams(location.search).get('fcc');if(fm){
 window.__fccExport=true;let real=null;
 const word=()=>({cat:'words',loc:'text',slideLoc:'text',orig:{pre:'Revenue grew in',mid:'2024',post:''},slide:{pre:'Revenue grew in',mid:'2025',post:''},text:'Revenue grew in 2025'});
 // marks / mark1: Marks in table (v3.00): 26 X marks (labels from the Manhattan pilot deck) + one word change, or a single mark
 const ROWS=['Live Trailer Interleaving','Optimized Put-away Travel','Detention & Demurrage','Digital Twin Yard Visibility','Complex & Composite Yards','Automated Pre-Receipt Allocation','Transportation Aware Check-In','Opportunistic Empty Trailer Assignment','Automated Trailer & Door Assignments'],COLS=['Manhattan Active\u00AE WM','Manhattan Active\u00AE TM','Manhattan Active\u00AE SC'];
 const marks=(n)=>[{cat:'marks',loc:'table',count:n,marks:[...Array(n)].map((_,k)=>({text:'X',label:ROWS[Math.floor(k/3)%ROWS.length]+' \u00B7 '+COLS[k%3],row:1+Math.floor(k/3),col:1+k%3}))},word()];
 const fake={
  readDeck:async(blob)=>{const t=await blob.text();if(t.startsWith('SLIDE:')){if(fm==='fail')throw new Error('mock: check failed');return{first:1,slides:[{blocks:[t.slice(6)],links:[]}]};}
   return{first:1,slides:[...Array(12)].map((_,i)=>({blocks:['orig'+(i+1)],links:[]}))};},
  withLinks:(x)=>x.blocks,
  compare:(orig,mine)=>{if(fm==='all')return[word()];if(fm==='marks'||fm==='mark1')return marks(fm==='mark1'?1:26);if(fm!=='diff')return[];const id=String(mine[0]||'').split('#')[0];let h=0;for(const c of id)h+=c.charCodeAt(0);return h%3===0?[]:[...Array(h%5+1)].map(word);}};
 Object.defineProperty(window,'CompareOriginal',{configurable:true,get(){return real?Object.assign({},real,fake):undefined},set(v){real=v}});
 if(fm!=='none'){const rq=indexedDB.open('slideshot-compare',1);rq.onupgradeneeded=()=>rq.result.createObjectStore('originals');
  rq.onsuccess=()=>{const tx=rq.result.transaction('originals','readwrite');tx.objectStore('originals').put({name:'Northwind original.pptx',size:1,lastModified:0,savedAt:Date.now(),first:1,v:3,slides:[...Array(12)].map((_,i)=>['orig'+(i+1)])},'order:45236');};}
}}
