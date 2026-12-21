const firebaseConfig={
  apiKey:"AIzaSyAVsNpF0jf7nwMtVPf2orwdVeH-GJELUUk",
  authDomain:"pm-progression-tracker.firebaseapp.com",
  projectId:"pm-progression-tracker",
  storageBucket:"pm-progression-tracker.firebasestorage.app",
  messagingSenderId:"747452747308",
  appId:"1:747452747308:web:a6e6a94de79703ce24cb89",
  measurementId:"G-1QHTRXPLZW"
};
let firebaseReady=false,auth,db,GoogleAuthProvider,signInWithPopup,firebaseSignOut;
let doc,getDoc,setDoc,serverTimestamp;

const LEVELS=[
 {k:"APM",name:"Associate PM",tag:"Learns the craft with support",sl:3,sn:"Apply"},
 {k:"PM",name:"Product Manager",tag:"Owns a product area",sl:4,sn:"Enable"},
 {k:"SPM",name:"Senior PM",tag:"Owns outcomes across a complex area",sl:5,sn:"Ensure, advise"},
 {k:"LPM",name:"Lead / Principal PM",tag:"Shapes direction across teams",sl:6,sn:"Initiate, influence"}
];
const COMPS=[
 {c:"VIS",g:"Strategy",n:"Vision & strategy",t:"Where we're going and why",s:[
  ["Explains the product vision and how their team's work contributes to it.","Links the tickets they work on back to a goal or customer problem."],
  ["Writes a clear strategy for their area, with goals, bets and what is out of scope.","Keeps the roadmap aligned to strategy and explains the trade-offs when it drifts."],
  ["Sets a multi-quarter strategy for a complex area, informed by market, customer and competitor insight.","Changes direction when evidence shows a bet isn't working, and brings the team along."],
  ["Shapes the product vision across several teams or the whole portfolio.","Connects product strategy to company strategy and influences business planning at senior level."]]},
 {c:"DIS",g:"Strategy",n:"Discovery",t:"Finding problems worth solving",s:[
  ["Takes part in customer interviews, usability tests and data reviews, and captures clear notes.","Frames problems as hypotheses instead of jumping to solutions."],
  ["Runs continuous discovery for their area, with regular customer contact.","Uses prototypes and experiments to test value, usability and feasibility before committing to build."],
  ["Designs discovery for ambiguous, high-risk problems and picks the right method for the question.","Stops or pivots ideas early based on evidence, saving meaningful build effort."],
  ["Builds discovery habits and standards across teams.","Spots opportunity areas the organisation hasn't yet explored."]]},
 {c:"DAT",g:"Strategy",n:"Data & insight",t:"Measuring what matters",s:[
  ["Reads product metrics and dashboards without help.","Defines success metrics for small features before they ship."],
  ["Owns the metrics for their area and sets measurable outcomes, such as OKRs (Objectives and Key Results).","Designs A/B tests or measured rollouts and reads the results correctly."],
  ["Builds metric trees that connect team outcomes to business results.","Challenges weak analysis and spots misleading data before it drives a decision."],
  ["Sets how product success is measured across the portfolio.","Uses data to guide investment decisions between teams or product lines."]]},
 {c:"COM",g:"Strategy",n:"Commercial acumen",t:"How the product makes and protects value",s:[
  ["Understands the business model and how their area earns or saves money.","Names the main competitors and what makes the product different."],
  ["Builds simple business cases with cost, benefit and payback for their initiatives.","Considers operating cost, margin and commercial impact when choosing solutions."],
  ["Owns the P&L (profit and loss) impact, or a major commercial lever, for their area.","Works with finance and commercial teams to model and track the value delivered."],
  ["Shapes pricing, packaging or commercial strategy at portfolio level.","Makes investment cases to the executive team and is accountable for the returns."]]},
 {c:"PRI",g:"Delivery",n:"Prioritisation",t:"Choosing what not to do",s:[
  ["Explains why the backlog is ordered the way it is.","Scores smaller items with an agreed framework, such as RICE (Reach, Impact, Confidence, Effort)."],
  ["Owns the backlog and roadmap for their area and makes clear trade-off calls.","Says no to lower-value requests and explains why."],
  ["Balances features, tech debt, risk and regulatory work across a complex roadmap.","Negotiates priorities across teams with competing goals."],
  ["Sets prioritisation principles used across several teams.","Makes portfolio-level calls on where to invest, scale back or stop."]]},
 {c:"REQ",g:"Delivery",n:"Requirements",t:"Making intent buildable",s:[
  ["Writes user stories with clear acceptance criteria the team can build from.","Asks questions to close gaps in requirements before work starts."],
  ["Writes requirements that cover edge cases, non-functional needs and dependencies.","Keeps requirements current as decisions change, so the team always knows what's agreed."],
  ["Breaks large, ambiguous initiatives into clear, incremental releases.","Writes requirements that other teams, vendors or partners can build against without constant clarification."],
  ["Sets requirement standards and templates across the product function.","Reviews and raises the quality of other PMs' requirements."]]},
 {c:"EXE",g:"Delivery",n:"Execution",t:"Getting it shipped",s:[
  ["Runs team ceremonies such as stand-up, refinement and review when asked.","Tracks their own work and flags blockers early."],
  ["Delivers their roadmap predictably and raises risks before they become issues.","Manages dependencies with other teams to keep work moving."],
  ["Delivers complex, cross-team programmes with many dependencies.","Recovers delivery when it goes off track by re-planning scope, time or resource."],
  ["Improves how product and engineering deliver across the organisation.","Coordinates several teams toward one shared outcome."]]},
 {c:"LAU",g:"Delivery",n:"Launch & adoption",t:"Getting it used",s:[
  ["Supports launches with release notes, training material or FAQs.","Checks feature usage after release and reports what they find."],
  ["Plans launches with marketing, operations and support, including rollout and rollback.","Tracks adoption against targets and acts when it falls short."],
  ["Leads go-to-market for significant launches that affect many customers or teams.","Plans the retirement of old features or products, including customer migration."],
  ["Defines launch and adoption practices across the portfolio.","Owns market-facing launches with company-level impact."]]},
 {c:"STK",g:"People",n:"Stakeholders",t:"Bringing people with you",s:[
  ["Keeps stakeholders updated on the work they're involved in.","Knows the key stakeholders for their area and what each cares about."],
  ["Manages stakeholder expectations and handles disagreement constructively.","Gets decisions made and recorded, so work isn't blocked by uncertainty."],
  ["Aligns senior stakeholders with conflicting goals around a shared plan.","Pushes back on senior requests with evidence and keeps the relationship intact."],
  ["Acts as a trusted partner to the executive team on product matters.","Builds lasting relationships across the business that make cross-functional work easier."]]},
 {c:"CMM",g:"People",n:"Communication",t:"Clear writing and storytelling",s:[
  ["Writes updates, tickets and messages that need little follow-up.","Presents their work at team demos with confidence."],
  ["Tailors the message to the audience, from engineers to executives.","Writes one-pagers or product briefs that lead to decisions."],
  ["Tells a compelling story that wins support and investment for their strategy.","Shares bad news early and clearly, with a plan."],
  ["Represents product at company level, such as all-hands and executive forums.","Sets the narrative for product direction across the organisation."]]},
 {c:"TEA",g:"People",n:"Team partnership",t:"Working with engineering and design",s:[
  ["Works well day to day with engineers and designers, and asks for help when needed.","Joins design critiques and technical discussions to learn."],
  ["Builds a trusted three-way partnership with the engineering and design leads.","Brings the team into problem-solving instead of handing over solutions."],
  ["Builds teams where people feel ownership and are safe to challenge.","Resolves conflict within the team and with other teams."],
  ["Shapes team structures and ways of working across product, design and engineering.","Builds a culture of empowered product teams."]]},
 {c:"LDR",g:"People",n:"Leadership & coaching",t:"Growing others",s:[
  ["Gives useful feedback to peers and takes feedback well.","Shares what they learn with other PMs."],
  ["Helps onboard new team members and junior PMs.","Leads by example on product practice within their team."],
  ["Mentors other PMs and helps them grow in visible ways.","Leads work to improve product practice beyond their own team."],
  ["Coaches senior PMs and develops future product leaders.","Hires, or shapes hiring for, product roles and sets the quality bar."]]},
 {c:"TEC",g:"Context",n:"Technical fluency",t:"Understanding how it works",s:[
  ["Understands the basic architecture of their product and its key systems.","Knows enough about APIs and data flows to follow technical conversations."],
  ["Discusses technical trade-offs with engineers and understands their effect on scope and risk.","Includes tech debt, performance and scalability in planning."],
  ["Handles complex system and integration decisions, including third-party platforms.","Helps shape the technical roadmap with engineering leadership."],
  ["Shapes platform and architecture strategy with senior engineering leaders.","Makes build, buy or partner calls at portfolio level."]]},
 {c:"RSK",g:"Context",n:"Risk & compliance",t:"Building responsibly in a regulated world",s:[
  ["Knows the main regulations and policies that apply to their product area.","Flags possible compliance, privacy or customer-harm issues when they spot them."],
  ["Builds regulatory, privacy and security needs into requirements from the start.","Treats compliance, legal and risk teams as partners throughout, not a final sign-off."],
  ["Leads regulation-driven product work, including turning new rules into requirements.","Balances customer experience, commercial goals and regulatory risk in decisions."],
  ["Shapes the company's product approach to regulation and customer protection.","Represents product with regulators, auditors or the board risk committee."]]}
];
const SF={"VIS": [["PROD 3", "PROD 3"], ["ITSP 4", "PROD 4"], ["ITSP 5", "PROD 5"], ["PROD 6", "ITSP 6"]], "DIS": [["URCH 3", "BUSA 3"], ["URCH 4", "URCH 4"], ["URCH 5", "BUSA 5"], ["URCH 6", "BUSA 6"]], "DAT": [["DAAN 3", "BENM 3"], ["BENM 4", "DAAN 4"], ["BENM 5", "DAAN 5"], ["DAAN 6", "INVA 6"]], "COM": [["Knowledge", "Knowledge"], ["INVA 4", "BENM 4"], ["BENM 5", "INVA 5"], ["PROD 6", "INVA 6"]], "PRI": [["Decision-making", "Decision-making"], ["PROD 4", "Decision-making"], ["POMG 5", "RLMT 5"], ["POMG 6", "POMG 6"]], "REQ": [["REQM 3", "REQM 3"], ["REQM 4", "REQM 4"], ["REQM 5", "REQM 5"], ["REQM 6", "REQM 6"]], "EXE": [["Planning", "Planning"], ["DEMG 4", "DEMG 4"], ["DEMG 5", "DEMG 5"], ["Improvement mindset", "DEMG 6"]], "LAU": [["PROD 3", "PROD 3"], ["PROD 4", "BENM 4"], ["PROD 5", "PROD 5"], ["PROD 6", "PROD 6"]], "STK": [["Communication", "Collaboration"], ["RLMT 4", "Decision-making"], ["RLMT 5", "Influence"], ["RLMT 6", "RLMT 6"]], "CMM": [["Communication", "Communication"], ["Communication", "Communication"], ["Communication", "Communication"], ["Influence", "Communication"]], "TEA": [["Collaboration", "Learning and development"], ["Collaboration", "Collaboration"], ["Leadership", "Collaboration"], ["Leadership", "Leadership"]], "LDR": [["Learning and development", "Learning and development"], ["PDSV 4", "Leadership"], ["PDSV 5", "Leadership"], ["PDSV 6", "Leadership"]], "TEC": [["Knowledge", "Knowledge"], ["Knowledge", "Digital mindset"], ["Complexity", "Knowledge"], ["Knowledge", "Decision-making"]], "RSK": [["Security, privacy and ethics", "BURM 3"], ["PEDP 4", "BURM 4"], ["PEDP 5", "BURM 5"], ["BURM 6", "PEDP 6"]]};
const SFIA_SKILLS={PROD:"Product management",ITSP:"Strategic planning",URCH:"User research",BUSA:"Business situation analysis",DAAN:"Data analytics",BENM:"Benefits management",INVA:"Investment appraisal",POMG:"Portfolio management",RLMT:"Stakeholder relationship management",REQM:"Requirements definition and management",DEMG:"Delivery management",PDSV:"Professional development",BURM:"Risk management",PEDP:"Information and data compliance"};
function sfTag(t){const m=t.match(/^([A-Z]{4}) (\d)$/);if(m)return `<span class="sf" title="SFIA skill: ${SFIA_SKILLS[m[1]]}, level ${m[2]}">${m[1]} ${m[2]}</span>`;return `<span class="sf attr" title="SFIA generic attribute: ${t}">${t}</span>`;}
function sfText(t){const m=t.match(/^([A-Z]{4}) (\d)$/);return m?`${m[1]} ${m[2]} (${SFIA_SKILLS[m[1]]})`:`${t} (generic attribute)`;}
const PER_LEVEL=COMPS.length*2, THRESH=0.8, NEED=Math.ceil(PER_LEVEL*THRESH);
const sid=(c,li,si)=>`${c}-${li+1}.${si+1}`;
const KEY="pm-progression-checker-v1";

