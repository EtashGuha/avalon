// Host plus four bots: the host clicks through its own turns, bots do the rest, and chat gets a reply.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();await p.route(/fonts\./,r=>r.abort());
 p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>{window.AVALON_FAST=true});
 if(process.env.MOCK_LLM){let calls=0;await p.addInitScript(()=>{try{localStorage.setItem('avalon:llm',JSON.stringify({key:'test-key',model:'claude-haiku-5-5'}))}catch(e){}});
  await p.route(/api\.anthropic\.com/,r=>{calls++;const h=r.request().headers();if(h['x-api-key']!=='test-key'||!h['anthropic-version'])errs.push('bad headers');const body=JSON.parse(r.request().postData());if(!body.system||!body.messages[0].content.includes('JSON'))errs.push('bad body');
   r.fulfill({json:{content:[{type:'text',text:'Sure. {"approve":true,"fail":true,"team":[],"target":"","say":"Mock line from Claude"}'}]}})});process.on('exit',()=>console.log('mock LLM calls:',calls));}
 await p.goto('http://localhost:8765/?broker=ws://localhost:8765/mqtt');await p.fill('#nameIn','Etash');await p.click('#createBtn');await p.waitForSelector('#seatIn');
 for(let i=0;i<4;i++)await p.click('text=Add a bot player');await p.waitForFunction(()=>S.players.length===5);await p.click('text=Deal the roles');
 const dismiss=()=>p.evaluate(()=>{const v=document.querySelector('#veil');let n=0;while(!v.hidden&&n++<10)v.click();});
 await p.waitForTimeout(300);await dismiss();
 const bot=await p.evaluate(()=>S.players.find(x=>x.bot).name);await p.fill('#sayIn','I think '+bot+' is evil');await p.click('#sayBtn');
 await p.waitForFunction(()=>(S.say||[]).length>=2,null,{timeout:5000});console.log('chat:',await p.evaluate(()=>S.say.map(x=>nameOf(x.id)+': '+x.t).join(' | ')));
 // reset mid-game (two taps), then deal again
 if(!process.env.MOCK_LLM){await p.click('#resetBtn');await p.click('#resetBtn');await p.waitForFunction(()=>S.phase==='lobby'&&S.players.length===5&&!S.hist.length);await p.click('text=Deal the roles');await p.waitForFunction(()=>S.phase==='propose');await p.waitForTimeout(300);await dismiss();console.log('reset ok');}
 let shot=false;
 for(let g=0;g<200;g++){await p.waitForTimeout(150);
  if(!shot&&await p.evaluate(()=>!document.querySelector('#cine').hidden)){await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/shot-cine.png'});shot=true;}
  await dismiss();const s=await p.evaluate(()=>({ph:S.phase,step:S.step,lead:leaderId()===me.id,acted:!!actOf(me.id),on:S.team.includes(me.id),k:!!killer(),need:S.phase==='propose'?teamSize():0,ids:S.players.map(x=>x.id),end:S.end}));
  if(s.ph==='end'){console.log('END',s.end.winner,s.end.reason);break;}
  if(s.ph==='propose'&&s.lead&&!s.acted){for(let k=0;k<s.need;k++)await p.evaluate(id=>seatClick(id),s.ids[k]);await p.click('text=Propose this team');}
  else if(s.ph==='vote'&&!s.acted){await p.click('.tok.ok');await p.waitForFunction(()=>!!actOf(me.id)||S.phase!=='vote');}
  else if(s.ph==='quest'&&s.on&&!s.acted){await p.click('#panel .card.s');await p.waitForFunction(st=>!!actOf(me.id)||S.step!==st,s.step);}
  else if(s.ph==='assassin'&&s.k&&!s.acted){await p.evaluate(id=>seatClick(id),s.ids.find(i=>i.startsWith('b_')));await p.click('text=/^Strike /');}
 }
 await p.waitForTimeout(1600);await p.screenshot({path:'/tmp/shot-cine-end.png'});
 console.log('errors:',errs.length?errs:'none');await b.close();process.exit(errs.length?1:0);
})().catch(e=>{console.error('FAIL',e.message.slice(0,400));process.exit(1)});
