const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const url='http://localhost:8765/?broker=ws://localhost:8765/mqtt';const pages=[];
 const mk=async(name,hash)=>{const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();await p.route(/fonts\./,r=>r.abort());
  p.on('pageerror',e=>errs.push(name+': '+e.message));await p.goto(url+(hash?'#'+hash:''));await p.fill('#nameIn',name);pages.push(p);return p;};
 const host=await mk('Etash');await host.click('#createBtn');await host.waitForSelector('#game:not([hidden])');const code=await host.textContent('#codeTxt');
 for(const n of ['Sam','Lee','Ana']){await host.fill('#seatIn',n);await host.click('text=Seat them');}
 for(const n of ['Maya','Dev']){const p=await mk(n,code);await p.click('#joinBtn');}
 await host.waitForFunction(()=>S.players.length===6);await host.click('text=Deal the roles');
 const dismiss=async()=>{for(const p of pages)await p.evaluate(()=>{const v=document.querySelector('#veil');let n=0;while(!v.hidden&&n++<10)v.click();});};
 const ids=await Promise.all(pages.map(p=>p.evaluate(()=>me.id)));const roles=await host.evaluate(()=>secret.roles);
 await host.waitForTimeout(400);await dismiss();
 // role handoff
 await host.click('button.btn.ghost:has-text("Sam")');await host.click('text=Show me');const rc=await host.textContent('.rolecard h2');console.log('Sam role card:',rc);await dismiss();
 let shot=0;
 for(let g=0;g<80;g++){await host.waitForTimeout(250);await dismiss();const s=await host.evaluate(()=>JSON.parse(JSON.stringify(S)));
  if(s.phase==='end'){console.log('END',s.end.winner,s.end.reason,'quests',s.quests.map(q=>q.ok?'W':'L'+q.fails).join(' '));break;}
  await Promise.all(pages.map(p=>p.waitForFunction(st=>S&&S.step===st,s.step,{timeout:5000})));
  const L=s.players[s.li];
  if(s.phase==='propose'){const lp=L.local?host:pages[ids.indexOf(L.id)];const need=await lp.evaluate(()=>teamSize());
   for(let k=0;k<need;k++)await lp.evaluate(id=>seatClick(id),s.players[(s.li+k)%6].id);
   if(L.local){await pages[1].waitForFunction(n=>shownTeam().length===n,need);if(!shot++){await host.screenshot({path:'/tmp/shot-table.png',fullPage:true});}}
   await lp.click('text=Propose this team');}
  else if(s.phase==='vote'){for(const p of pages)await p.click('#panel>.row button.btn.good');
   for(const p of s.players.filter(p=>p.local))await host.click(`#panel .row:has(b:text-is("${p.name}")) button.btn.good`);
   await host.waitForFunction(st=>S.step>st,s.step);}
  else if(s.phase==='quest'){if(shot===1){shot++;await host.screenshot({path:'/tmp/shot-table-quest.png',fullPage:true});}
   for(const id of s.team){const pl=s.players.find(p=>p.id===id);const evil=!['merlin','percival','servant'].includes(roles[id]);
    if(pl.local){await host.click(`text=Pass to ${pl.name} to play`);await host.click('text=Show me');await host.click(evil?'#veil .card.f':'#veil .card.s');await host.waitForFunction(()=>document.querySelector('#veil').hidden);}
    else await pages[ids.indexOf(id)].click(evil?'#panel .card.f':'#panel .card.s');}
   await host.waitForFunction(st=>S.step>st,s.step);}
  else if(s.phase==='assassin'){const aid=Object.keys(roles).find(i=>roles[i]==='assassin');const ap=s.players.find(p=>p.id===aid).local?host:pages[ids.indexOf(aid)];
   const tgt=Object.keys(roles).find(i=>roles[i]==='merlin');await ap.evaluate(id=>seatClick(id),tgt);await ap.click('text=/^Strike /');await host.waitForFunction(()=>S.phase==='end');}
 }
 console.log('errors:',errs.length?errs:'none');await b.close();process.exit(0);
})().catch(e=>{console.error('FAIL',e.message.slice(0,400));process.exit(1)});
