'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),raw=html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1],moduleStub={exports:{}};
vm.runInNewContext(raw,{module:moduleStub,Uint8ClampedArray,Float32Array,Math,Number,Error});const E=moduleStub.exports;
let count=0;const check=(name,fn)=>{fn();console.log('PASS '+name);count++;};
for(const c of E.runCases())check(c.id+' '+c.label,()=>assert.equal(c.pass,true));
check('30 fixtures across 6 suites',()=>{assert.equal(E.cases.length,30);assert.equal(new Set(E.cases.map(x=>x.suite)).size,6);});
check('Malformed pixels rejected',()=>assert.throws(()=>E.inspect({width:20,height:20,data:[]})));
check('Brightness range',()=>assert.ok(E.inspect(E.fixture('dark')).brightness<24));
check('White clip detected',()=>assert.ok(E.inspect(E.fixture('bright')).brightClip>90));
check('Flat detail detected',()=>assert.ok(E.inspect(E.fixture('soft')).sharpness<3.5));
check('Blocking boundary signal',()=>assert.ok(E.inspect(E.fixture('block')).blockiness>5));
check('Saturation signal',()=>assert.ok(E.inspect(E.fixture('sat')).saturation>68));
check('Image aspect is not thumbnail quality',()=>assert.ok(!E.flags(E.inspect(E.fixture('normal')),{width:600,height:600},'Image').some(x=>x.id==='ratio')));
check('Thumbnail aspect and dimensions flagged',()=>{const a=E.flags(E.inspect(E.fixture('normal')),{width:600,height:600},'Thumbnail');assert.ok(a.some(x=>x.id==='ratio'));assert.ok(a.some(x=>x.id==='resolution'));});
check('Identical images have no change',()=>{const a=E.fixture('normal'),c=E.compare(a,a);assert.equal(c.mae,0);assert.equal(c.changed,0);assert.equal(c.similarity,100);});
check('Exposure comparison detects difference',()=>assert.ok(E.compare(E.fixture('dark'),E.fixture('bright')).mae>80));
check('Different grid rejected',()=>assert.throws(()=>E.compare(E.fixture('dark'),{width:10,height:10,data:new Uint8ClampedArray(400)})));
check('Temporal repeat and jump',()=>{const a=E.fixture('dark'),b=E.fixture('bright'),t=E.temporal([a,a,b]);assert.equal(t.repeats,1);assert.equal(t.jumps,1);assert.equal(t.pairs,2);});
check('Single video sample handled',()=>assert.equal(E.temporal([E.fixture('normal')]).pairs,0));
check('Prompt explicit cues only',()=>assert.equal(E.promptCues('A beautiful horse by a lake',E.inspect(E.fixture('normal')),{width:768,height:432}).length,0));
check('Prompt dark and wide cues',()=>{const c=E.promptCues('dark wide',E.inspect(E.fixture('dark')),{width:768,height:432});assert.equal(c.length,2);assert.ok(c.every(x=>x.state==='Consistent'));});
check('Prompt mismatch detected',()=>assert.equal(E.promptCues('bright',E.inspect(E.fixture('dark')),{width:768,height:432})[0].state,'Review'));
check('Quality bounded',()=>{for(const c of E.runCases()){const q=E.quality(c.m);assert.ok(q.score>=0&&q.score<=100);}});
console.log(count+' engine checks passed');
if(process.env.FRAMEPROOF_UI==='1') (async()=>{
 const http=require('node:http'),path=require('node:path'),{chromium}=require('playwright');const root=path.resolve('dist');
 const srv=http.createServer((req,res)=>{const f=path.resolve(root,'.'+(req.url.split('?')[0]==='/'?'/index.html':req.url.split('?')[0]));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',f.endsWith('.json')?'application/json':'text/html');fs.createReadStream(f).pipe(res);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true});
 try{fs.mkdirSync('test-results',{recursive:true});
 for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844]]){
 const page=await browser.newPage({viewport:{width,height},acceptDownloads:true});const errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto('http://127.0.0.1:'+srv.address().port);await page.locator('#overviewPass').waitFor({state:'visible'});await page.waitForFunction(()=>document.getElementById('overviewPass').textContent.includes('30 / 30'));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 const shoot=async section=>{assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:'test-results/'+name+'-'+section+'.png',fullPage:true});};
 await shoot('overview');await page.locator('[data-page="image"]').click();await page.waitForFunction(()=>document.getElementById('imageScore').textContent.includes('/100'));await page.locator('#safeToggle').check();assert.equal(await page.locator('#safeOverlay').isVisible(),true);await page.locator('#prompt').fill('bright wide');await page.locator('#promptRun').click();assert.ok((await page.locator('#cueResults').innerText()).includes('Bright lighting'));await page.locator('[data-rubric="0"]').selectOption('Pass');assert.ok((await page.locator('#rubricSummary').innerText()).includes('1 of 5'));
 const dl=page.waitForEvent('download');await page.locator('#imageExport').click();assert.equal((await dl).suggestedFilename(),'frameproof-image-report.json');await shoot('image');
 // Valid locally supplied PNG, then invalid bytes to exercise error state.
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');x.fillStyle='black';x.fillRect(0,0,64,64);return c.toDataURL('image/png').split(',')[1];});await page.locator('#imageFile').setInputFiles({name:'black.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await page.waitForFunction(()=>document.getElementById('imageName').textContent.includes('black.png'));assert.ok((await page.locator('#imageFlags').innerText()).includes('Underexposure'));await page.locator('#imageFile').setInputFiles({name:'invalid.png',mimeType:'image/png',buffer:Buffer.from('not an image')});await page.locator('#imageError').waitFor({state:'visible'});
 await page.locator('[data-page="compare"]').click();await page.locator('#reveal').fill('75');assert.equal(await page.locator('#revealLine').evaluate(e=>e.style.left),'75%');assert.ok((await page.locator('#compareMetrics').innerText()).includes('Changed pixels'));await shoot('compare');
 await page.locator('[data-page="video"]').click();await page.locator('#videoAnalyze').click();assert.equal(await page.locator('.frame-button').count(),12);await page.locator('#frameSeek').fill('5');assert.ok((await page.locator('#frameStamp').innerText()).includes('Sample 6'));await shoot('video');
 await page.locator('[data-page="cases"]').click();await page.locator('#runCases').click();assert.equal(await page.locator('#caseList article').count(),30);await page.locator('#caseSuite').selectOption('Artifacts');assert.equal(await page.locator('#caseList article').count(),5);await shoot('cases');await page.locator('#caseSearch').fill('zzzz');assert.equal(await page.locator('#caseList article').count(),0);await page.locator('#caseSearch').fill('');await page.locator('[data-case]').first().click();assert.ok((await page.locator('#imageFlags').innerText()).includes('block-boundary'));
 await page.locator('[data-page="method"]').click();await shoot('method');assert.deepEqual(errors,[]);await page.close();console.log(name+' responsive workflow checks passed');
 }
 }finally{await browser.close();srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
