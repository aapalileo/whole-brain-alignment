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
  drawShareCard(); const dl=$('#dl-image'); if(dl) dl.onclick=downloadShareCard;
});
$('#print-btn').addEventListener('click',()=>window.print());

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

  $('#results-content').innerHTML=`
    <div class="result-hero">
      <div class="eyebrow">Your Whole-Brain Alignment</div>
      <div class="dual-primary">
        <div class="dp"><span class="dp-label">You lead with</span><span class="dp-name" style="color:${YOU_COLOR}">${QNAME[pPrim]}</span><span class="dp-tag">${PERSONAL_META[pPrim].tag}</span></div>
        <div class="dp-x">vs</div>
        <div class="dp"><span class="dp-label">Your organization</span><span class="dp-name" style="color:${ORG_COLOR}">${QNAME[ePrim]}</span><span class="dp-tag">${ORG_META[ePrim].tag}</span></div>
      </div>
      ${who?`<div class="who">${escapeHtml(who)}</div>`:''}
    </div>
    <div class="insight"><p>${insight}</p><p class="muted">${gapLine}</p></div>
    <div class="chart-grid">
      <div class="card-dark"><h3>1 &middot; Your personal profile</h3>${radar([{byQ:P.byQ,color:YOU_COLOR}])}</div>
      <div class="card-dark"><h3>2 &middot; Your organization</h3>${radar([{byQ:E.byQ,color:ORG_COLOR}])}</div>
    </div>
    <div class="card-dark"><h3>3 &middot; You vs your organization</h3>${radar([{byQ:P.byQ,color:YOU_COLOR},{byQ:E.byQ,color:ORG_COLOR}])}${legend()}</div>
    <div class="card-dark"><h3>Scores &amp; rankings</h3>
      <table class="cmp-table">
        <thead><tr><th>Quadrant</th><th>You</th><th></th><th>Org</th><th></th><th>Gap</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p class="muted" style="margin-top:10px">Gap is your score minus your organization's, in points. Positive means stronger in you than in the organization.</p>
    </div>
    <div class="card-dark share-block"><h3>Save your alignment</h3><canvas id="sharecard" class="share-canvas" width="1080" height="1350"></canvas><button id="dl-image" class="btn btn-primary btn-block" style="margin-top:16px">Download image</button></div>`;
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

