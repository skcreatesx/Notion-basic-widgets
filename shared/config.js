(()=>{const pad=n=>String(n).padStart(2,"0");const today=()=>new Date();const dateISO=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const defaults={
 "time-progress":{title:"Time progress",layout:"linear",period:"year",direction:"elapsed",showPercent:"yes",showDetail:"yes"},
 clock:{title:"Clock & date",layout:"digital",zone:"local",format:"12",seconds:"no",date:"yes",weekday:"yes",dateStyle:"long"},
 countdown:{title:"Countdown",layout:"tiles",event:"My next milestone",target:dateISO(new Date(Date.now()+30*864e5)),targetTime:"00:00",start:dateISO(today()),hours:"yes",minutes:"yes",seconds:"no",completion:"You made it!"},
 calendar:{title:"Calendar",layout:"month",weekStart:"mon",highlight:"yes",outside:"no"},
 "focus-timer":{title:"Focus timer",layout:"ring",focus:"25",rest:"5",mode:"pomodoro",auto:"no",sound:"no"},
 progress:{title:"Progress tracker",layout:"linear",goal:"My goal",targetValue:"100",initial:"0",unit:"",step:"1"},
 "daily-prompt":{title:"Daily prompt",layout:"card",category:"reflection",rotation:"daily",custom:""}
};
const general={theme:"system",accent:"#387DDC",background:"solid",size:"standard",border:"rounded",showTitle:"yes",brandUrl:""};
const layouts={"time-progress":[["linear","Linear"],["ring","Ring"],["text","Minimal text"],["segments","Segmented"]],clock:[["digital","Digital"],["analog","Analog"],["editorial","Editorial date"],["strip","Compact strip"]],countdown:[["tiles","Digital tiles"],["minimal","Days only"],["bar","Progress bar"],["card","Soft card"]],calendar:[["month","Monthly"],["week","Weekly strip"],["soft","Highlighted cells"],["compact","Compact"]],"focus-timer":[["ring","Ring"],["minimal","Minimal"],["digital","Digital tiles"],["card","Soft card"]],progress:[["linear","Linear"],["segments","Segmented"],["ring","Circular"],["milestones","Milestones"]],"daily-prompt":[["card","Soft card"],["minimal","Minimal"],["line","Accent line"],["center","Centered"]]};
const labels={
 title:"Widget title",theme:"Theme",accent:"Accent color",background:"Background",size:"Size",border:"Border",showTitle:"Show title",brandUrl:"Creator link (optional)",layout:"Layout",period:"Time period",direction:"Progress display",showPercent:"Show percentage",showDetail:"Show details",zone:"Timezone (IANA name or local)",format:"Clock format",seconds:"Show seconds",date:"Show date",weekday:"Show weekday",dateStyle:"Date format",event:"Event name",target:"Target date",targetTime:"Target time (local)",start:"Start date (for progress)",hours:"Show hours",minutes:"Show minutes",completion:"Completion message",weekStart:"Week starts on",highlight:"Highlight today",outside:"Show outside-month dates",focus:"Focus minutes",rest:"Break minutes",mode:"Timer mode",auto:"Auto-start next session",sound:"Play completion sound",goal:"Goal name",targetValue:"Target value",initial:"Current value",unit:"Unit (e.g. books)",step:"Increment amount",category:"Prompt category",rotation:"Rotation",custom:"Custom prompts (one per line)"
};
const select=(...pairs)=>pairs.map(v=>Array.isArray(v)?v:[v,v[0].toUpperCase()+v.slice(1)]);
const choices={theme:select("system","light","dark"),background:select("solid","transparent"),size:select("standard","compact"),border:select("rounded","square","none"),period:select("year","quarter","month","week","day"),direction:select("elapsed","remaining"),format:select(["12","12-hour"],["24","24-hour"]),dateStyle:select("long","short"),weekStart:select(["mon","Monday"],["sun","Sunday"]),mode:select(["pomodoro","Pomodoro"],["countdown","Countdown"]),category:select("reflection","gratitude","focus","learning"),rotation:select("daily","manual")};
const bools=new Set(["showTitle","showPercent","showDetail","seconds","date","weekday","hours","minutes","highlight","outside","auto","sound"]);
const numbers={focus:[1,180,1],rest:[1,180,1],targetValue:[.01,1e12,.01],initial:[0,1e12,.01],step:[.01,1e12,.01]};
const wording={
 "time-progress":{
  periodHeading:["Period heading","{period} • {direction}","{period}, {direction}"],
  ringCaption:["Ring caption","{period}","{period}, {direction}"],
  elapsedDetail:["Elapsed details","{elapsedDays} of {totalDays} days elapsed","{elapsedDays}, {remainingDays}, {totalDays}, {hours}, {period}, {direction}"],
  remainingDetail:["Remaining details","{remainingDays} days remaining","{elapsedDays}, {remainingDays}, {totalDays}, {hours}, {period}, {direction}"]
 },
 countdown:{
  daysRemainingLabel:["Days-only caption","Days remaining","{days}"],
  daysUnit:["Days label","Days"],hoursUnit:["Hours label","Hours"],minutesUnit:["Minutes label","Minutes"],secondsUnit:["Seconds label","Seconds"],
  targetLine:["Target date line","Target: {date}","{date}"],
  untilLine:["Soft card subtitle","Until {event}","{event}"],
  countdownProgressLine:["Progress bar caption","{percent}% of countdown elapsed","{percent}"]
 },
 calendar:{todayLabel:["Today button","Today"]},
 "focus-timer":{focusLabel:["Focus label","Focus"],breakLabel:["Break label","Break"],timerLabel:["Countdown mode label","Timer"]},
 progress:{adjustLabel:["Progress controls caption","Update progress"]},
 "daily-prompt":{categoryLabel:["Category heading","Selected category"],nextPromptLabel:["Next prompt button","Next ↗"]}
};
const wordingDefaults=type=>Object.fromEntries(Object.keys(wording[type]||{}).map(key=>[key,""]));
const essential={"time-progress":["period","direction"],clock:["zone","format"],countdown:["event","target","targetTime","start"],calendar:["weekStart","highlight","outside"],"focus-timer":["focus","rest","mode","auto","sound"],progress:["goal","targetValue","initial","unit","step"],"daily-prompt":["category","rotation","custom"]};
globalThis.SKWidgetConfig={defaults,general,layouts,labels,choices,bools,numbers,essential,wording,wordingDefaults};})();