let S={checked:{},obj:{},ev:{},cur:0,view:"assess",example:false};
try{const raw=localStorage.getItem(KEY); if(raw) S=Object.assign(S,JSON.parse(raw));}catch(e){}
let activeSource="guest",currentUser=null,authEpoch=0,editVersion=0,saveT,guestWriteEpoch=0;
const assessmentSignature=state=>JSON.stringify({checked:state.checked||{},obj:state.obj||{},ev:state.ev||{},example:!!state.example});
let lastAssessmentSignature=assessmentSignature(S);
function save(){
  const signature=assessmentSignature(S);
  if(signature!==lastAssessmentSignature){
    editVersion++;lastAssessmentSignature=signature;
    if(activeSource==="account"){
      setCloudStatus(S.example?"Example answers can't be saved to an account. Reset them before saving your own work.":"You have changes that are not saved to your account.");
    }
    if(currentUser)renderAccountControls();
  }
  if(activeSource!=="guest")return;
  clearTimeout(saveT);
  const snapshot=JSON.stringify(S),writeEpoch=guestWriteEpoch;
  saveT=setTimeout(()=>{
    if(writeEpoch!==guestWriteEpoch)return;
    try{localStorage.setItem(KEY,snapshot);}catch(e){setCloudStatus("Browser storage could not save your guest assessment. Check available storage space.");}
  },150);
}

