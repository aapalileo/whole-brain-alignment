const $ = s => document.querySelector(s);
const order = ["A","B","C","D"];
const QNAME = {A:"Analyst",B:"Builder",C:"Connector",D:"Dreamer"};
const YOU_COLOR = "#FB5000";   // personal
const ORG_COLOR = "#3B9EFF";   // organization
function escapeHtml(s){return String(s).replace(/[&<>"']/g,function(c){return({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c];});}

const state = { participant:{}, personal:{likert:{},forced:{}}, enterprise:{likert:{},forced:{}}, pItems:[], eItems:[] };
for(let i=0;i<5;i++){ for(const q of order){ state.pItems.push({q,text:PERSONAL.LIKERT[q][i]}); state.eItems.push({q,text:ENTERPRISE.LIKERT[q][i]}); } }

function show(id){ document.querySelectorAll('.screen').forEach(s=>s.classList.add('hidden')); $('#screen-'+id).classList.remove('hidden'); window.scrollTo({top:0,behavior:'smooth'}); }
function toast(m){ const t=$('#toast'); t.textContent=m; t.classList.remove('hidden'); clearTimeout(t._t); t._t=setTimeout(()=>t.classList.add('hidden'),2600); }

// participant fields
(function(){ const c=$('#participant-fields');
  PARTICIPANT_FIELDS.forEach((f,i)=>{ const id='pf'+i; const d=document.createElement('div'); d.className='field';
    d.innerHTML=`<label for="${id}">${f}</label><input id="${id}" type="text" data-field="${f}" autocomplete="off">`; c.appendChild(d); });
})();

const SCALE=[["Strongly Disagree",1],["Disagree",2],["Agree",3],["Strongly Agree",4]];
function makeProgress(which){ const d=document.createElement('div'); d.className='progress-bar no-print';
  d.innerHTML=`<div class="progress-track"><div class="progress-fill" id="pf-${which}"></div></div><div class="progress-label" id="pl-${which}"></div>`; return d; }
function updateProgress(which,done,total){ $('#pf-'+which).style.width=(done/total*100)+'%'; $('#pl-'+which).textContent=`${done} / ${total} answered`; }

function buildLikert(listId,items,store,which){
  const list=$('#'+listId); list.parentNode.insertBefore(makeProgress(which),list);
  items.forEach((it,idx)=>{ const card=document.createElement('div'); card.className='qcard'; card.id=which+'q'+idx;
    let opts=''; SCALE.forEach(([lab,val])=>{ opts+=`<label class="opt"><input type="radio" name="${which}${idx}" value="${val}"><span>${lab}</span></label>`; });
    card.innerHTML=`<div class="qtext"><span class="qnum">${String(idx+1).padStart(2,'0')}</span>${it.text}</div><div class="opts">${opts}</div>`;
    list.appendChild(card);
    card.addEventListener('change',e=>{ store.likert[idx]={q:it.q,val:+e.target.value}; card.classList.add('answered'); updateProgress(which,Object.keys(store.likert).length,items.length); });
  });
}
function buildForced(listId,pairs,store,which){
  const list=$('#'+listId); list.parentNode.insertBefore(makeProgress(which),list);
  pairs.forEach((p,idx)=>{ const [o1,q1,o2,q2]=p; const card=document.createElement('div'); card.className='qcard'; card.id=which+'q'+idx;
    card.innerHTML=`<div class="qtext"><span class="qnum">${String(idx+1).padStart(2,'0')}</span>Which is more like ${which.indexOf('p1')===0?'you':'your organization'}?</div>
      <div class="fpair"><label class="fopt"><input type="radio" name="${which}${idx}" value="1"><span>${o1}</span></label><div class="vs">vs</div><label class="fopt"><input type="radio" name="${which}${idx}" value="2"><span>${o2}</span></label></div>`;
    list.appendChild(card);
    card.addEventListener('change',e=>{ store.forced[idx]=(+e.target.value===1)?q1:q2; card.classList.add('answered'); updateProgress(which,Object.keys(store.forced).length,pairs.length); });
  });
}
buildLikert('p1-likert-list',state.pItems,state.personal,'p1likert');
buildForced('p1-forced-list',PERSONAL.FORCED,state.personal,'p1forced');
buildLikert('p2-likert-list',state.eItems,state.enterprise,'p2likert');
buildForced('p2-forced-list',ENTERPRISE.FORCED,state.enterprise,'p2forced');

function missing(store,key,total){ return total-Object.keys(store[key]).length; }
function firstUnanswered(which,store,key,n){ for(let i=0;i<n;i++){ if(store[key][i]===undefined){ const el=$('#'+which+'q'+i); el.scrollIntoView({behavior:'smooth',block:'center'}); el.animate([{borderColor:'#FB5000'},{borderColor:'#2A2A2A'}],{duration:1300}); break; } } }

$('#start-btn').addEventListener('click',()=>{
  document.querySelectorAll('#participant-fields input').forEach(i=>{ if(i.dataset.field && i.value.trim()) state.participant[i.dataset.field]=i.value.trim(); });
  show('p1-likert'); updateProgress('p1likert',Object.keys(state.personal.likert).length,state.pItems.length);
});
document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.goto)));
document.querySelectorAll('[data-next]').forEach(b=>b.addEventListener('click',()=>{
  const step=b.dataset.next;
  if(step==='p1-likert'){ const m=missing(state.personal,'likert',state.pItems.length); if(m){toast(`Please answer all ${state.pItems.length} (${m} left).`);firstUnanswered('p1likert',state.personal,'likert',state.pItems.length);return;} show('p1-forced'); updateProgress('p1forced',Object.keys(state.personal.forced).length,PERSONAL.FORCED.length); }
  else if(step==='p1-forced'){ const m=missing(state.personal,'forced',PERSONAL.FORCED.length); if(m){toast(`Please answer all ${PERSONAL.FORCED.length} (${m} left).`);firstUnanswered('p1forced',state.personal,'forced',PERSONAL.FORCED.length);return;} show('p2-likert'); updateProgress('p2likert',Object.keys(state.enterprise.likert).length,state.eItems.length); }
  else if(step==='p2-likert'){ const m=missing(state.enterprise,'likert',state.eItems.length); if(m){toast(`Please answer all ${state.eItems.length} (${m} left).`);firstUnanswered('p2likert',state.enterprise,'likert',state.eItems.length);return;} show('p2-forced'); updateProgress('p2forced',Object.keys(state.enterprise.forced).length,ENTERPRISE.FORCED.length); }
}));
$('#submit-btn').addEventListener('click',()=>{
  const m=missing(state.enterprise,'forced',ENTERPRISE.FORCED.length); if(m){toast(`Please answer all ${ENTERPRISE.FORCED.length} (${m} left).`);firstUnanswered('p2forced',state.enterprise,'forced',ENTERPRISE.FORCED.length);return;}
  renderResults(); saveToSheet(); show('results');
  document.querySelectorAll('[data-dl]').forEach(b=>b.onclick=()=>downloadCard(b.dataset.dl));
});
const _dlAll=document.getElementById('dl-all'); if(_dlAll) _dlAll.addEventListener('click',downloadAll);