// ---- share card (canvas, overlay) ----
function cardRadar(g,P,E,cx,cy,R){
  const dir={A:[-0.7071,-0.7071],D:[0.7071,-0.7071],B:[-0.7071,0.7071],C:[0.7071,0.7071]}, oc=["A","D","C","B"];
  g.strokeStyle="#2A2A2A"; g.lineWidth=2;
  [0.25,0.5,0.75,1].forEach(f=>{g.beginPath();g.arc(cx,cy,R*f,0,Math.PI*2);g.stroke();});
  oc.forEach(q=>{g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+dir[q][0]*R,cy+dir[q][1]*R);g.stroke();});
  [[P,YOU_COLOR,"rgba(251,80,0,.16)"],[E,ORG_COLOR,"rgba(59,158,255,.16)"]].forEach(([S,col,fill])=>{
    g.beginPath(); oc.forEach((q,i)=>{const x=cx+dir[q][0]*R*S.byQ[q].combined,y=cy+dir[q][1]*R*S.byQ[q].combined; i?g.lineTo(x,y):g.moveTo(x,y);}); g.closePath();
    g.fillStyle=fill; g.fill(); g.strokeStyle=col; g.lineWidth=3; g.stroke();
    oc.forEach(q=>{const x=cx+dir[q][0]*R*S.byQ[q].combined,y=cy+dir[q][1]*R*S.byQ[q].combined;g.beginPath();g.arc(x,y,6,0,Math.PI*2);g.fillStyle=col;g.fill();});
  });
  g.fillStyle="#fff"; g.font="500 23px 'General Sans',sans-serif";
  const meta={A:["Analyst","right","bottom"],D:["Dreamer","left","bottom"],B:["Builder","right","top"],C:["Connector","left","top"]};
  oc.forEach(q=>{const x=cx+dir[q][0]*R*1.2,y=cy+dir[q][1]*R*1.2,m=meta[q];g.textAlign=m[1];g.textBaseline=m[2];g.fillText(m[0],x,y);});
  g.textAlign="center"; g.textBaseline="alphabetic";
}
async function drawShareCard(){
  const cv=$('#sharecard'); if(!cv) return; const g=cv.getContext('2d'); if(!g) return; const W=1080,H=1350;
  try{ if(document.fonts&&document.fonts.ready) await document.fonts.ready; }catch(e){}
  const P=state._P||scoreSet(state.personal), E=state._E||scoreSet(state.enterprise);
  const nm=(state.participant["Your name"]||"").trim(), org=(state.participant["Organization name"]||"").trim();
  const title = nm&&org ? nm+" × "+org : (nm||org||"Whole-Brain Alignment");
  g.fillStyle="#0A0A0A"; g.fillRect(0,0,W,H);
  await new Promise(res=>{ const img=new Image(); img.onload=()=>{ const hh=48,ww=hh*img.width/img.height; const tw=(function(){const p=g.font;g.font="600 34px 'General Sans',sans-serif";const w=g.measureText("bootleg").width;g.font=p;return w;})(); const sx=(W-(ww+16+tw))/2; g.drawImage(img,sx,62,ww,hh); g.fillStyle="#fff"; g.font="600 34px 'General Sans',sans-serif"; g.textAlign="left"; g.textBaseline="middle"; g.fillText("bootleg",sx+ww+16,62+hh/2); res(); }; img.onerror=res; img.src="logo-mark.png"; });
  g.textAlign="center"; g.textBaseline="alphabetic";
  g.fillStyle="#fff"; g.font="500 40px 'General Sans',sans-serif"; g.fillText(title,W/2,196);
  g.fillStyle="#C8C8C8"; g.font="500 20px 'IBM Plex Mono',monospace"; g.fillText("WHOLE-BRAIN ALIGNMENT",W/2,242);
  // dual primary
  g.font="600 34px 'General Sans',sans-serif"; g.textAlign="center";
  g.fillStyle=YOU_COLOR; g.fillText("You: "+QNAME[P.ranked[0].q],W/2-0,300);
  g.fillStyle=ORG_COLOR; g.fillText("Org: "+QNAME[E.ranked[0].q],W/2,344);
  cardRadar(g,P,E,W/2,560,168);
  // legend
  g.textAlign="left"; g.font="500 22px 'IBM Plex Mono',monospace";
  g.fillStyle=YOU_COLOR; g.fillRect(300,792,24,6); g.fillStyle="#C8C8C8"; g.fillText("You",334,800);
  g.fillStyle=ORG_COLOR; g.fillRect(470,792,24,6); g.fillStyle="#C8C8C8"; g.fillText("Organization",504,800);
  // comparison rows
  g.textAlign="left"; let y=872;
  g.fillStyle="#8A8A8A"; g.font="500 18px 'IBM Plex Mono',monospace";
  g.fillText("QUADRANT",120,y); g.textAlign="right"; g.fillText("YOU",720,y); g.fillText("ORG",940,y); g.textAlign="left"; y+=14;
  g.strokeStyle="#2A2A2A"; g.beginPath(); g.moveTo(120,y); g.lineTo(960,y); g.stroke(); y+=42;
  order.forEach(q=>{ g.textAlign="left"; g.fillStyle="#fff"; g.font="600 30px 'General Sans',sans-serif"; g.fillText(QNAME[q],120,y);
    g.textAlign="right"; g.fillStyle=YOU_COLOR; g.font="700 32px 'General Sans',sans-serif"; g.fillText(Math.round(P.byQ[q].combined*100)+"%",720,y);
    g.fillStyle=ORG_COLOR; g.fillText(Math.round(E.byQ[q].combined*100)+"%",940,y); y+=62; });
  g.textAlign="center"; g.fillStyle="#8A8A8A"; g.font="400 19px 'IBM Plex Mono',monospace";
  g.fillText("www.ciabootleg.ph    ·    info@bootleg.ph    ·    @ciabootlegmanila",W/2,1300);
}
function downloadShareCard(){ const cv=$('#sharecard'); if(!cv) return;
  cv.toBlob(function(b){ if(!b) return; const url=URL.createObjectURL(b),a=document.createElement('a');
    a.href=url; a.download=((state.participant["Your name"]||"whole-brain")+" alignment").trim().replace(/\s+/g,'-').toLowerCase()+".png";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1500); },'image/png'); }