const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));

function levelCounts(){return LEVELS.map((_,li)=>COMPS.reduce((n,c)=>n+[0,1].filter(si=>S.checked[sid(c.c,li,si)]).length,0));}
function indicative(counts){let lv=-1;for(let li=0;li<4;li++){if(counts[li]>=NEED&&lv===li-1)lv=li;else break;}return lv;}
function cellCount(c,li){return [0,1].filter(si=>S.checked[sid(c.c,li,si)]).length;}
function evCount(){return Object.keys(S.ev).filter(k=>S.checked[k]&&S.ev[k]&&S.ev[k].trim()).length;}
function objList(){return Object.keys(S.obj).filter(k=>S.obj[k]);}

function renderSummary(){
  const counts=levelCounts(), lv=indicative(counts), total=counts.reduce((a,b)=>a+b,0);
  $("meters").innerHTML=LEVELS.map((L,li)=>{
    const pct=Math.round(counts[li]/PER_LEVEL*100), met=li<=lv;
    return `<div class="meter${met?" met":""}"><div class="lab">${L.name}<small>SFIA ${L.sl} · ${L.tag}</small></div>
      <div class="bar" role="img" aria-label="${L.name}: ${counts[li]} of ${PER_LEVEL} statements"><i style="width:${pct}%"></i><span class="thr"></span></div>
      <div class="val"><small>${counts[li]}/${PER_LEVEL}</small>${pct}%</div></div>`;
  }).join("")+`<div class="thrnote">The line on each bar marks the 80% threshold (${NEED} of ${PER_LEVEL}).</div>`;
  if(total===0){
    $("verdictTitle").textContent="Start ticking what you can evidence";
    $("verdictText").textContent="Tick the statements you consistently demonstrate in your work. Your indicative level appears here.";
    $("verdictNext").textContent="";
  }else{
    $("verdictTitle").textContent= lv<0?"Working towards Associate PM":`Indicative level: ${LEVELS[lv].name}`;
    $("verdictText").textContent= lv<0?"You haven't yet reached 80% of the Associate PM statements.":`Roughly SFIA level ${LEVELS[lv].sl} (${LEVELS[lv].sn}). `+LEVELS[lv].tag+". Use this as a starting point for a conversation with your manager.";
    const nx=lv+1;
    if(nx<4){
      const gap=Math.max(0,NEED-counts[nx]);
      $("verdictNext").textContent= gap>0?`Next step: ${gap} more ${LEVELS[nx].name} statement${gap===1?"":"s"} to reach ${LEVELS[nx].name}.`:`You've ticked enough ${LEVELS[nx].name} statements. Close the gaps at earlier levels to unlock it.`;
    }else $("verdictNext").textContent="You're evidencing the top level of this framework.";
  }
  $("stTicked").textContent=total; $("stEv").textContent=evCount(); $("stObj").textContent=objList().length;
  $("planCount").textContent=objList().length;
  $("exampleBanner").hidden=!S.example;
}

