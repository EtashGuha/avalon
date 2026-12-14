// Live watch on the public build: a fake camera feeds frames, a stand-in for the Anthropic API reads them, the board updates by itself.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});const errs=[];let calls=0,img=0;
 const c=await b.newContext({viewport:{width:390,height:844},permissions:['camera']});const p=await c.newPage();await p.route(/fonts\.|cdnjs/,r=>r.abort());p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{try{localStorage.setItem('avalon:llm',JSON.stringify({key:'test-key',model:'claude-haiku-5-5'}))}catch(e){}});
 await p.route(/api\.anthropic\.com/,r=>{calls++;const body=JSON.parse(r.request().postData());if(body.messages[0].content[0].type==='image'&&body.messages[0].content[0].source.data.length>500)img++;
  r.fulfill({json:{content:[{type:'text',text:'{"quests":["success","fail","empty","empty","empty"],"voteTrack":2,"confident":true,"note":""}'}]}})});
 await p.goto('http://localhost:8765/?broker=ws://localhost:8765/mqtt');await p.fill('#nameIn','Etash');await p.click('#createBtn');await p.waitForSelector('#seatIn');
 await p.click('text=Track a physical board instead');await p.click('text=Watch the board live');
 await p.evaluate(()=>{ // the fake camera animates constantly, so treat every frame as steady for the test
   window.camDiffOrig=camDiff; });
 await p.waitForFunction(()=>!!cam,null,{timeout:8000});
 await p.evaluate(()=>{cam.prev=camSig(document.querySelector('#camView'));const orig=camSig;window.__force=true;});
 // drive ticks directly with a frozen signature so the steadiness check passes
 await p.evaluate(async()=>{const v=document.querySelector('#camView');const sig=camSig(v);cam.prev=sig;cam.sent=null;const real=window.camSig;});
 const ok=await p.evaluate(async()=>{for(let i=0;i<12&&S.tr.quests[0]!=='s';i++){cam.prev=camSig(document.querySelector('#camView'));cam.sent=null;await camTick();await new Promise(r=>setTimeout(r,300));}return JSON.stringify(S.tr);});
 console.log('watch:',ok,'api calls',calls,'with image',img,'| msg:',await p.evaluate(()=>trMsg));
 if(!ok.includes('"quests":["s","f",null,null,null],"track":1'))errs.push('watch state '+ok);
 await p.evaluate(()=>{const v=document.querySelector('#veil');let n=0;while(!v.hidden&&n++<10)v.click();});
 await p.click('text=Stop watching');if(await p.evaluate(()=>!!cam))errs.push('camera not stopped');
 console.log('errors:',errs.length?errs:'none');await b.close();process.exit(errs.length?1:0);
})().catch(e=>{console.error('FAIL',e.message.slice(0,400));process.exit(1)});
