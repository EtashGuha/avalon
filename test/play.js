const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const N=5;const pages=[];const errs=[];
 const url='http://localhost:8765/?broker=ws://localhost:8765/mqtt';
 const mk=async(name,hash)=>{const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  p.on('pageerror',e=>errs.push(name+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|Failed to load resource/.test(m.text()))errs.push(name+' console: '+m.text())});
  await p.goto(url+(hash?'#'+hash:''));await p.fill('#nameIn',name);pages.push(p);return p;};
 const host=await mk('Etash');await host.click('#createBtn');await host.waitForSelector('#game:not([hidden])');
 const code=await host.textContent('#codeTxt');console.log('room',code);
 for(const n of ['Maya','Dev','Priya','Jonas']){const p=await mk(n,code);await p.click('#joinBtn');}
 await host.waitForFunction(()=>document.querySelectorAll('.seat').length===5);
 await host.screenshot({path:'/tmp/shot-lobby.png'});
 await host.click('text=Deal the roles');
 const S=()=>host.evaluate(()=>JSON.parse(JSON.stringify(S)));
 const roles=await host.evaluate(()=>secret.roles);
 const ids=await Promise.all(pages.map(p=>p.evaluate(()=>me.id)));
 console.log('roles',ids.map(i=>roles[i]).join(','));
 const dismiss=async()=>{for(const p of pages){await p.evaluate(()=>{const v=document.querySelector('#veil');let n=0;while(!v.hidden&&n++<10)v.click();});}};
 const t0=Date.now();let shot=false,lat=[];
 for(let guard=0;guard<60;guard++){
  await pages[0].waitForTimeout(250);await dismiss();
  const s=await S();if(s.phase==='end'){console.log('END',JSON.stringify(s.end.winner),s.end.reason);break;}
  // all pages agree with the host
  await Promise.all(pages.map(p=>p.waitForFunction(st=>S&&S.step===st,s.step,{timeout:5000})));
  if(s.phase==='propose'){const li=ids.indexOf(s.players[s.li].id);const lp=pages[li];const need=await lp.evaluate(()=>teamSize());
    const order=s.players.map(p=>p.id);for(let k=0;k<need;k++){await lp.evaluate(id=>seatClick(id),order[(s.li+k)%5]);}
    if(!shot){shot=true;await pages[1].waitForTimeout(400);await pages[li].screenshot({path:'/tmp/shot-propose.png'});}
    const t=Date.now();await lp.click('text=Propose this team');await pages[(li+1)%5].waitForFunction(()=>S.phase==='vote');lat.push(Date.now()-t);}
  else if(s.phase==='vote'){for(let i=0;i<5;i++){await pages[i].click(i<3||s.rejects>=1?'button.btn.good':'button.btn.bad').catch(e=>errs.push('vote '+e.message.slice(0,80)));}
    await host.waitForFunction(st=>S.step>st,s.step);if(guard<6){await pages[2].waitForTimeout(700);await pages[2].screenshot({path:'/tmp/shot-vote.png'});}}
  else if(s.phase==='quest'){for(const id of s.team){const p=pages[ids.indexOf(id)];const evil=!['merlin','percival','servant'].includes(roles[id]);
     const dis=await p.evaluate(()=>document.querySelector('.card.f').disabled);if(dis===evil)errs.push('fail-card state wrong for '+roles[id]);
     await p.click(evil&&s.q%2===0?'.card.f':'.card.s');}
    await host.waitForFunction(st=>S.step>st,s.step);await pages[3].waitForTimeout(2600);await pages[3].screenshot({path:'/tmp/shot-quest.png'});}
  else if(s.phase==='assassin'){const ai=ids.findIndex(i=>roles[i]==='assassin');const tgt=ids.find(i=>roles[i]==='servant'||roles[i]==='percival');
    await pages[ai].evaluate(id=>seatClick(id),tgt);await pages[ai].click('text=/^Strike /');await host.waitForFunction(()=>S.phase==='end');}
 }
 await pages[4].waitForTimeout(600);await dismiss();await pages[4].waitForTimeout(300);
 await pages[4].screenshot({path:'/tmp/shot-end.png',fullPage:true});
 const fin=await S();console.log('quests',fin.quests.map(q=>q.ok?'W':'L'+q.fails).join(' '),'hist',fin.hist.length,'latency ms',lat.join(','),'total',Date.now()-t0);
 // reload a player mid-end and host reload resume
 await pages[1].reload();await pages[1].click('#joinBtn');await pages[1].waitForFunction(()=>S&&S.phase==='end');
 await host.reload();await host.click('#joinBtn');await host.waitForFunction(()=>S&&hosting&&S.phase==='end');await host.waitForTimeout(500);await dismiss();
 await host.click('text=Back to the lobby');await pages[2].waitForFunction(()=>S.phase==='lobby'&&S.players.length===5);
 console.log('resume ok; errors:',errs.length?errs:'none');await b.close();process.exit(0);
})().catch(e=>{console.error('FAIL',e);process.exit(1)});