function renderNav(){
  let html="",g="";
  COMPS.forEach((c,i)=>{
    if(c.g!==g){g=c.g;html+=`<div class="grp eyebrow">${g}</div>`;}
    const on=S.view==="assess"&&S.cur===i;
    html+=`<button class="row${on?" on":""}" data-i="${i}" type="button" aria-current="${on}"><span class="nm">${c.n}</span>${LEVELS.map((L,li)=>{const n=cellCount(c,li);return `<span class="cell${n?" c"+n:""}" title="${L.k}: ${n} of 2"></span>`;}).join("")}</button>`;
  });
  $("mapRows").innerHTML=html;
  $("planLink").classList.toggle("on",S.view==="plan");
}

function stmtHTML(c,li,si){
  const id=sid(c.c,li,si), ck=!!S.checked[id], ob=!!S.obj[id], ev=(S.ev[id]||"").trim();
  return `<div class="stmt${ck?" done":""}" data-id="${id}">
    <div class="top"><input type="checkbox" id="ck-${id}" ${ck?"checked":""}><label for="ck-${id}">${esc(c.s[li][si])}</label></div>
    <div class="meta"><span class="sid">${id} ${sfTag(SF[c.c][li][si])}</span><span class="tools">
      <button type="button" class="chip ev${ev?" has":""}" data-act="ev" ${ck?"":"hidden"} aria-expanded="false">${ev?"Evidence ✓":"+ Evidence"}</button>
      <button type="button" class="chip obj${ob?" on":""}" data-act="obj" aria-pressed="${ob}">◎ ${ob?"Objective":"Set objective"}</button>
    </span></div>
    <div class="evbox" hidden><textarea aria-label="Evidence for ${id}" id="ev-${id}" placeholder="Where have you shown this? A project, a decision, a link or a piece of feedback.">${esc(S.ev[id]||"")}</textarea><div class="hlp">Saved as you type.</div></div>
  </div>`;
}

function renderAssess(){
  const i=S.cur,c=COMPS[i];
  const n=LEVELS.reduce((a,_,li)=>a+cellCount(c,li),0);
  $("panel").innerHTML=`
    <div class="phead"><div><div class="eyebrow">${c.g} · <span class="mono">${c.c}</span></div><h2>${c.n}</h2><p class="tag">${c.t}</p></div><span class="count" id="compCount">${n} of 8 ticked</span></div>
    <p class="hint">Tick a statement when you can point to real examples. Add evidence to make your 1:1 easier. Setting an objective adds it to your development plan without changing your score.</p>
    <div class="cols">${LEVELS.map((L,li)=>`<div class="col"><div><h3><span class="k">${L.k} · SFIA ${L.sl}</span>${L.name}</h3><p class="lt">${L.tag}</p><p class="sfl">SFIA level ${L.sl}: ${L.sn}</p></div>${[0,1].map(si=>stmtHTML(c,li,si)).join("")}</div>`).join("")}</div>
    <div class="pager">
      <button class="btn" type="button" data-go="-1" ${i===0?"disabled":""}>← ${i>0?COMPS[i-1].n:"Previous"}</button>
      <button class="btn primary" type="button" data-go="1">${i<COMPS.length-1?COMPS[i+1].n+" →":"View development plan →"}</button>
    </div>`;
}

