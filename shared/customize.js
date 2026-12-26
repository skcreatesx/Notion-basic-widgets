(() => {
 "use strict";
 const {defaults,general,layouts,labels,choices,bools,numbers,wording,wordingDefaults}=globalThis.SKWidgetConfig;
 const {widgets,swipe,makeDots,setDots}=globalThis.SKStudio;
 const $=s=>document.querySelector(s),q=new URLSearchParams(location.search),requested=q.get("widget"),type=Object.hasOwn(defaults,requested)?requested:"time-progress",info=widgets.find(w=>w[0]===type),list=layouts[type];
 const initial={...general,...defaults[type],...wordingDefaults(type)},cfg={...initial};
 const wordingFields=wording[type]||{};
 const draftKey="skcreates:studio-draft:v1:"+location.pathname+":"+type;
 restoreDraft();
 const wanted=q.get("layout");if(list.some(([k])=>k===wanted))cfg.layout=wanted;
 $("#builder-title").textContent=info[1];$("#builder-desc").textContent=info[2];document.title=info[1]+" — skcreatesx";
 for(const [key,title] of widgets){const o=document.createElement("option");o.value=key;o.textContent=title;$("#widget-picker").append(o)}
 $("#widget-picker").value=type;$("#widget-picker").onchange=e=>location.href="customize.html?widget="+encodeURIComponent(e.target.value);
 let i=list.findIndex(([k])=>k===cfg.layout),previewTimer=null,copyId="",lastKey="";
 const frame=$("#live-preview"),stage=$("#preview-stage");$("#preview-frame-wrap").dataset.calendar=String(type==="calendar");
 function restoreDraft(){
  try {
   const draft=JSON.parse(sessionStorage.getItem(draftKey)||"{}");
   for(const key of Object.keys(initial)){
    if(typeof draft?.[key]==="string")cfg[key]=draft[key];
   }
   if(!list.some(([key])=>key===cfg.layout))cfg.layout=initial.layout;
  } catch {}
 }
 function saveDraft(){
  const changes=Object.entries(cfg).filter(([key,value])=>value!==initial[key]);
  try {
   if(changes.length)sessionStorage.setItem(draftKey,JSON.stringify(Object.fromEntries(changes)));
   else sessionStorage.removeItem(draftKey);
  } catch {}
 }
 function params(preview){
  const p=new URLSearchParams();for(const k in cfg)if(cfg[k]!==initial[k]||(type==="countdown"&&["target","start"].includes(k)))p.set(k,cfg[k]);if(preview)p.set("preview","1");else{const key=p.toString();if(key!==lastKey||!copyId){copyId=globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);lastKey=key}p.set("id",copyId)}return p
 }
 const systemTheme=matchMedia("(prefers-color-scheme: dark)");
 function link(isPreview){
  const url=new URL(type+"/",location.href);
  const query=params(isPreview);
  if(isPreview&&cfg.theme==="system")query.set("theme",systemTheme.matches?"dark":"light");
  url.search=query;
  return url.href;
 }
 function preview(){
  const src=link(true);
  if(frame.src!==src)frame.src=src;
  stage.classList.toggle("dark-preview",cfg.theme==="dark"||(cfg.theme==="system"&&systemTheme.matches));
  $("#embed-link").hidden=true;
  $("#copy-status").textContent="Paste your link into a Notion /embed block.";
 }
 function schedule(){clearTimeout(previewTimer);previewTimer=setTimeout(preview,100)}
 function updateDraft(){saveDraft();schedule()}
 const shapes=["<path d='M5 7h38M5 13h25'/><rect x='5' y='19' width='38' height='4' rx='2' fill='currentColor' stroke='none'/>","<circle cx='24' cy='12' r='9'/><path d='M24 3a9 9 0 0 1 9 9' stroke-width='3'/>","<rect x='4' y='4' width='16' height='17' rx='3'/><rect x='28' y='4' width='16' height='17' rx='3'/>","<path d='M6 5h36M6 12h24M6 19h32'/><circle cx='42' cy='19' r='2' fill='currentColor'/>"];
 const dots=makeDots($("#layout-dots"),list,j=>select(j));
 const buttons=list.map(([key,label],j)=>{const b=document.createElement("button");b.type="button";b.className="style-option";b.innerHTML='<svg viewBox="0 0 48 25" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">'+shapes[j]+'</svg><span></span>';b.querySelector("span").textContent=label;b.onclick=()=>select(j);$("#style-list").append(b);return b});
 function select(j,save=true){i=(j+list.length)%list.length;cfg.layout=list[i][0];$("#layout-title").textContent=list[i][1];$("#layout-count").textContent=(i+1)+" / "+list.length;setDots(dots,i);buttons.forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));if(save){
   saveDraft();
   try {
    const url=new URL(location.href);
    if(cfg.layout===initial.layout)url.searchParams.delete("layout");
    else url.searchParams.set("layout",cfg.layout);
    if(url.href!==location.href)history.replaceState(null,"",url);
   } catch {}
  }
  preview();
 }
 $("#prev-design").onclick=()=>select(i-1);$("#next-design").onclick=()=>select(i+1);swipe(stage,()=>select(i-1),()=>select(i+1));window.addEventListener("message",event=>{if(event.source===frame.contentWindow&&event.origin===location.origin&&event.data?.kind==="skcreates-swipe"&&[1,-1].includes(event.data.direction))select(i+event.data.direction)});
 document.querySelectorAll("[data-width]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-width]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));$("#preview-frame-wrap").classList.toggle("compact-width",b.dataset.width==="compact")});
 const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
 function field(k){
  const wordingField=wordingFields[k];
  const wide=wordingField?.[2]||["title","custom","event","goal","completion","zone","accent"].includes(k);
  const f=make("div","field"+(wide?" wide":""));const l=make("label","",wordingField?.[0]||labels[k]||k);l.htmlFor="custom-"+k;let input;
  if(bools.has(k)){f.classList.add("check");input=make("input");input.type="checkbox";input.checked=cfg[k]==="yes";f.append(input,l)}
  else if(k==="accent"){const row=make("div","accent-row");for(const c of ["#387DDC","#087BFF","#87B5F2","#9272DB","#B79CFD"]){const b=make("button","swatch");b.type="button";b.style.background=c;b.title=c;b.dataset.color=c;b.setAttribute("aria-label","Accent "+c);b.setAttribute("aria-pressed",String(c.toLowerCase()===cfg.accent.toLowerCase()));b.onclick=()=>{cfg.accent=c;input.value=c;refreshSwatches();updateDraft()};row.append(b)}input=make("input");input.type="color";input.value=cfg.accent;row.append(input);f.append(l,row)}
  else if(choices[k]){input=make("select");for(const [val,label] of choices[k]){const o=make("option","",label);o.value=val;input.append(o)}input.value=cfg[k];f.append(l,input)}
  else if(k==="custom"){input=make("textarea");input.maxLength=5000;input.placeholder="Add one prompt per line";input.value=cfg[k];f.append(l,input)}
  else {input=make("input");input.type=numbers[k]?"number":k==="target"||k==="start"?"date":k==="targetTime"?"time":"text";if(numbers[k]){const [min,max,step]=numbers[k];input.min=min;input.max=max;input.step=step}else input.maxLength=220;if(k==="zone")input.placeholder="local or Asia/Kolkata";input.value=cfg[k];f.append(l,input)}
  input.id="custom-"+k;input.dataset.key=k;
  if(wordingField){
   const [,placeholder,tokens]=wordingField;
   input.placeholder=placeholder;
   if(tokens){
    const hint=make("div","field-hint","Live values you can use: "+tokens);
    hint.id=input.id+"-hint";
    input.setAttribute("aria-describedby",hint.id);
    f.append(hint);
   }
  }
  const update=()=>{let val=input.type==="checkbox"?(input.checked?"yes":"no"):input.value;if(numbers[k]){if(val===""||!input.validity.valid)return}if((input.type==="date"||input.type==="time")&&!val)return;cfg[k]=val;if(k==="accent")refreshSwatches();updateDraft()};
  input.addEventListener("input",update);input.addEventListener("change",()=>{if(numbers[k]&&!input.validity.valid)input.value=cfg[k];update()});
  return f;
 }
 function refreshSwatches(){document.querySelectorAll(".swatch").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.color.toLowerCase()===cfg.accent.toLowerCase())))}
 function fields(){
  $("#appearance-fields").replaceChildren(...["theme","accent","background","size","border","title","showTitle"].map(field));
  $("#options-fields").replaceChildren(...Object.keys(defaults[type]).filter(k=>k!=="layout"&&k!=="title").map(field));
  $("#wording-fields").replaceChildren(...Object.keys(wordingFields).map(field));
 }
 const tabs=["appearance","options","wording"];
 $("#wording-tab").hidden=Object.keys(wordingFields).length===0;
 for(const name of tabs){
  $("#"+name+"-tab").onclick=()=>{
   for(const other of tabs){
    $("#"+other+"-tab").setAttribute("aria-pressed",String(name===other));
    $("#"+other+"-fields").hidden=name!==other;
   }
  };
 }
 $("#config-form").addEventListener("submit",e=>e.preventDefault());
 $("#reset").onclick=()=>{clearTimeout(previewTimer);Object.assign(cfg,initial);fields();select(0)};
 $("#copy-link").onclick=async()=>{clearTimeout(previewTimer);preview();const u=link(false),out=$("#embed-link");out.value=u;out.hidden=false;try{await navigator.clipboard.writeText(u);$("#copy-status").textContent="Link copied! Paste it into Notion."}catch{out.focus();out.select();let copied=false;try{copied=document.execCommand("copy")}catch{}$("#copy-status").textContent=copied?"Link copied! Paste it into Notion.":"Copy the selected link and paste it into Notion."}};
 systemTheme.addEventListener?.("change",schedule);
 fields();select(i,false);
})();

