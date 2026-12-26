(() => {
 const data=[
 ["time-progress","Time progress","See how much of your time has passed.",'<path d="M12 3v9h9"/><circle cx="12" cy="12" r="9"/>'],
 ["clock","Clock & date","Keep your day and favorite timezone in view.",'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'],
 ["countdown","Countdown","Count down to events, deadlines and goals.",'<path d="M9 3h6M12 3v3M18 6l2 2"/><circle cx="12" cy="14" r="7"/><path d="M12 10v4l3 1"/>'],
 ["calendar","Calendar","Keep your week or month in sight.",'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 15h2M14 15h2"/>'],
 ["focus-timer","Focus timer","Create focused sessions and mindful breaks.",'<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4Z"/>'],
 ["progress","Progress tracker","Track milestones, habits and personal goals.",'<rect x="3" y="8" width="18" height="8" rx="4"/><path d="M6 12h8"/>'],
 ["daily-prompt","Daily prompt","Make space for reflection and fresh ideas.",'<path d="M20 11a8 8 0 0 1-8 8H5l1.4-3.2A8 8 0 1 1 20 11Z"/><path d="M9 10h7M9 14h4"/>']
 ];
 const svg=inner=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+inner+'</svg>';
 function swipe(node,previous,next){let start=null;node.addEventListener("pointerdown",e=>{if(e.target.closest("button")||e.button!==0)return;start={x:e.clientX,y:e.clientY,id:e.pointerId};node.setPointerCapture?.(e.pointerId)});node.addEventListener("pointerup",e=>{if(!start||e.pointerId!==start.id)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.2)(dx<0?next:previous)()});node.addEventListener("pointercancel",()=>start=null);node.addEventListener("keydown",e=>{if(e.target!==node)return;if(e.key==="ArrowLeft"){e.preventDefault();previous()}if(e.key==="ArrowRight"){e.preventDefault();next()}})}
 function makeDots(container,items,onChange){container.replaceChildren();return items.map(([key,label],i)=>{const b=document.createElement("button");b.type="button";b.className="dot";b.title=label;b.setAttribute("aria-label",label+" layout");b.addEventListener("click",()=>onChange(i));container.append(b);return b})}
 function setDots(dots,i){dots.forEach((d,j)=>{d.classList.toggle("active",j===i);d.setAttribute("aria-pressed",String(i===j))})}
 globalThis.SKStudio={widgets:data,swipe,makeDots,setDots,svg};
 const catalog=document.querySelector("#catalog");if(!catalog)return;
 const {layouts}=globalThis.SKWidgetConfig;
 for(const [key,title,desc,icon] of data){
  const card=document.createElement("article");card.className="studio-card";
  card.innerHTML='<div class="studio-card-head"><span class="studio-icon">'+svg(icon)+'</span><div><h3>'+title+'</h3><p>'+desc+'</p></div></div><div class="card-stage" tabindex="0" aria-label="Swipe or use arrow keys to preview designs"><button class="mini-arrow previous" aria-label="Previous style" type="button"></button><iframe title="'+title+' preview" loading="lazy" scrolling="no"></iframe><button class="mini-arrow next" aria-label="Next style" type="button"></button></div><div class="card-footer"><div class="dots"></div><a class="studio-open">Customize <span aria-hidden="true">↗</span></a></div>';
  const stage=card.querySelector(".card-stage"),frame=stage.querySelector("iframe"),link=card.querySelector(".studio-open");stage.dataset.calendar=String(key==="calendar");
  let i=0;const list=layouts[key];const dots=makeDots(card.querySelector(".dots"),list,j=>select(j));
  function select(j){i=(j+list.length)%list.length;const [layout,label]=list[i];const u=new URL(key+"/",location.href);u.search=new URLSearchParams({preview:"1",layout,size:"compact",theme:"light"});frame.src=u.href;link.href="customize.html?"+new URLSearchParams({widget:key,layout});setDots(dots,i);stage.setAttribute("aria-label",title+" — "+label+" design. Swipe to change.") }
  stage.querySelector(".previous").onclick=()=>select(i-1);stage.querySelector(".next").onclick=()=>select(i+1);swipe(stage,()=>select(i-1),()=>select(i+1));select(0);catalog.append(card);
 }
})();