function findStmt(id){const [c,rest]=id.split("-");const [l,s]=rest.split(".").map(Number);const comp=COMPS.find(x=>x.c===c);return {comp,li:l-1,si:s-1,text:comp.s[l-1][s-1]};}

function renderPlan(){
  const ids=objList();
  let body;
  if(!ids.length) body=`<div class="empty">No objectives yet. Select <b>◎ Set objective</b> on any statement you want to work on next.</div>`;
  else{
    body=COMPS.map(c=>{
      const mine=ids.filter(id=>id.startsWith(c.c+"-")).sort();
      if(!mine.length)return "";
      return `<section><h3>${c.n}</h3><ul>${mine.map(id=>{const f=findStmt(id);return `<li><span class="lv">${LEVELS[f.li].k}</span><span>${esc(f.text)} <span class="sid">${id} ${sfTag(SF[f.comp.c][f.li][f.si])}</span></span><button class="chip" type="button" data-unobj="${id}">Remove</button></li>`;}).join("")}</ul></section>`;
    }).join("");
  }
  $("panel").innerHTML=`<div class="plan"><div class="eyebrow">Development plan</div><h2>What you're working on next</h2>
    <p class="intro">Objectives you've set, grouped by competency. Take these to your next 1:1 and agree how you'll show progress.</p>${body}
    <div class="copybox"><div class="eyebrow">Summary for your 1:1</div><textarea aria-label="Summary for your 1:1" id="sumText" readonly>${esc(summaryText())}</textarea>
    <div><button class="btn primary" type="button" id="btnCopy2">Copy summary</button></div></div></div>`;
}

function render(){renderSummary();renderNav();S.view==="plan"?renderPlan():renderAssess();}

function summaryText(){
  const counts=levelCounts(),lv=indicative(counts);
  const d=new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
  let t=`PM PROGRESSION SELF-ASSESSMENT · ${d}\n`;
  t+=`Indicative level: ${lv<0?"Working towards Associate PM":LEVELS[lv].name+" (≈ SFIA 9 level "+LEVELS[lv].sl+", "+LEVELS[lv].sn+")"}\n\n`;
  t+="LEVEL COVERAGE (80% needed)\n"+LEVELS.map((L,li)=>`  ${L.name}: ${counts[li]}/${PER_LEVEL} (${Math.round(counts[li]/PER_LEVEL*100)}%)`).join("\n")+"\n\n";
  t+="BY COMPETENCY (ticked per level: APM / PM / SPM / LPM)\n"+COMPS.map(c=>`  ${c.n.padEnd(22)} ${LEVELS.map((_,li)=>cellCount(c,li)+"/2").join("  ")}`).join("\n")+"\n";
  const evs=Object.keys(S.ev).filter(k=>S.checked[k]&&S.ev[k].trim()).sort();
  if(evs.length){t+="\nEVIDENCE\n"+evs.map(id=>`  [${id}] ${findStmt(id).text}\n     SFIA: ${sfText(SF[findStmt(id).comp.c][findStmt(id).li][findStmt(id).si])}\n     → ${S.ev[id].trim().replace(/\n+/g," ")}`).join("\n")+"\n";}
  const ob=objList().sort();
  if(ob.length){t+="\nOBJECTIVES\n"+ob.map(id=>{const f=findStmt(id);return `  [${id}] ${f.text}\n     SFIA: ${sfText(SF[f.comp.c][f.li][f.si])}`;}).join("\n")+"\n";}
  return t;
}

