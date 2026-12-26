const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const config=fs.readFileSync(path.join(__dirname,"shared/config.js"),"utf8"); const source=fs.readFileSync(path.join(__dirname,'shared/widget.js'),'utf8');
const layouts={'time-progress':['linear','ring','text','segments'],clock:['digital','analog','editorial','strip'],countdown:['tiles','minimal','bar','card'],calendar:['month','week','soft','compact'],'focus-timer':['ring','minimal','digital','card'],progress:['linear','segments','ring','milestones'],'daily-prompt':['card','minimal','line','center']};
function stub(){return {innerHTML:'',textContent:'',tagName:'SPAN',dataset:{},style:{setProperty(){}},classList:{toggle(){},add(){}},setAttribute(){},contains(){return false},addEventListener(n,f){this[n]=f},querySelector(){return null},focus(){},select(){}}}
function run(type,query='',local=new Map()){
 const nodes={}; const el=s=>nodes[s]??=stub();let loc=new URL('https://example.com/'+type+'/?id=test&'+query);
 const ctx={document:{body:{dataset:{widget:type}},querySelector:el,activeElement:null},location:loc,history:{replaceState(a,b,u){loc.href=u}},localStorage:{getItem:k=>local.get(k),setItem:(k,v)=>local.set(k,v)},URL,URLSearchParams,Intl,Date,Math,Number,Array,String,Object,Set,console,matchMedia:()=>({matches:false,addEventListener(){}}),setInterval(){},crypto:{randomUUID:()=>'test'},window:{},navigator:{}};
 vm.createContext(ctx);vm.runInContext(config,ctx);vm.runInContext(source,ctx);
 return {html:()=>el('#content').innerHTML,settings:()=>el('#settings').innerHTML,click:a=>el('#app').click({target:{closest:()=>({dataset:{action:a}})}}),change:(key,value)=>el('#settings').change({target:{dataset:{key},value,type:'text'}}),loc};
}
for(const [type,ls] of Object.entries(layouts))for(const layout of ls){const w=run(type,'layout='+layout);assert.ok(w.html().length>15,type+' '+layout);assert.ok(!w.settings().includes('Copy embed link')&&!w.settings().includes('New independent copy')&&!w.settings().includes('cfg-layout')&&!w.settings().includes('cfg-theme'))}
let p=run('progress','targetValue=10&initial=2&step=2');assert.match(p.html(),/2 \/ 10/);p.click('plus');assert.match(p.html(),/4 \/ 10/);p.click('minus');assert.match(p.html(),/2 \/ 10/);p.change("targetValue","20");assert.match(p.html(),/2 \/ 20/);assert.match(p.loc.href,/targetValue=20/);
let f=run('focus-timer','focus=1');f.click('timer-toggle');assert.match(f.html(),/>Pause</);f.click('timer-toggle');assert.match(f.html(),/>Start</);f.click('timer-skip');assert.match(f.html(),/>Break</);
let c=run('calendar');const old=c.html();c.click('next');assert.notEqual(c.html(),old);
let d=run('daily-prompt');const prev=d.html();d.click('prompt-next');assert.notEqual(d.html(),prev);
assert.match(run('countdown','target=2000-01-01').html(),/You made it/);assert.ok(run('countdown').loc.search.includes('target='));
assert.doesNotMatch(run('clock','zone=Asia%2FKolkata').html(),/Invalid timezone/);
assert.match(run('clock','zone=Invalid%2FZone').html(),/Invalid timezone/);
const oldProgress=new Map([["skcreates:v1:progress:test",JSON.stringify({value:25,settings:{targetValue:"100"}})]]);
const restoredProgress=run("progress","initial=20&step=5",oldProgress);
assert.match(restoredProgress.html(),/25 \/ 100/);
assert.equal(restoredProgress.loc.searchParams.get("id"),"test");
assert.match(run("time-progress").html(),/Year • Elapsed/);
const wordingQuery=new URLSearchParams({layout:"ring",periodHeading:"{period} & <check-in>",elapsedDetail:"{elapsedDays} of {totalDays} days used",ringCaption:"A longer caption that belongs below the ring"});
const customPeriod=run("time-progress",wordingQuery);
assert.match(customPeriod.html(),/Year &amp; &lt;check-in&gt;/);
assert.match(customPeriod.html(),/\d+ of \d+ days used/);
assert.match(customPeriod.html(),/<\/svg><div class="center muted">A longer caption/);
assert.equal(customPeriod.loc.searchParams.get("elapsedDetail"),"{elapsedDays} of {totalDays} days used");
assert.match(run("time-progress",new URLSearchParams({direction:"remaining",remainingDetail:"{remainingDays} days to go"})).html(),/\d+ days to go/);
const customCountdown=new URLSearchParams({layout:"minimal",target:"2099-12-31",daysRemainingLabel:"Only {days} days to go",targetLine:"Launch on {date}"});
assert.match(run("countdown",customCountdown).html(),/Only \d+ days to go/);
assert.match(run("countdown",customCountdown).html(),/Launch on /);
const shared=new Map(); const prompt=run("daily-prompt","",shared);prompt.change("custom","My custom prompt");assert.match(run("daily-prompt","",shared).html(),/My custom prompt/);console.log("PASS: 28 layouts, essential-only settings, progress, timer, calendar, prompt persistence, countdown, timezone, wording and legacy embed state. (Mock DOM; not browser visual testing.)");

