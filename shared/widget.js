(() => {
"use strict";
const type=document.body.dataset.widget;
const $=s=>document.querySelector(s), app=$("#app");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=(n,min,max,fallback)=>{n=Number(n);return Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback};
const pad=n=>String(n).padStart(2,"0");
const fmt=n=>new Intl.NumberFormat(undefined,{maximumFractionDigits:2}).format(n);
const today=()=>new Date();
const dateISO=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const ymd=(s)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return null;const [y,m,d]=s.split("-").map(Number);const t=new Date(y,m-1,d);return dateISO(t)===s?t:null};
const {defaults,general,layouts,labels,choices:baseChoices,bools,numbers,essential,wordingDefaults}=globalThis.SKWidgetConfig;
if(!defaults[type]){app.textContent="Unknown widget.";return}
const def={...general,...defaults[type],...wordingDefaults(type)};
const q=new URLSearchParams(location.search);
const cfg={...def}; for(const k in def)if(q.has(k))cfg[k]=q.get(k).slice(0, k==="custom"?5000:220);
const yes=v=>v==="yes";
function word(key,fallback,values={}){
 const template=cfg[key]?.trim()||fallback;
 return template.replace(/\{([a-zA-Z]+)\}/g,(token,name)=>Object.hasOwn(values,name)?String(values[name]):token);
}
let preview=q.get("preview")==="1";
let id=(q.get("id")||"").replace(/[^a-zA-Z0-9_-]/g,"").slice(0,80)||globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const storeKey="skcreates:v1:"+type+":"+id;
let saved={};if(!preview){try{saved=JSON.parse(localStorage.getItem(storeKey)||"{}")||{}}catch{};for(const k of essential[type])if(typeof saved.settings?.[k]==="string")cfg[k]=saved.settings[k]}
let state={value:num(saved.value,0,1e12,num(cfg.initial,0,1e12,0)),phase:saved.phase==="break"?"break":"focus",duration:num(saved.duration,1,86400,0),remaining:num(saved.remaining,0,86400,0),endAt:num(saved.endAt,0,Number.MAX_SAFE_INTEGER,0),promptIndex:num(saved.promptIndex,0,10000000,0)};
if(!saved.duration){state.duration=num(cfg.focus,1,180,25)*60; state.remaining=state.duration}
let storageOK=true;
function persist(){if(preview)return; try{localStorage.setItem(storeKey,JSON.stringify({...state,settings:Object.fromEntries(essential[type].map(k=>[k,cfg[k]]))}))}catch{storageOK=false}}
function url(){const u=new URL(location.href);u.search="";u.hash="";u.searchParams.set("id",id);for(const k in def)if(cfg[k]!==def[k]||(type==="countdown"&&["target","start"].includes(k)))u.searchParams.set(k,cfg[k]);return u.href}
function syncURL(){if(preview)return;try{history.replaceState(null,"",url())}catch{}}
syncURL();
let currentCal=today(); let opened=false;
const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.6" fill="var(--bg)"/><circle cx="15" cy="17" r="2.6" fill="var(--bg)"/></svg>';
app.innerHTML='<section class="widget"><header class="widget-head"><span class="widget-title"></span><button class="icon-btn" data-action="settings" aria-label="Widget settings" aria-expanded="false">'+icon+'</button></header><div class="content" id="content"></div><a class="brand" href="../" target="_blank" rel="noopener noreferrer">skcreatesx</a><section class="settings" id="settings" aria-label="Widget settings"></section></section>';
let widget=$(".widget"), content=$("#content"), settings=$("#settings");
const validColor=v=>/^#[0-9a-f]{6}$/i.test(v)?v:"#387DDC";
function applyTheme(){
 const dark=cfg.theme==="dark"||(cfg.theme==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);
 widget.className="widget"+(dark?" dark":"")+(cfg.background==="transparent"?" transparent":"")+(cfg.size==="compact"?" compact":"")+(cfg.border==="none"?" borderless":cfg.border==="square"?" square":"")+(preview?" preview":"");
 const col=validColor(cfg.accent);widget.style.setProperty("--accent",col);const rgb=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)/255).map(c=>c<=0.04045?c/12.92:((c+.055)/1.055)**2.4);const lum=rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;widget.style.setProperty("--accent-text",lum>.179?"#18233c":"#fff"); $(".widget-title").textContent=yes(cfg.showTitle)?cfg.title:"";
 let b=$(".brand"); let href=new URL("../",location.href).href;try{let u=new URL(cfg.brandUrl);if(u.protocol==="https:"||u.protocol==="http:")href=u.href}catch{}
 if(href)b.href=href;
}
const percentage=v=>num(v,0,100,0);
function bar(p){return '<div class="bar" role="progressbar" aria-valuenow="'+Math.round(percentage(p))+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+percentage(p)+'%"></span></div>'}
function ring(p,label,small=""){let x=percentage(p);return '<svg class="ring" viewBox="0 0 120 120" role="img" aria-label="'+esc(label+" "+small)+'"><circle cx="60" cy="60" r="49" fill="none" stroke="var(--track)" stroke-width="8"/><circle cx="60" cy="60" r="49" fill="none" stroke="var(--accent)" stroke-width="8" stroke-linecap="round" stroke-dasharray="'+(x*3.07876)+' 307.876" transform="rotate(-90 60 60)"/><text x="60" y="'+(small?59:68)+'" text-anchor="middle">'+esc(label)+'</text>'+(small?'<text class="small-svg" x="60" y="76" text-anchor="middle">'+esc(small)+'</text>':'')+'</svg>'}
function segments(p){return '<div class="segments" role="progressbar" aria-valuenow="'+Math.round(percentage(p))+'" aria-valuemin="0" aria-valuemax="100">'+Array.from({length:10},(_,i)=>'<i class="'+(p/10>=i+1?"filled":"")+'"></i>').join("")+'</div>'}
function textLine(s,cls="muted"){return '<div class="'+cls+'">'+esc(s)+'</div>'}
function big(s,extra=""){return textLine(s,"large "+extra)}
function btn(action,label,cls="",description=""){
 const aria=description?' aria-label="'+esc(description)+'"':"";
 return '<button class="btn '+cls+'" data-action="'+action+'"'+aria+'>'+esc(label)+'</button>';
}
function tile(n,label){return '<div class="tile"><strong>'+esc(n)+'</strong><small>'+esc(label)+'</small></div>'}
function periodBounds(d,p){
 let y=d.getFullYear(),m=d.getMonth(),day=d.getDate(),a,b;
 if(p==="year"){a=new Date(y,0,1);b=new Date(y+1,0,1)}
 else if(p==="quarter"){let s=Math.floor(m/3)*3;a=new Date(y,s,1);b=new Date(y,s+3,1)}
 else if(p==="month"){a=new Date(y,m,1);b=new Date(y,m+1,1)}
 else if(p==="week"){a=new Date(y,m,day-(d.getDay()+6)%7); b=new Date(a.getFullYear(),a.getMonth(),a.getDate()+7)}
 else {a=new Date(y,m,day);b=new Date(y,m,day+1)}
 return [a,b]
}
function timeProgress(){
 const p=["year","quarter","month","week","day"].includes(cfg.period)?cfg.period:"year", now=today(),[a,b]=periodBounds(now,p),elapsed=(now-a)/(b-a)*100,remaining=cfg.direction==="remaining", percent=remaining?100-elapsed:elapsed, display=Math.floor(percentage(percent))+"%";
 const daysBetween=(start,end)=>(Date.UTC(end.getFullYear(),end.getMonth(),end.getDate())-Date.UTC(start.getFullYear(),start.getMonth(),start.getDate()))/864e5;
 const totalDays=daysBetween(a,b),elapsedDays=daysBetween(a,now),remainingDays=Math.max(0,totalDays-elapsedDays);
 const hours=Math.floor((remaining?b-now:now-a)/36e5);
 const period=p[0].toUpperCase()+p.slice(1),direction=remaining?"Remaining":"Elapsed";
 const values={period,direction,totalDays,elapsedDays,remainingDays,hours};
 const defaultDetail=p==="day"?"{hours} hours "+direction.toLowerCase():remaining?"{remainingDays} days remaining":"{elapsedDays} of {totalDays} days elapsed";
 const detail=word(remaining?"remainingDetail":"elapsedDetail",defaultDetail,values);
 const heading=word("periodHeading","{period} • {direction}",values);
 const caption=yes(cfg.showDetail)?word("ringCaption",p,values):"";
 const captionBelow=caption.length>16;
 const v=yes(cfg.showPercent)?display:"";
 const ringDisplay=cfg.layout==="ring"?ring(percent,v,captionBelow?"":caption)+(captionBelow?textLine(caption,"center muted"):""):"";
 return '<div class="flex">'+textLine(heading)+'</div>'+
 (cfg.layout==="ring"?ringDisplay:((v?big(v):"")+(cfg.layout==="text"?"":cfg.layout==="segments"?segments(percent):bar(percent))))+(yes(cfg.showDetail)?textLine(detail):"");
}
function dateParts(now){
 const zone=cfg.zone==="local"?undefined:cfg.zone;let invalid=false;function f(opts){try{return new Intl.DateTimeFormat(undefined,{...opts,timeZone:zone}).format(now)}catch{invalid=true;return new Intl.DateTimeFormat(undefined,opts).format(now)}}
 let parts;try{parts=new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23",timeZone:zone}).formatToParts(now)}catch{parts=new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(now);invalid=true}
 let get=k=>Number(parts.find(v=>v.type===k)?.value||0);return {h:get("hour"),m:get("minute"),s:get("second"),f,invalid}
}
function clock(){
 const d=dateParts(today()), hr=cfg.format==="24"?pad(d.h):String(d.h%12||12), time=hr+":"+pad(d.m)+(yes(cfg.seconds)?":"+pad(d.s):""), am=cfg.format==="24"?"":d.h>=12?" PM":" AM", date= d.f({month:cfg.dateStyle==="short"?"short":"long",day:"numeric",year:"numeric",...(yes(cfg.weekday)?{weekday:"long"}:{})});
 let out="";
 if(cfg.layout==="analog"){
  const hand=(angle,length,weight,color)=>{let r=(angle-90)*Math.PI/180;return '<line x1="65" y1="65" x2="'+(65+length*Math.cos(r))+'" y2="'+(65+length*Math.sin(r))+'" stroke="'+color+'" stroke-width="'+weight+'" stroke-linecap="round"/>'};
  out='<svg class="clock-face" viewBox="0 0 130 130" role="img" aria-label="'+esc(time+am)+'"><circle cx="65" cy="65" r="61" fill="var(--soft)"/>'+Array.from({length:12},(_,i)=>'<circle cx="'+(65+51*Math.sin(i*Math.PI/6))+'" cy="'+(65-51*Math.cos(i*Math.PI/6))+'" r="2" fill="var(--accent)"/>').join("")+hand((d.h%12)*30+d.m/2,31,4,"var(--ink)")+hand(d.m*6+d.s/10,46,3,"var(--accent)")+(yes(cfg.seconds)?hand(d.s*6,48,1.3,"var(--accent)"):"")+'<circle cx="65" cy="65" r="4" fill="var(--ink)"/></svg>'+textLine(time+am,"center muted")+(yes(cfg.date)?textLine(date,"center muted"):"");
 }else if(cfg.layout==="editorial"){out=big(time+am)+ (yes(cfg.date)?'<div class="clock-strip">'+textLine(d.f({day:"2-digit"}),"date-num")+textLine(date,"muted")+'</div>':"")}
 else if(cfg.layout==="strip"){out='<div class="clock-strip">'+big(time+am)+(yes(cfg.date)?textLine(date):"")+'</div>'}
 else out=big(time+am,"center huge")+(yes(cfg.date)?textLine(date,"center muted"):"");
 return out+(d.invalid?textLine("Invalid timezone; showing local time."):"");
}
function countdown(){
 const now=today(),target=ymd(cfg.target),start=ymd(cfg.start);if(!target)return textLine("Choose a valid target date in settings.","error");
 const parsed=/^(\d{2}):(\d{2})$/.exec(cfg.targetTime);if(parsed)target.setHours(num(parsed[1],0,23,0),num(parsed[2],0,59,0));let seconds=Math.max(0,Math.floor((target-now)/1000));const d=Math.floor(seconds/86400),h=Math.floor(seconds/3600)%24,m=Math.floor(seconds/60)%60,s=seconds%60, done=target<=now;
 let out=textLine(cfg.event,"overline");if(done)return out+big(cfg.completion||"You made it!");
 if(cfg.layout==="tiles")out+='<div class="tiles">'+tile(d,word("daysUnit","Days"))+(yes(cfg.hours)?tile(pad(h),word("hoursUnit","Hours")):"")+(yes(cfg.minutes)?tile(pad(m),word("minutesUnit","Minutes")):"")+(yes(cfg.seconds)?tile(pad(s),word("secondsUnit","Seconds")):"")+'</div>';
 else if(cfg.layout==="bar"){let p=start&&target>start?percentage((now-start)/(target-start)*100):0;out+=big(d+" "+word("daysUnit","days"))+bar(p)+textLine(start&&target>start?word("countdownProgressLine","{percent}% of countdown elapsed",{percent:Math.floor(p)}):"Set a start date before the target.")}
 else if(cfg.layout==="card")out+='<div class="prompt-box">'+big(d+" "+word("daysUnit","days"))+textLine(word("untilLine","Until {event}",{event:cfg.event}))+'</div>';
 else out+=big(d)+textLine(word("daysRemainingLabel","Days remaining",{days:d}));
 if(cfg.layout!=="tiles"){const details=[yes(cfg.hours)?h+"h":"",yes(cfg.minutes)?m+"m":"",yes(cfg.seconds)?s+"s":""].filter(Boolean); if(details.length)out+=textLine(details.join(" · "))}
 const date=target.toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"});
 return out+textLine(word("targetLine","Target: {date}",{date}));
}
function calendar(){
 const d=currentCal,now=today(),week=cfg.layout==="week",startMon=cfg.weekStart!=="sun",names=startMon?["M","T","W","T","F","S","S"]:["S","M","T","W","T","F","S"],y=d.getFullYear(),m=d.getMonth();
 let first=new Date(y,m,week?d.getDate():1),offset=(first.getDay()+(startMon?6:0))%7;first.setDate(first.getDate()-offset);
 let days=week?7:Math.ceil((offset+new Date(y,m+1,0).getDate())/7)*7;
 let title=week?first.toLocaleDateString(undefined,{month:"short",day:"numeric"})+" – "+new Date(first.getFullYear(),first.getMonth(),first.getDate()+6).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"}):d.toLocaleDateString(undefined,{month:"long",year:"numeric"});
 let out='<div class="calendar-head">'+btn("prev","‹","slim",week?"Previous week":"Previous month")+'<span>'+esc(title)+'</span>'+btn("next","›","slim",week?"Next week":"Next month")+'</div><div class="calendar-grid '+(week?"week":cfg.layout==="compact"?"compact-grid":"")+'">'+names.map(n=>textLine(n,"day header")).join("");
 for(let i=0;i<days;i++){let x=new Date(first.getFullYear(),first.getMonth(),first.getDate()+i),outside=!week&&x.getMonth()!==m,highlight=yes(cfg.highlight)&&dateISO(x)===dateISO(now);out+=textLine(outside&&!yes(cfg.outside)?"":String(x.getDate()),"day"+(outside?" out":"")+(highlight?" today":"")+(cfg.layout==="soft"?" soft":""))}
 return out+'</div>'+(cfg.layout==="compact"?"":'<div class="centerflex">'+btn("today",word("todayLabel","Today"),"slim")+'</div>');
}
let soundCtx;
function beep(){if(!yes(cfg.sound)||!soundCtx)return;try{const o=soundCtx.createOscillator(),g=soundCtx.createGain();o.frequency.value=660;g.gain.setValueAtTime(.05,soundCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,soundCtx.currentTime+.25);o.connect(g).connect(soundCtx.destination);o.start();o.stop(soundCtx.currentTime+.25)}catch{}}
function durationFor(phase){return num(phase==="break"?cfg.rest:cfg.focus,1,180,25)*60}
function timerReset(phase="focus"){state.phase=phase;state.duration=durationFor(phase);state.remaining=state.duration;state.endAt=0;persist()}
function updateTimer(){
 if(!state.endAt)return;
 state.remaining=Math.max(0,Math.ceil((state.endAt-Date.now())/1000));
 if(state.remaining===0){state.endAt=0;beep();if(cfg.mode==="pomodoro"&&yes(cfg.auto)){timerReset(state.phase==="focus"?"break":"focus");state.endAt=Date.now()+state.duration*1000}persist()}
}
function focusTimer(){
 updateTimer();let t=state.remaining,min=Math.floor(t/60),sec=t%60,display=pad(min)+":"+pad(sec),p=state.duration?100*t/state.duration:0,focus=word("focusLabel","Focus"),rest=word("breakLabel","Break"),phase=state.phase==="break"?rest:focus;let out=textLine(cfg.mode==="pomodoro"?phase:word("timerLabel","Timer"),"timer-state center");
 if(cfg.layout==="ring")out+=ring(p,display);
 else if(cfg.layout==="digital")out+='<div class="tiles">'+tile(pad(min),"Minutes")+tile(pad(sec),"Seconds")+'</div>';
 else if(cfg.layout==="card")out+='<div class="prompt-box center">'+big(display,"huge")+bar(p)+'</div>';
 else out+=big(display,"center huge");
 out+='<div class="centerflex">'+btn("timer-toggle",state.endAt?"Pause":state.remaining===0?"Restart":"Start","primary")+btn("timer-reset","Reset")+(cfg.mode==="pomodoro"?btn("timer-skip",state.phase==="focus"?rest:focus):"")+'</div>';
 return out;
}
function progress(){
 const target=num(cfg.targetValue,.01,1e12,100),v=num(state.value,0,1e12,0),p=percentage(v/target*100),detail=fmt(v)+" / "+fmt(target)+(cfg.unit?" "+cfg.unit:"");
 let out=textLine(cfg.goal,"overline");
 if(cfg.layout==="ring")out+=ring(p,Math.round(p)+"%")+textLine(detail,"center muted");
 else if(cfg.layout==="milestones"){out+=big(detail)+ '<div class="list-steps">'+[25,50,75,100].map(n=>'<div class="step"><i class="step-dot '+(p>=n?"on":"")+'"></i>'+n+'%</div>').join("")+'</div>'}
 else out+=big(Math.round(p)+"%")+(cfg.layout==="segments"?segments(p):bar(p))+textLine(detail);
 return out+'<div class="progress-adjust">'+btn("minus","−","slim")+textLine(word("adjustLabel","Update progress"))+btn("plus","+","slim")+'</div>';
}
const prompts={
 reflection:["What went well today?","What deserves more of your attention?","What is one thing you learned?","What could you do differently tomorrow?","What did you find difficult, and why?","What is worth celebrating today?","What can you let go of?"],
 gratitude:["What made you smile today?","Who made your day better?","What small comfort are you grateful for?","What opportunity are you glad to have?","What did you enjoy today?","What progress are you thankful for?","What simple moment mattered today?"],
 focus:["What is the one task that matters most?","What can wait until tomorrow?","What is your next concrete step?","What distraction can you remove?","What can you finish in fifteen minutes?","Where should you direct your energy?","What would make today meaningful?"],
 learning:["What new idea can you explain today?","What question do you want to answer?","What skill needs ten minutes of practice?","What mistake taught you something?","What can you build with what you know?","What concept should you revisit?","What will you practice next?"]
};
function dailyPrompt(){
 let list=cfg.custom.trim()?cfg.custom.split(/\r?\n/).map(s=>s.trim()).filter(Boolean):prompts[cfg.category]||prompts.reflection;if(!list.length)list=prompts.reflection;
 let n=today(),day=Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5),idx=((cfg.rotation==="daily"?day:0)+state.promptIndex)%list.length;let label=cfg.custom.trim()?"Daily prompt":cfg.category[0].toUpperCase()+cfg.category.slice(1);
 let cls=cfg.layout==="card"?"prompt-box":cfg.layout==="line"?"prompt-line":cfg.layout==="center"?"center":"";
 return '<div class="'+cls+'">'+textLine(word("categoryLabel",label),"overline")+textLine(list[idx],"prompt")+'</div><div class="flex">'+textLine((idx+1)+" / "+list.length)+btn("prompt-next",word("nextPromptLabel","Next ↗"),"slim")+'</div>';
}
const renders={"time-progress":timeProgress,clock,countdown,calendar,"focus-timer":focusTimer,progress,"daily-prompt":dailyPrompt};
function render(){const active=document.activeElement;const action=active&&content.contains(active)?active.dataset.action:null;const markup=renders[type]();if(content.innerHTML!==markup){content.innerHTML=markup;if(action)content.querySelector('[data-action="'+action+'"]')?.focus({preventScroll:true})}}
const choices={...baseChoices,layout:layouts[type]};
const field=(k)=>{
 let v=cfg[k],name=labels[k]||k,id="cfg-"+k,wide=k==="custom"||k==="brandUrl"||k==="title"?" wide":"";
 if(bools.has(k))return '<div class="field check"><input id="'+id+'" data-key="'+k+'" type="checkbox" '+(yes(v)?"checked":"")+'><label for="'+id+'">'+esc(name)+'</label></div>';
 let input;
 if(choices[k])input='<select id="'+id+'" data-key="'+k+'">'+choices[k].map(([val,l])=>'<option value="'+esc(val)+'" '+(v===val?"selected":"")+'>'+esc(l)+'</option>').join("")+'</select>';
 else if(k==="custom")input='<textarea id="'+id+'" data-key="'+k+'" placeholder="One prompt per line" maxlength="5000">'+esc(v)+'</textarea>';
 else if(numbers[k]){let [min,max,step]=numbers[k];input='<input id="'+id+'" data-key="'+k+'" type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+esc(k==="initial"?state.value:v)+'">'}
 else {let t=k==="accent"?"color":k==="target"||k==="start"?"date":k==="targetTime"?"time":k==="brandUrl"?"url":"text";input='<input id="'+id+'" data-key="'+k+'" type="'+t+'" value="'+esc(v)+'" maxlength="220" '+(k==="zone"?'placeholder="Asia/Kolkata"':"")+'>'}
 return '<div class="field'+wide+'"><label for="'+id+'">'+esc(name)+'</label>'+input+'</div>';
};
function buildSettings(){
 settings.innerHTML='<h2 class="settings-title">Settings</h2><div class="settings-grid">'+essential[type].map(field).join("")+'</div><div class="actions">'+btn("settings","Done","primary")+'</div><div class="status" role="status" aria-live="polite"></div>';
}
function status(msg){const s=$(".status");if(s)s.textContent=msg}
function changeConfig(k,value){
 if(!essential[type].includes(k))return;
 if(numbers[k]){const [min,max]=numbers[k];value=String(num(value,min,max,Number(def[k])))}
 cfg[k]=value;if(type==="daily-prompt"&&["category","custom","rotation"].includes(k))state.promptIndex=0;
 if(type==="progress"&&k==="initial"){state.value=num(value,0,1e12,0);persist()}
 if(type==="focus-timer"&&["focus","rest","mode"].includes(k))timerReset();
 persist();syncURL();applyTheme();render();
}
buildSettings();applyTheme();render();
settings.addEventListener("change",e=>{
 const f=e.target,k=f.dataset.key;if(!k)return;
 changeConfig(k,f.type==="checkbox"?(f.checked?"yes":"no"):f.value);
 if(f.type==="number")f.value=k==="initial"?state.value:cfg[k];
});
app.addEventListener("click",e=>{
 const b=e.target.closest("[data-action]"); if(!b)return;const a=b.dataset.action;
 if(a==="settings"){opened=!opened;settings.classList.toggle("open",opened);$(".widget-head button").setAttribute("aria-expanded",String(opened));if(opened){const value=$("#cfg-initial");if(value)value.value=state.value;status(storageOK?"":"Local storage unavailable; state may reset when reloaded.")}return}
 if(a==="prev"||a==="next"){const n=a==="next"?1:-1;currentCal=cfg.layout==="week"?new Date(currentCal.getFullYear(),currentCal.getMonth(),currentCal.getDate()+7*n):new Date(currentCal.getFullYear(),currentCal.getMonth()+n,1)}
 if(a==="today")currentCal=today();
 if(a==="plus"||a==="minus"){state.value=num(state.value+(a==="plus"?1:-1)*num(cfg.step,.01,1e12,1),0,1e12,0);state.value=Math.round(state.value*100)/100;cfg.initial=String(state.value);persist();syncURL();const input=$("#cfg-initial");if(input)input.value=state.value}
 if(a==="prompt-next"){state.promptIndex++;persist()}
 if(a==="timer-toggle"){
  if(yes(cfg.sound)){try{soundCtx=soundCtx||new (window.AudioContext||window.webkitAudioContext)();soundCtx.resume()}catch{}}
  if(state.endAt){updateTimer();state.endAt=0}else{if(!state.remaining)timerReset(state.phase);state.endAt=Date.now()+state.remaining*1000}persist()
 }
 if(a==="timer-reset")timerReset();
 if(a==="timer-skip")timerReset(state.phase==="focus"?"break":"focus");
 render();
});
if(preview&&window.parent!==window){let drag=null;app.addEventListener("pointerdown",e=>{if(e.target.closest("button,a,input,select,textarea")||e.button!==0)return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};app.setPointerCapture?.(e.pointerId)});app.addEventListener("pointerup",e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.2)window.parent.postMessage({kind:"skcreates-swipe",direction:dx<0?1:-1},location.origin)});app.addEventListener("pointercancel",()=>drag=null)}
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change",applyTheme);
if(type==="clock"||type==="countdown"||type==="focus-timer"||type==="time-progress"||type==="daily-prompt"||type==="calendar")setInterval(render,type==="time-progress"||type==="daily-prompt"||type==="calendar"?15000:250);
})();