let toastT;
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove("show"),2200);}
let cloudExists=false,cloudKnown=false,cloudLoading=false,cloudSaving=false,authBusy=false;
const emptyAssessment=()=>({checked:{},obj:{},ev:{},cur:0,view:"assess",example:false});
function setCloudStatus(message){$("cloudStatus").textContent=message;}
function renderAccountControls(){
  const signedIn=!!currentUser;
  $("btnSignIn").hidden=signedIn;
  $("btnSignIn").disabled=!firebaseReady||authBusy;
  $("accountInfo").hidden=!signedIn;
  if(!signedIn){$("cloudNotice").hidden=true;return;}
  $("accountName").textContent=currentUser.displayName||currentUser.email||"Signed in";
  $("btnSignOut").disabled=authBusy;
  $("btnCloudSave").disabled=cloudLoading||cloudSaving||S.example;
  $("btnCloudSave").textContent=cloudSaving?"Saving…":"Save to account";
  const notice=$("cloudNotice");
  if(cloudExists&&activeSource==="guest"){
    notice.textContent="An account assessment already exists. Saving your browser assessment will replace it.";
    notice.hidden=false;
  }else if(!cloudExists&&activeSource==="guest"&&!cloudLoading){
    notice.textContent="No account assessment was found. Your browser assessment has not been uploaded; save it only when you're ready.";
    notice.hidden=false;
  }else notice.hidden=true;
}
function readGuestAssessment(){
  const raw=localStorage.getItem(KEY);
  return raw?Object.assign(emptyAssessment(),JSON.parse(raw)):emptyAssessment();
}
function assessmentHasContent(state){
  return Object.keys(state.checked||{}).length>0||Object.keys(state.obj||{}).length>0||Object.keys(state.ev||{}).some(k=>String(state.ev[k]||"").trim());
}
function persistGuestAssessment(){
  clearTimeout(saveT);guestWriteEpoch++;
  try{localStorage.setItem(KEY,JSON.stringify(S));return true;}
  catch(error){setCloudStatus("Your browser assessment could not be saved locally. Check available storage space.");return false;}
}
function restoreGuestAssessment(){
  activeSource="guest";
  try{S=readGuestAssessment();lastAssessmentSignature=assessmentSignature(S);render();return true;}
  catch(error){S=emptyAssessment();lastAssessmentSignature=assessmentSignature(S);render();setCloudStatus("Your browser assessment could not be read: "+error.message);return false;}
}
function firebaseErrorMessage(error){
  const code=error?.code||"";
  const message=typeof error?.message==="string"&&error.message?error.message:String(error||"No error message provided.");
  const details=`Firebase error ${code||"(no code)"}: ${message}`;
  if(code==="auth/unauthorized-domain")return `This site is not authorized for Google sign-in. Add its hostname to Firebase Authentication's authorized domains. ${details}`;
  if(code==="auth/popup-blocked")return `The sign-in popup was blocked. Allow popups for this site and try again. ${details}`;
  if(code==="auth/popup-closed-by-user")return `The sign-in popup was closed before sign-in finished. ${details}`;
  if(code==="auth/network-request-failed"||code==="unavailable")return `A network problem stopped the request. Check your connection and try again. ${details}`;
  if(code==="permission-denied"||code==="firestore/permission-denied")return `Firestore denied access. Check that the published rules let this signed-in user access only their own progress document. ${details}`;
  return details;
}
const allowedStatementIds=new Set(COMPS.flatMap(comp=>LEVELS.flatMap((_,li)=>[0,1].map(si=>sid(comp.c,li,si)))));
function storedMap(value,kind){
  if(!value||typeof value!=="object"||Array.isArray(value))throw new Error(`The account assessment has invalid ${kind} data.`);
  const result={};
  for(const [id,item] of Object.entries(value)){
    if(!allowedStatementIds.has(id))continue;
    if(kind==="evidence"){if(typeof item!=="string")throw new Error("The account assessment has invalid evidence data.");if(item)result[id]=item;}
    else if(item===true)result[id]=true;
  }
  return result;
}
function assessmentFromCloud(data){
  if(!data||typeof data!=="object"||data.schemaVersion!==1)throw new Error("This account assessment uses an unsupported data version.");
  return {checked:storedMap(data.answers,"answers"),ev:storedMap(data.evidence,"evidence"),obj:storedMap(data.objectives,"objectives"),cur:0,view:"assess",example:false};
}
async function loadAccountAssessment(user,token,guestSaved){
  cloudLoading=true;cloudKnown=false;cloudExists=false;setCloudStatus("Loading your account assessment…");renderAccountControls();
  const startingVersion=editVersion;
  let cloudReadCompleted=false;
  try{
    const snapshot=await getDoc(doc(db,"users",user.uid,"progress","current"));
    cloudReadCompleted=true;
    if(token!==authEpoch||currentUser?.uid!==user.uid)return;
    cloudKnown=true;cloudExists=snapshot.exists();
    if(!cloudExists){
      activeSource="guest";
      setCloudStatus(guestSaved
        ?"No account assessment exists yet. Your current browser assessment has not been uploaded."
        :"No account assessment exists yet, and your browser copy could not be backed up locally. Keep this tab open until you save it to your account.");
      return;
    }
    if(activeSource==="guest"&&assessmentHasContent(S)){
      const changedDuringLoad=editVersion!==startingVersion;
      const message=changedDuringLoad
        ?`Your browser assessment changed while account data was loading. Replace those unsaved changes with the account assessment? ${guestSaved?"Your browser copy will remain saved locally.":"Your browser copy could not be backed up locally."}`
        :`An account assessment was found. Replace the assessment currently shown with the account copy? ${guestSaved?"Your browser copy will remain saved locally.":"Your browser copy could not be backed up locally."}`;
      if(!window.confirm(message)){
        setCloudStatus("The account assessment was not loaded. Your browser assessment remains active; saving it will replace the account copy.");
        return;
      }
    }
    S=assessmentFromCloud(snapshot.data());activeSource="account";
    lastAssessmentSignature=assessmentSignature(S);
    render();setCloudStatus("Account assessment loaded.");
  }catch(error){
    if(token!==authEpoch||currentUser?.uid!==user.uid)return;
    cloudKnown=cloudReadCompleted;cloudExists=cloudReadCompleted;activeSource="guest";
    setCloudStatus("Couldn't load your account assessment: "+firebaseErrorMessage(error));
  }finally{
    if(token===authEpoch&&currentUser?.uid===user.uid){cloudLoading=false;renderAccountControls();}
  }
}
async function saveAccountAssessment(){
  if(!currentUser||cloudSaving||cloudLoading)return;
  if(S.example){setCloudStatus("Example answers can't be saved to an account. Reset them before saving your own work.");return;}
  if(cloudExists&&activeSource==="guest"&&!window.confirm("This will replace the existing account assessment with the browser assessment currently shown. Continue?"))return;
  if(!cloudKnown&&!window.confirm("The existing account assessment could not be checked. Saving may replace its contents. Continue?"))return;
  const user=currentUser,token=authEpoch,versionAtSave=editVersion;
  const payload={
    schemaVersion:1,
    answers:{...S.checked},
    evidence:{...S.ev},
    objectives:{...S.obj},
    updatedAt:serverTimestamp()
  };
  cloudSaving=true;setCloudStatus("Saving your assessment…");renderAccountControls();
  try{
    if(cloudKnown&&!cloudExists){
      const latest=await getDoc(doc(db,"users",user.uid,"progress","current"));
      if(token!==authEpoch||currentUser?.uid!==user.uid)return;
      if(latest.exists()){
        cloudExists=true;
        if(!window.confirm("An account assessment was created since sign-in. Replace it with the browser assessment currently shown?")){
          setCloudStatus("Save cancelled. Your changes remain on screen.");
          return;
        }
      }
    }
    await setDoc(doc(db,"users",user.uid,"progress","current"),payload);
    if(token!==authEpoch||currentUser?.uid!==user.uid)return;
    cloudExists=true;cloudKnown=true;activeSource="account";
    setCloudStatus(editVersion===versionAtSave?"Assessment saved to your account.":"An earlier version was saved; your newer changes are not saved yet.");
  }catch(error){
    if(token===authEpoch&&currentUser?.uid===user.uid)setCloudStatus("Couldn't save your assessment. Your edits are still on screen. "+firebaseErrorMessage(error));
  }finally{
    if(token===authEpoch&&currentUser?.uid===user.uid){cloudSaving=false;renderAccountControls();}
  }
}
async function beginGoogleSignIn(){
  if(!firebaseReady)return;
  authBusy=true;renderAccountControls();
  try{await signInWithPopup(auth,new GoogleAuthProvider());}
  catch(error){setCloudStatus("Google sign-in failed: "+firebaseErrorMessage(error));}
  finally{authBusy=false;renderAccountControls();}
}
async function signOutAccount(){
  if(!currentUser)return;
  authBusy=true;renderAccountControls();
  try{await firebaseSignOut(auth);}
  catch(error){setCloudStatus("Couldn't sign out: "+firebaseErrorMessage(error));}
  finally{authBusy=false;renderAccountControls();}
}
async function copySummary(){
  const txt=summaryText();
  try{await navigator.clipboard.writeText(txt);toast("Summary copied");}
  catch(e){S.view="plan";save();render();const ta=$("sumText");ta.focus();ta.select();toast("Select all and copy the summary below");}
}

