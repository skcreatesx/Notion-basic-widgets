const vm=require("node:vm"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const scripts=["config.js","studio.js","customize.js"].map(n=>fs.readFileSync(path.join(__dirname,"shared",n),"utf8"));
function run(query,drafts=new Map()){
 const nodes=new Map(),all=[],messages=[],clips=[];
 class Elem {
  constructor(tag="div"){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.attrs={};this.listeners={};this.style={};this.value="";this.textContent="";this.hidden=false;this.validity={valid:true};this.classes=new Set();this.classList={add:k=>this.classes.add(k),toggle:(k,v)=>v?this.classes.add(k):this.classes.delete(k)};all.push(this)}
  append(...e){this.children.push(...e)} replaceChildren(...e){this.children=e} setAttribute(k,v){this.attrs[k]=v} getAttribute(k){return this.attrs[k]} addEventListener(k,f){this.listeners[k]=f} querySelector(s){if(s==="span")return this.span??=new Elem("span");return null}
  closest(){return null} setPointerCapture(){} focus(){} select(){}
 }
 const el=s=>{if(s==="#catalog")return null;if(!nodes.has(s))nodes.set(s,new Elem());return nodes.get(s)};
 const widths=[new Elem("button"),new Elem("button")];widths[0].dataset.width="wide";widths[1].dataset.width="compact";
 const loc=new URL("https://example.github.io/widgets/customize.html?"+query);
 const doc={querySelector:el,querySelectorAll:s=>s==="[data-width]"?widths:s===".swatch"?all.filter(e=>e.dataset.color):[],createElement:tag=>new Elem(tag),execCommand:()=>true};
 const sessionStorage={getItem:key=>drafts.get(key)??null,setItem:(key,value)=>drafts.set(key,value),removeItem:key=>drafts.delete(key)};
 const ctx={document:doc,location:loc,history:{replaceState(a,b,u){loc.href=u}},sessionStorage,URL,URLSearchParams,Intl,Date,Math,Number,Array,String,Object,Set,console,setTimeout:f=>{f();return 1},clearTimeout(){},matchMedia:()=>({matches:false,addEventListener(){}}),navigator:{clipboard:{writeText:async v=>clips.push(v)}},crypto:{randomUUID:()=>String(Math.random())},window:{addEventListener:(name,f)=>messages.push([name,f])}};
 vm.createContext(ctx);for(const src of scripts)vm.runInContext(src,ctx);
 return {el,clips,all,loc,messages,widths};
}
(async()=>{
 for(const type of ["time-progress","clock","countdown","calendar","focus-timer","progress","daily-prompt"]){
 const x=run("widget="+type);const u=()=>new URL(x.el("#live-preview").src);
 assert.equal(x.el("#layout-dots").children.length,4);
 const a=u().href;x.el("#next-design").onclick();assert.notEqual(u().href,a);x.el("#prev-design").onclick();assert.equal(u().href,a);
 const stage=x.el("#preview-stage");stage.listeners.pointerdown({target:{closest:()=>null},button:0,clientX:180,clientY:50,pointerId:1});stage.listeners.pointerup({clientX:45,clientY:55,pointerId:1});assert.notEqual(u().href,a);
 const layout=u().searchParams.get("layout");
 x.el("#options-tab").onclick();assert.equal(x.el("#options-fields").hidden,false);assert.equal(x.el("#appearance-fields").hidden,true);
 x.el("#appearance-tab").onclick();assert.equal(x.el("#options-fields").hidden,true);
 const color=x.all.find(e=>e.dataset.key==="accent");color.value="#B79CFD";color.listeners.input();assert.equal(u().searchParams.get("accent"),"#B79CFD");
 x.widths[1].onclick();assert.equal(x.el("#preview-frame-wrap").classes.has("compact-width"),true);
 await x.el("#copy-link").onclick();const link=new URL(x.clips[0]);assert.ok(link.pathname.endsWith("/"+type+"/"));assert.equal(link.searchParams.has("preview"),false);assert.equal(link.searchParams.get("accent"),"#B79CFD");assert.equal(link.searchParams.get("layout"),layout);assert.ok(link.searchParams.has("id"));
 if(type==="countdown")assert.ok(link.searchParams.has("target"));
 if(type==="daily-prompt"){const custom=x.all.find(e=>e.dataset.key==="custom");custom.value="My custom prompt";custom.listeners.input();assert.equal(u().searchParams.get("custom"),"My custom prompt");await x.el("#copy-link").onclick();assert.equal(new URL(x.clips[1]).searchParams.get("custom"),"My custom prompt")}
 }
 const copy=run("widget=time-progress&layout=ring");
 copy.el("#wording-tab").onclick();
 assert.equal(copy.el("#wording-fields").hidden,false);
 const heading=copy.all.find(e=>e.dataset.key==="periodHeading");
 heading.value="{period} check-in";
 heading.listeners.input();
 assert.equal(new URL(copy.el("#live-preview").src).searchParams.get("theme"),"light");
 await copy.el("#copy-link").onclick();
 const embed=new URL(copy.clips[0]);
 assert.equal(embed.pathname,"/widgets/time-progress/");
 assert.equal(embed.searchParams.get("periodHeading"),"{period} check-in");
 assert.equal(embed.searchParams.has("theme"),false);
 copy.el("#next-design").onclick();
 assert.equal(copy.loc.searchParams.get("layout"),"text");
 const drafts=new Map();
 const progress=run("widget=progress",drafts);
 const title=progress.all.find(e=>e.dataset.key==="title");
 title.value="Reading goal";title.listeners.input();
 progress.el("#next-design").onclick();
 const clock=run("widget=clock",drafts);
 assert.equal(clock.all.find(e=>e.dataset.key==="title").value,"Clock & date");
 const restored=run("widget=progress",drafts);
 assert.equal(restored.all.find(e=>e.dataset.key==="title").value,"Reading goal");
 assert.equal(new URL(restored.el("#live-preview").src).searchParams.get("layout"),"segments");
 const fromLibrary=run("widget=progress&layout=ring",drafts);
 assert.equal(new URL(fromLibrary.el("#live-preview").src).searchParams.get("layout"),"ring");
 restored.el("#reset").onclick();
 assert.equal(run("widget=progress",drafts).all.find(e=>e.dataset.key==="title").value,"Progress tracker");
 console.log("PASS: seven customizers, all four styles, arrows/dots/swipe state, tabs, accent changes, compact preview, valid embed links, custom prompt URLs, wording and per-widget drafts. (Mock DOM.)")
})().catch(e=>{console.error(e);process.exitCode=1});