// ---- scoring ----
function scoreSet(store){
  const r={};
  for(const q of order){
    let sum=0; Object.values(store.likert).forEach(a=>{if(a.q===q)sum+=a.val;});
    const likertPct=sum/(5*4);
    let fc=0; Object.values(store.forced).forEach(cq=>{if(cq===q)fc++;});
    const forcedPct=fc/6;
    const combined=WEIGHTS.likert*likertPct+WEIGHTS.forced*forcedPct;
    r[q]={q,likertPct,forcedPct,combined};
  }
  const eps={A:4e-9,B:3e-9,C:2e-9,D:1e-9};
  const ranked=order.map(q=>({...r[q],adj:r[q].combined+r[q].likertPct/1e5+r[q].forcedPct/1e8+eps[q]})).sort((a,b)=>b.adj-a.adj);
  ["Primary","Secondary","Tertiary","Fourth"].forEach((lab,i)=>{ r[ranked[i].q].rank=i; r[ranked[i].q].label=lab; });
  return {byQ:r,ranked};
}

function compareText(P,E){
  const pPrim=P.ranked[0].q,ePrim=E.ranked[0].q;
  const topP=[P.ranked[0].q,P.ranked[1].q], topE=[E.ranked[0].q,E.ranked[1].q];
  const shared=topP.filter(q=>topE.includes(q));
  let maxGap=-1,mq=null; order.forEach(q=>{const dd=Math.abs(P.byQ[q].combined-E.byQ[q].combined); if(dd>maxGap){maxGap=dd;mq=q;}});
  const pc=v=>Math.round(v*100)+'%';
  const alignText=shared.length?`You and your organization are aligned on ${shared.map(q=>QNAME[q]).join(" and ")}.`+(pPrim===ePrim?` You both lead with ${QNAME[pPrim]}, so your personal strength reinforces where the organization focuses.`:``):`You and your organization do not share a top strength. How you naturally work and where the organization focuses pull in different directions, which can create friction.`;
  const pBig=P.byQ[mq].combined>=E.byQ[mq].combined;
  const misalignText=`The widest gap is ${QNAME[mq]} (${pc(P.byQ[mq].combined)} you vs ${pc(E.byQ[mq].combined)} organization). `+(pBig?`This is a strength you bring that the organization underuses, an opportunity to champion it.`:`This is an area the organization leans on that is not your natural strength, so you may need to partner with others or deliberately stretch here.`);
  return {alignText,misalignText};
}
// ---- radar (one or two overlaid profiles) ----
function radar(sets){
  const cx=170,cy=152,R=106;
  const dir={A:[-0.7071,-0.7071],D:[0.7071,-0.7071],B:[-0.7071,0.7071],C:[0.7071,0.7071]};
  const oc=["A","D","C","B"];
  const pt=(q,v)=>[cx+dir[q][0]*R*v, cy+dir[q][1]*R*v];
  let g="";
  [0.25,0.5,0.75,1].forEach(f=>{ g+=`<circle cx="${cx}" cy="${cy}" r="${(R*f).toFixed(1)}" fill="none" stroke="#2A2A2A"/>`; });
  oc.forEach(q=>{ const [x,y]=pt(q,1); g+=`<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#2A2A2A"/>`; });
  sets.forEach(s=>{
    const poly=oc.map(q=>pt(q,s.byQ[q].combined).map(n=>n.toFixed(1)).join(",")).join(" ");
    const fill=s.color==="#FB5000"?"rgba(251,80,0,.16)":"rgba(59,158,255,.16)";
    g+=`<polygon points="${poly}" fill="${fill}" stroke="${s.color}" stroke-width="2.5"/>`;
    oc.forEach(q=>{ const [x,y]=pt(q,s.byQ[q].combined); g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="${s.color}"/>`; });
  });
  const meta={A:["Analyst","end"],D:["Dreamer","start"],B:["Builder","end"],C:["Connector","start"]};
  oc.forEach(q=>{ const [x,y]=pt(q,1.17); const [nm,anch]=meta[q]; const yy=dir[q][1]<0?y-3:y+13;
    g+=`<text x="${x.toFixed(1)}" y="${yy.toFixed(1)}" fill="#fff" font-size="13.5" font-weight="500" text-anchor="${anch}" font-family="'General Sans',sans-serif">${nm}</text>`; });
  return `<svg viewBox="0 0 340 300" width="100%" style="max-width:430px;display:block;margin:0 auto" role="img" aria-label="Whole-Brain chart">${g}</svg>`;
}
function legend(){ return `<div class="chart-legend"><span><i style="background:${YOU_COLOR}"></i>You</span><span><i style="background:${ORG_COLOR}"></i>Your organization</span></div>`; }

function renderResults(){
  const P=scoreSet(state.personal), E=scoreSet(state.enterprise);
  state._P=P; state._E=E;
  const pct=v=>Math.round(v*100)+'%';
  const pPrim=P.ranked[0].q, ePrim=E.ranked[0].q;
  const aligned = pPrim===ePrim;
  let maxGap=-1,maxGapQ=null;
  order.forEach(q=>{ const d=Math.abs(P.byQ[q].combined-E.byQ[q].combined); if(d>maxGap){maxGap=d;maxGapQ=q;} });
  const who=[state.participant["Your name"],state.participant["Your role / title"],state.participant["Organization name"]].filter(Boolean).join(" · ");

  const insight = aligned
    ? `You and your organization both lead with <b style="color:${YOU_COLOR}">${QNAME[pPrim]}</b>. Your personal strength and your organization's focus point the same way.`
    : `You lead with <b style="color:${YOU_COLOR}">${QNAME[pPrim]}</b>, while your organization leads with <b style="color:${ORG_COLOR}">${QNAME[ePrim]}</b>.`;
  const gapLine = `Biggest gap: <b>${QNAME[maxGapQ]}</b> (${pct(P.byQ[maxGapQ].combined)} you vs ${pct(E.byQ[maxGapQ].combined)} organization).`;

  let rows='';
  order.forEach(q=>{ const diff=Math.round((P.byQ[q].combined-E.byQ[q].combined)*100);
    const dtxt=diff>0?`+${diff}`:`${diff}`;
    rows+=`<tr><td>${QNAME[q]}</td>
      <td style="color:${YOU_COLOR}"><b>${pct(P.byQ[q].combined)}</b></td><td class="muted">${P.byQ[q].label}</td>
      <td style="color:${ORG_COLOR}"><b>${pct(E.byQ[q].combined)}</b></td><td class="muted">${E.byQ[q].label}</td>
      <td>${dtxt}</td></tr>`;
  });

  const pFourth=P.ranked[3].q, eFourth=E.ranked[3].q; const CT=compareText(P,E);
  const _nm=(state.participant["Your name"]||"").trim(), _org=(state.participant["Organization name"]||"").trim();
  const youPoss=_nm?escapeHtml(_nm)+"’s":"Your", youTitle=_nm?escapeHtml(_nm):"You";
  const orgPoss=_org?escapeHtml(_org)+"’s":"Your organization’s", orgTitle=_org?escapeHtml(_org):"Your organization";
  const leadLabel=_nm?escapeHtml(_nm)+" leads with":"You lead with";
  const analysisHtml=`
    <div class="card-dark analysis"><h3>${youPoss} analysis</h3>
      <div class="split">
        <div class="side side-str" style="--ac:${YOU_COLOR}"><div class="side-label">Your preference</div><div class="side-q" style="color:${YOU_COLOR}">${QNAME[pPrim]}</div><div class="side-words">${PERSONAL_META[pPrim].words}</div><p>${PERSONAL_META[pPrim].strength}</p></div>
        <div class="side side-gap"><div class="side-label gap">Your blind spot</div><div class="side-q muted">${QNAME[pFourth]}</div><div class="side-words">${PERSONAL_META[pFourth].words}</div><p>${PERSONAL_META[pFourth].risk}</p></div>
      </div><div class="card-dl-row"><button class="btn btn-ghost card-dl" data-dl="analysis-personal">Download image</button></div></div>
    <div class="card-dark analysis"><h3>${orgPoss} analysis</h3>
      <div class="split">
        <div class="side side-str" style="--ac:${ORG_COLOR}"><div class="side-label">Organization focus</div><div class="side-q" style="color:${ORG_COLOR}">${QNAME[ePrim]}</div><div class="side-words">${ORG_META[ePrim].words}</div><p>${ORG_META[ePrim].strength}</p></div>
        <div class="side side-gap"><div class="side-label gap">Organization blind spot</div><div class="side-q muted">${QNAME[eFourth]}</div><div class="side-words">${ORG_META[eFourth].words}</div><p>${ORG_META[eFourth].risk}</p></div>
      </div><div class="card-dl-row"><button class="btn btn-ghost card-dl" data-dl="analysis-org">Download image</button></div></div>
    <div class="card-dark analysis"><h3>${youTitle} vs ${orgTitle}</h3>
      <div class="split">
        <div class="side side-str" style="--ac:${YOU_COLOR}"><div class="side-label">Where you align</div><p>${CT.alignText}</p></div>
        <div class="side side-gap"><div class="side-label gap">Where you diverge</div><p>${CT.misalignText}</p></div>
      </div><div class="card-dl-row"><button class="btn btn-ghost card-dl" data-dl="analysis-compare">Download image</button></div></div>`;
  $('#results-content').innerHTML=`
    <div class="result-hero">
      <div class="eyebrow">Your Whole-Brain Alignment</div>
      <div class="dual-primary">
        <div class="dp"><span class="dp-label">${leadLabel}</span><span class="dp-name" style="color:${YOU_COLOR}">${QNAME[pPrim]}</span><span class="dp-tag">${PERSONAL_META[pPrim].tag}</span></div>
        <div class="dp-x">vs</div>
        <div class="dp"><span class="dp-label">${orgTitle}</span><span class="dp-name" style="color:${ORG_COLOR}">${QNAME[ePrim]}</span><span class="dp-tag">${ORG_META[ePrim].tag}</span></div>
      </div>
      ${who?`<div class="who">${escapeHtml(who)}</div>`:''}
    </div>
    <div class="insight"><p>${insight}</p><p class="muted">${gapLine}</p></div>
    <div class="chart-grid">
      <div class="card-dark"><h3>1 &middot; ${youPoss} profile</h3>${radar([{byQ:P.byQ,color:YOU_COLOR}])}<div class="card-dl-row"><button class="btn btn-ghost card-dl" data-dl="personal">Download image</button></div></div>
      <div class="card-dark"><h3>2 &middot; ${orgPoss} profile</h3>${radar([{byQ:E.byQ,color:ORG_COLOR}])}<div class="card-dl-row"><button class="btn btn-ghost card-dl" data-dl="organization">Download image</button></div></div>
    </div>
    <div class="card-dark"><h3>3 &middot; ${youTitle} vs ${orgTitle}</h3>${radar([{byQ:P.byQ,color:YOU_COLOR},{byQ:E.byQ,color:ORG_COLOR}])}${legend()}<div class="card-dl-row"><button class="btn btn-ghost card-dl" data-dl="overlay">Download image</button></div></div>
    <div class="card-dark"><h3>Scores &amp; rankings</h3>
      <table class="cmp-table">
        <thead><tr><th>Quadrant</th><th>You</th><th></th><th>Org</th><th></th><th>Gap</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p class="muted" style="margin-top:10px">Gap is your score minus your organization's, in points. Positive means stronger in you than in the organization.</p>
      <div class="card-dl-row"><button class="btn btn-ghost card-dl" data-dl="scores">Download image</button></div>
    </div>
    ${analysisHtml}`;
}

// ---- save to sheet ----
function buildRecord(){
  const P=state._P||scoreSet(state.personal), E=state._E||scoreSet(state.enterprise), p=state.participant, r={};
  r["Timestamp"]=new Date().toISOString();
  r["Organization"]=p["Organization name"]||"";
  r["Your name"]=p["Your name"]||""; r["Your role / title"]=p["Your role / title"]||""; r["Industry"]=p["Industry"]||"";
  r["Personal Primary"]=QNAME[P.ranked[0].q]; r["Personal Secondary"]=QNAME[P.ranked[1].q]; r["Personal Tertiary"]=QNAME[P.ranked[2].q]; r["Personal Fourth"]=QNAME[P.ranked[3].q];
  r["Org Primary"]=QNAME[E.ranked[0].q]; r["Org Secondary"]=QNAME[E.ranked[1].q]; r["Org Tertiary"]=QNAME[E.ranked[2].q]; r["Org Fourth"]=QNAME[E.ranked[3].q];
  order.forEach(q=>{ r["Personal "+QNAME[q]+" %"]=Math.round(P.byQ[q].combined*100); });
  order.forEach(q=>{ r["Org "+QNAME[q]+" %"]=Math.round(E.byQ[q].combined*100); });
  r["Raw answers (JSON)"]=JSON.stringify({personal:state.personal,enterprise:state.enterprise});
  return r;
}
function saveToSheet(){ if(typeof SHEET_ENDPOINT==="undefined"||!SHEET_ENDPOINT) return;
  try{ fetch(SHEET_ENDPOINT,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(buildRecord())}); }catch(e){} }

// ---- downloadable section images ----
let LOGO=null;
function ensureLogo(){ return new Promise(res=>{ if(LOGO)return res(); const i=new Image(); i.onload=()=>{LOGO=i;res();}; i.onerror=res; i.src="logo-mark.png"; }); }
async function ready(){ try{ if(document.fonts&&document.fonts.ready) await document.fonts.ready; }catch(e){} await ensureLogo(); }
function drawHeader(g,W){ const hh=48; g.font="600 34px 'General Sans',sans-serif"; const tw=g.measureText("bootleg").width; let ww=LOGO?hh*LOGO.width/LOGO.height:0; const sx=(W-(ww+(ww?16:0)+tw))/2; if(LOGO) g.drawImage(LOGO,sx,62,ww,hh); g.fillStyle="#fff"; g.font="600 34px 'General Sans',sans-serif"; g.textAlign="left"; g.textBaseline="middle"; g.fillText("bootleg",sx+ww+(ww?16:0),62+hh/2); g.textAlign="center"; g.textBaseline="alphabetic"; }
function drawFooter(g,W){ g.textAlign="center"; g.fillStyle="#8A8A8A"; g.font="400 19px 'IBM Plex Mono',monospace"; g.fillText("www.ciabootleg.ph    \u00b7    info@bootleg.ph    \u00b7    @ciabootlegmanila",W/2,1300); }
function fillFor(c){ return c===YOU_COLOR?"rgba(251,80,0,.16)":"rgba(59,158,255,.16)"; }
function cardRadar(g,sets,cx,cy,R){
  const dir={A:[-0.7071,-0.7071],D:[0.7071,-0.7071],B:[-0.7071,0.7071],C:[0.7071,0.7071]}, oc=["A","D","C","B"];
  g.strokeStyle="#2A2A2A"; g.lineWidth=2;
  [0.25,0.5,0.75,1].forEach(f=>{g.beginPath();g.arc(cx,cy,R*f,0,Math.PI*2);g.stroke();});
  oc.forEach(q=>{g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+dir[q][0]*R,cy+dir[q][1]*R);g.stroke();});
  sets.forEach(([S,col])=>{ g.beginPath(); oc.forEach((q,i)=>{const x=cx+dir[q][0]*R*S.byQ[q].combined,y=cy+dir[q][1]*R*S.byQ[q].combined; i?g.lineTo(x,y):g.moveTo(x,y);}); g.closePath(); g.fillStyle=fillFor(col); g.fill(); g.strokeStyle=col; g.lineWidth=3; g.stroke(); oc.forEach(q=>{const x=cx+dir[q][0]*R*S.byQ[q].combined,y=cy+dir[q][1]*R*S.byQ[q].combined;g.beginPath();g.arc(x,y,6,0,Math.PI*2);g.fillStyle=col;g.fill();}); });
  g.fillStyle="#fff"; g.font="500 23px 'General Sans',sans-serif";
  const meta={A:["Analyst","right","bottom"],D:["Dreamer","left","bottom"],B:["Builder","right","top"],C:["Connector","left","top"]};
  oc.forEach(q=>{const x=cx+dir[q][0]*R*1.2,y=cy+dir[q][1]*R*1.2,m=meta[q];g.textAlign=m[1];g.textBaseline=m[2];g.fillText(m[0],x,y);});
  g.textAlign="center"; g.textBaseline="alphabetic";
}
function drawLegendRow(g,y,cx){ g.font="500 22px 'IBM Plex Mono',monospace"; g.textAlign="left"; g.textBaseline="alphabetic";
  g.fillStyle=YOU_COLOR; g.fillRect(cx-230,y-14,24,6); g.fillStyle="#C8C8C8"; g.fillText("You",cx-196,y);
  g.fillStyle=ORG_COLOR; g.fillRect(cx-40,y-14,24,6); g.fillStyle="#C8C8C8"; g.fillText("Organization",cx-4,y); g.textAlign="center"; }
function drawRankList(g,S,meta,color,y0){ var levels=["Primary","Secondary","Tertiary","Fourth"], y=y0;
  S.ranked.forEach(function(x,i){ var isP=i===0;
    g.textAlign="left"; g.textBaseline="alphabetic";
    g.fillStyle=isP?color:"#8A8A8A"; g.font="500 17px 'IBM Plex Mono',monospace"; g.fillText(levels[i].toUpperCase(),120,y);
    g.fillStyle="#fff"; g.font="600 34px 'General Sans',sans-serif"; g.fillText(QNAME[x.q],120,y+36);
    g.fillStyle="#8A8A8A"; g.font="400 20px 'General Sans',sans-serif"; g.fillText(meta[x.q].words,120,y+64);
    g.textAlign="right"; g.fillStyle=isP?color:"#C8C8C8"; g.font="700 40px 'General Sans',sans-serif"; g.fillText(Math.round(x.combined*100)+"%",962,y+34);
    y+=106; });
}
function wrapText(g,text,x,y,maxW,lh){ const words=String(text).split(' '); let line=''; for(let i=0;i<words.length;i++){ const t=line+words[i]+' '; if(g.measureText(t).width>maxW && i>0){ g.fillText(line.trim(),x,y); line=words[i]+' '; y+=lh; } else line=t; } g.fillText(line.trim(),x,y); return y; }
async function renderCard(kind,cv){
  const g=cv.getContext('2d'); if(!g) return; const W=1080,H=1350; await ready();
  const P=state._P, E=state._E, p=state.participant;
  const nm=(p["Your name"]||"").trim(), org=(p["Organization name"]||"").trim();
  g.fillStyle="#0A0A0A"; g.fillRect(0,0,W,H); drawHeader(g,W); g.textAlign="center"; g.textBaseline="alphabetic";
  if(kind==='personal'||kind==='organization'){
    const S=kind==='personal'?P:E, color=kind==='personal'?YOU_COLOR:ORG_COLOR, meta=kind==='personal'?PERSONAL_META:ORG_META;
    const subtitle=kind==='personal'?"PERSONAL PROFILE":"ORGANIZATION PROFILE";
    const who=kind==='personal'?nm:org, suffix=kind==='personal'?"Personal Profile":"Organization Profile";
    const title=who?who+"\u2019s "+suffix:suffix; const pr=S.ranked[0].q;
    g.fillStyle="#fff"; g.font="500 40px 'General Sans',sans-serif"; g.fillText(title,W/2,196);
    g.fillStyle=color; g.font="500 20px 'IBM Plex Mono',monospace"; g.fillText(subtitle,W/2,242);
    g.fillStyle=color; g.font="700 76px 'General Sans',sans-serif"; g.fillText(QNAME[pr],W/2,322);
    g.fillStyle="#C8C8C8"; g.font="400 26px 'General Sans',sans-serif"; g.fillText(meta[pr].tag,W/2,368);
    cardRadar(g,[[S,color]],W/2,580,168); drawRankList(g,S,meta,color,840); drawFooter(g,W); return;
  }
  if(kind==='overlay'){
    const title=(nm&&org)?nm+" \u00d7 "+org:(nm||org||"Whole-Brain Alignment");
    g.fillStyle="#fff"; g.font="500 40px 'General Sans',sans-serif"; g.fillText(title,W/2,196);
    g.fillStyle="#C8C8C8"; g.font="500 20px 'IBM Plex Mono',monospace"; g.fillText("YOU VS YOUR ORGANIZATION",W/2,242);
    g.font="600 36px 'General Sans',sans-serif"; g.fillStyle=YOU_COLOR; g.fillText("You: "+QNAME[P.ranked[0].q],W/2,304);
    g.fillStyle=ORG_COLOR; g.fillText("Organization: "+QNAME[E.ranked[0].q],W/2,350);
    cardRadar(g,[[P,YOU_COLOR],[E,ORG_COLOR]],W/2,640,198); drawLegendRow(g,930,W/2); drawFooter(g,W); return;
  }
  if(kind==='analysis-personal'||kind==='analysis-org'){
    const isP=kind==='analysis-personal', S=isP?P:E, color=isP?YOU_COLOR:ORG_COLOR, meta=isP?PERSONAL_META:ORG_META;
    const who=isP?nm:org, suffix=isP?"Personal Analysis":"Organization Analysis", title=who?who+"\u2019s "+suffix:suffix;
    const pr=S.ranked[0].q, fo=S.ranked[3].q;
    g.fillStyle="#fff"; g.font="500 40px 'General Sans',sans-serif"; g.fillText(title,W/2,196);
    g.fillStyle=color; g.font="500 20px 'IBM Plex Mono',monospace"; g.fillText(isP?"PERSONAL ANALYSIS":"ORGANIZATION ANALYSIS",W/2,242);
    g.textAlign="left"; g.textBaseline="alphabetic";
    g.fillStyle=color; g.font="500 20px 'IBM Plex Mono',monospace"; g.fillText(isP?"YOUR PREFERENCE":"ORGANIZATION FOCUS",120,330);
    g.fillStyle=color; g.font="700 56px 'General Sans',sans-serif"; g.fillText(QNAME[pr],120,392);
    g.fillStyle="#8A8A8A"; g.font="400 20px 'General Sans',sans-serif"; g.fillText(meta[pr].words,120,424);
    g.fillStyle="#D8D8D8"; g.font="400 25px 'General Sans',sans-serif"; wrapText(g,meta[pr].strength,120,476,840,38);
    g.strokeStyle="#2A2A2A"; g.lineWidth=2; g.beginPath(); g.moveTo(120,662); g.lineTo(960,662); g.stroke();
    g.fillStyle="#E1A200"; g.font="500 20px 'IBM Plex Mono',monospace"; g.fillText(isP?"YOUR BLIND SPOT":"ORGANIZATION BLIND SPOT",120,742);
    g.fillStyle="#8A8A8A"; g.font="700 56px 'General Sans',sans-serif"; g.fillText(QNAME[fo],120,804);
    g.fillStyle="#8A8A8A"; g.font="400 20px 'General Sans',sans-serif"; g.fillText(meta[fo].words,120,836);
    g.fillStyle="#D8D8D8"; g.font="400 25px 'General Sans',sans-serif"; wrapText(g,meta[fo].risk,120,888,840,38);
    g.textAlign="center"; drawFooter(g,W); return;
  }
  if(kind==='analysis-compare'){
    const CT=compareText(P,E), title=(nm&&org)?nm+" \u00d7 "+org:"Alignment Analysis";
    g.fillStyle="#fff"; g.font="500 40px 'General Sans',sans-serif"; g.fillText(title,W/2,196);
    g.fillStyle="#C8C8C8"; g.font="500 20px 'IBM Plex Mono',monospace"; g.fillText("ALIGNMENT ANALYSIS",W/2,242);
    g.textAlign="left"; g.textBaseline="alphabetic";
    g.fillStyle=YOU_COLOR; g.font="500 20px 'IBM Plex Mono',monospace"; g.fillText("WHERE YOU ALIGN",120,340);
    g.fillStyle="#D8D8D8"; g.font="400 26px 'General Sans',sans-serif"; let yy=wrapText(g,CT.alignText,120,394,840,42);
    g.fillStyle="#E1A200"; g.font="500 20px 'IBM Plex Mono',monospace"; g.fillText("WHERE YOU DIVERGE",120,yy+90);
    g.fillStyle="#D8D8D8"; g.font="400 26px 'General Sans',sans-serif"; wrapText(g,CT.misalignText,120,yy+146,840,42);
    g.textAlign="center"; drawFooter(g,W); return;
  }
  if(kind==='scores'){
    const title=(nm&&org)?nm+" \u00d7 "+org:"Scores & Rankings";
    g.fillStyle="#fff"; g.font="500 40px 'General Sans',sans-serif"; g.fillText(title,W/2,196);
    g.fillStyle="#C8C8C8"; g.font="500 20px 'IBM Plex Mono',monospace"; g.fillText("SCORES & RANKINGS",W/2,242);
    g.textAlign="left"; g.font="500 20px 'IBM Plex Mono',monospace"; g.fillStyle="#8A8A8A"; g.fillText("QUADRANT",120,340);
    g.textAlign="right"; g.fillStyle=YOU_COLOR; g.fillText("YOU",720,340); g.fillStyle=ORG_COLOR; g.fillText("ORG",960,340);
    g.strokeStyle="#2A2A2A"; g.lineWidth=2; g.beginPath(); g.moveTo(120,360); g.lineTo(960,360); g.stroke();
    const lv=["Primary","Secondary","Tertiary","Fourth"], prk={}, erk={};
    P.ranked.forEach((x,i)=>prk[x.q]=i); E.ranked.forEach((x,i)=>erk[x.q]=i);
    let y=424; order.forEach(q=>{
      g.textAlign="left"; g.fillStyle="#fff"; g.font="600 34px 'General Sans',sans-serif"; g.fillText(QNAME[q],120,y);
      g.fillStyle="#8A8A8A"; g.font="400 18px 'IBM Plex Mono',monospace"; g.fillText(lv[prk[q]].toUpperCase()+" you  \u00b7  "+lv[erk[q]].toUpperCase()+" org",120,y+30);
      g.textAlign="right"; g.fillStyle=YOU_COLOR; g.font="700 36px 'General Sans',sans-serif"; g.fillText(Math.round(P.byQ[q].combined*100)+"%",720,y+6);
      g.fillStyle=ORG_COLOR; g.fillText(Math.round(E.byQ[q].combined*100)+"%",960,y+6); y+=124;
    });
    drawLegendRow(g,y+6,W/2); drawFooter(g,W); return;
  }
}
function downloadCard(kind){
  const cv=document.createElement('canvas'); cv.width=1080; cv.height=1350;
  renderCard(kind,cv).then(function(){ cv.toBlob(function(b){ if(!b)return; const url=URL.createObjectURL(b),a=document.createElement('a');
    const base=(state.participant["Your name"]||state.participant["Organization name"]||"whole-brain").trim().replace(/\s+/g,'-').toLowerCase();
    const label={personal:"personal-profile",organization:"organization-profile",overlay:"alignment",scores:"scores","analysis-personal":"personal-analysis","analysis-org":"organization-analysis","analysis-compare":"alignment-analysis"}[kind]||kind;
    a.href=url; a.download=base+"-"+label+".png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1500); },'image/png'); });
}
async function downloadAll(){
  const btn=document.getElementById('dl-all'); const orig=btn?btn.textContent:'';
  if(btn){ btn.disabled=true; btn.textContent="Preparing images…"; }
  try{
    const labels={personal:"1-personal-profile",organization:"2-organization-profile",overlay:"3-you-vs-organization",scores:"4-scores-and-rankings","analysis-personal":"5-personal-analysis","analysis-org":"6-organization-analysis","analysis-compare":"7-alignment-analysis"};
    const nm=(state.participant["Your name"]||"").trim(), org=(state.participant["Organization name"]||"").trim();
    const base=((nm&&org)?nm+"-"+org:(nm||org||"whole-brain")).trim().replace(/\s+/g,'-').toLowerCase();
    const folder=base+"-whole-brain-alignment";
    if(typeof JSZip==="undefined"){ for(const k of Object.keys(labels)){ downloadCard(k); await new Promise(r=>setTimeout(r,600)); } return; }
    const zip=new JSZip();
    for(const kind of Object.keys(labels)){
      const cv=document.createElement('canvas'); cv.width=1080; cv.height=1350;
      await renderCard(kind,cv);
      const blob=await new Promise(res=>cv.toBlob(res,'image/png'));
      if(blob) zip.file(folder+"/"+labels[kind]+".png", blob);
    }
    const out=await zip.generateAsync({type:"blob"});
    const url=URL.createObjectURL(out), a=document.createElement('a');
    a.href=url; a.download=folder+".zip"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),2000);
  }catch(e){ toast("Could not prepare the download. Please try again."); }
  finally{ if(btn){ btn.disabled=false; btn.textContent=orig; } }
}