/* events */
$("mapRows").addEventListener("click",e=>{const b=e.target.closest(".row");if(!b)return;S.cur=+b.dataset.i;S.view="assess";save();renderNav();renderAssess();$("panel").scrollIntoView({block:"nearest",behavior:"smooth"});});
$("planLink").addEventListener("click",()=>{S.view="plan";save();renderNav();renderPlan();});
$("panel").addEventListener("change",e=>{
  if(e.target.type!=="checkbox")return;
  const st=e.target.closest(".stmt"),id=st.dataset.id;
  S.checked[id]=e.target.checked; if(!e.target.checked)delete S.checked[id];
  st.classList.toggle("done",e.target.checked);
  const evb=st.querySelector('[data-act="ev"]');evb.hidden=!e.target.checked;
  if(!e.target.checked){st.querySelector(".evbox").hidden=true;evb.setAttribute("aria-expanded","false");}
  const c=COMPS[S.cur];$("compCount").textContent=LEVELS.reduce((a,_,li)=>a+cellCount(c,li),0)+" of 8 ticked";
  save();renderSummary();renderNav();
});
$("panel").addEventListener("input",e=>{
  if(e.target.tagName!=="TEXTAREA"||!e.target.id.startsWith("ev-"))return;
  const id=e.target.id.slice(3);S.ev[id]=e.target.value;
  const st=e.target.closest(".stmt"),b=st.querySelector('[data-act="ev"]'),has=!!e.target.value.trim();
  b.classList.toggle("has",has);b.textContent=has?"Evidence ✓":"+ Evidence";
  $("stEv").textContent=evCount();save();
});
$("panel").addEventListener("click",e=>{
  const act=e.target.closest("[data-act]");
  if(act){
    const st=act.closest(".stmt"),id=st.dataset.id;
    if(act.dataset.act==="ev"){const box=st.querySelector(".evbox");box.hidden=!box.hidden;act.setAttribute("aria-expanded",String(!box.hidden));if(!box.hidden)box.querySelector("textarea").focus();}
    else{S.obj[id]=!S.obj[id];if(!S.obj[id])delete S.obj[id];act.classList.toggle("on",!!S.obj[id]);act.setAttribute("aria-pressed",String(!!S.obj[id]));act.textContent="◎ "+(S.obj[id]?"Objective":"Set objective");save();renderSummary();}
    return;
  }
  const go=e.target.closest("[data-go]");
  if(go){const d=+go.dataset.go;if(d>0&&S.cur===COMPS.length-1){S.view="plan";save();renderNav();renderPlan();}else{S.cur=Math.max(0,Math.min(COMPS.length-1,S.cur+d));save();renderNav();renderAssess();}$("panel").scrollIntoView({block:"start",behavior:"smooth"});return;}
  const un=e.target.closest("[data-unobj]");
  if(un){delete S.obj[un.dataset.unobj];save();renderSummary();renderPlan();return;}
  if(e.target.id==="btnCopy2")copySummary();
});
$("btnCopy").addEventListener("click",copySummary);
$("btnSignIn").addEventListener("click",beginGoogleSignIn);
$("btnSignOut").addEventListener("click",signOutAccount);
$("btnCloudSave").addEventListener("click",saveAccountAssessment);

