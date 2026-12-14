// The copy that runs inside Claude: one device, no relay, bots answer through a stand-in for claude.use("sample").
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();await p.route(/fonts\.|cdnjs/,r=>r.abort());
 p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.AVALON_FAST=true;window.__calls=0;const sample=Object.assign(async()=>({text:'x',truncated:false}),{json:async(input,opts)=>{window.__calls++;if(typeof input!=='string'||!input.includes('JSON')||opts.cache!==false)throw {code:'invalid_request',message:'bad call'};await new Promise(r=>setTimeout(r,20));return {approve:true,fail:true,team:[],target:'',say:'Mock Claude line'};}});window.claude={use:async n=>n==='sample'?sample:null};});
 await p.goto('file://'+path.join(__dirname,'..','build','claude-copy.html'));await p.fill('#nameIn','Etash');await p.click('#createBtn');await p.waitForSelector('#seatIn');
 for(let i=0;i<4;i++)await p.click('text=Add a bot player');await p.waitForFunction(()=>S.players.length===5&&llmOn());await p.click('text=Deal the roles');
 const dismiss=()=>p.evaluate(()=>{const v=document.querySelector('#veil');let n=0;while(!v.hidden&&n++<10)v.click();});
 for(let g=0;g<250;g++){await p.waitForTimeout(150);await dismiss();const s=await p.evaluate(()=>({ph:S.phase,step:S.step,lead:leaderId()===me.id,acted:!!actOf(me.id),on:S.team.includes(me.id),k:!!killer(),need:S.phase==='propose'?teamSize():0,ids:S.players.map(x=>x.id),end:S.end}));
  if(s.ph==='end'){console.log('END',s.end.winner,s.end.reason);break;}
  if(s.ph==='propose'&&s.lead&&!s.acted){for(let k=0;k<s.need;k++)await p.evaluate(id=>seatClick(id),s.ids[k]);await p.click('text=Propose this team');}
  else if(s.ph==='vote'&&!s.acted){await p.click('.tok.ok');await p.waitForFunction(()=>!!actOf(me.id)||S.phase!=='vote');}
  else if(s.ph==='quest'&&s.on&&!s.acted){await p.click('#panel .card.s');await p.waitForFunction(st=>!!actOf(me.id)||S.step!==st,s.step);}
  else if(s.ph==='assassin'&&s.k&&!s.acted){await p.evaluate(id=>seatClick(id),s.ids.find(i=>i.startsWith('b_')));await p.click('text=/^Strike /');}
 }
 const r=await p.evaluate(()=>({calls:window.__calls,phase:S.phase,say:(S.say||[]).slice(-2).map(x=>x.t)}));console.log('claude copy:',JSON.stringify(r));
 if(r.phase!=='end'||!r.calls)errs.push('did not finish or never asked Claude');
 console.log('errors:',errs.length?errs:'none');await b.close();process.exit(errs.length?1:0);
})().catch(e=>{console.error('FAIL',e.message.slice(0,400));process.exit(1)});