let armed=false,armT;
$("btnReset").addEventListener("click",()=>{
  const b=$("btnReset");
  if(!armed){armed=true;b.textContent="Click again to clear everything";b.classList.add("danger-armed");armT=setTimeout(()=>{armed=false;b.textContent="Reset answers";b.classList.remove("danger-armed");},4000);return;}
  clearTimeout(armT);armed=false;b.textContent="Reset answers";b.classList.remove("danger-armed");
  S={checked:{},obj:{},ev:{},cur:0,view:"assess",example:false};save();render();toast("Answers cleared");
});
$("btnExample").addEventListener("click",()=>{
  const ck={};
  COMPS.forEach((c,ci)=>{
    [0,1].forEach(si=>ck[sid(c.c,0,si)]=true);
    [0,1].forEach(si=>{if(!(ci===3&&si===0)&&!(ci===12&&si===1)&&!(ci===8&&si===1))ck[sid(c.c,1,si)]=true;});
    if([0,1,4,5,13].includes(ci))ck[sid(c.c,2,0)]=true;
    if(ci===5)ck[sid(c.c,2,1)]=true;
  });
  ck["RSK-4.1"]=true;
  S={checked:ck,example:true,cur:0,view:"assess",
    obj:{"COM-2.1":true,"STK-2.2":true,"DAT-3.1":true,"PRI-3.2":true},
    ev:{"VIS-2.1":"Wrote the 2026 H2 strategy for the payments area, reviewed with the Head of Product.",
        "REQ-3.1":"Split the GRT correction initiative into three releases so the ops team got value in sprint 4.",
        "RSK-2.1":"Added affordability checks to the deposit limits requirements before build started.",
        "DIS-3.1":"Ran a two-week concierge test before committing to the new onboarding flow."}};
  save();render();toast("Example answers loaded");
});

$("keyGrid").innerHTML=Object.entries(SFIA_SKILLS).map(([k,v])=>`<div><span class="sf">${k}</span><span>${v}</span></div>`).join("")+["Knowledge","Complexity","Influence","Communication","Collaboration","Decision-making","Planning","Leadership","Learning and development","Improvement mindset","Digital mindset","Security, privacy and ethics"].map(a=>`<div><span class="sf attr">${a}</span><span>Generic attribute</span></div>`).join("");
render();
setCloudStatus("Connecting to Firebase…");
renderAccountControls();
let observedUid=null;
function handleAuthStateChange(user){
  firebaseReady=true;
  const nextUid=user?.uid||null;
  if(nextUid===observedUid){currentUser=user;if(!user)setCloudStatus("");renderAccountControls();return;}
  observedUid=nextUid;
  const previousSource=activeSource;
  authEpoch++;const token=authEpoch;
  clearTimeout(saveT);guestWriteEpoch++;
  cloudLoading=false;cloudSaving=false;cloudKnown=false;cloudExists=false;
  const guestSaved=previousSource!=="guest"||persistGuestAssessment();
  currentUser=user;
  if(!user){
    restoreGuestAssessment();setCloudStatus("");renderAccountControls();return;
  }
  if(previousSource==="account")restoreGuestAssessment();
  activeSource="guest";
  renderAccountControls();
  void loadAccountAssessment(user,token,guestSaved);
}
async function initializeFirebase(){
  try{
    const [appSdk,authSdk,firestoreSdk]=await Promise.all([
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js")
    ]);
    const firebaseApp=appSdk.initializeApp(firebaseConfig);
    auth=authSdk.getAuth(firebaseApp);
    GoogleAuthProvider=authSdk.GoogleAuthProvider;
    signInWithPopup=authSdk.signInWithPopup;
    firebaseSignOut=authSdk.signOut;
    db=firestoreSdk.getFirestore(firebaseApp);
    doc=firestoreSdk.doc;getDoc=firestoreSdk.getDoc;setDoc=firestoreSdk.setDoc;serverTimestamp=firestoreSdk.serverTimestamp;
    setCloudStatus("Checking sign-in session…");
    authSdk.onAuthStateChanged(auth,handleAuthStateChange);
  }catch(error){
    setCloudStatus("Firebase services couldn't be loaded: "+firebaseErrorMessage(error));
    renderAccountControls();
  }
}
void initializeFirebase();
