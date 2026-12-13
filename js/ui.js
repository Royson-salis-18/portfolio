/* ui chrome */
(()=>{const tk=$('#tick div')[0];if(tk)tk.innerHTML+=tk.innerHTML;
const SEC=[['top','01 HERO'],['plates','02 SYSTEMS'],['experience','03 EXPERIENCE'],['about','04 STACK'],['also','05 EXPERIMENTS'],['contact','06 CONTACT']],sh=$('#sheet')[0],rl=$('#rl i')[0],bar=$('#bar')[0],navLinks=$('.rs-nav a');
const tick=()=>{let nm=SEC[0][1],activeId='top';SEC.forEach(([id,s])=>{const e=document.getElementById(id);if(e&&e.getBoundingClientRect().top<innerHeight*.45){nm=s;activeId=id}});const mx=Math.max(1,document.documentElement.scrollHeight-innerHeight);
if(sh)sh.textContent='SEC '+nm+' · [B] BLUEPRINT · [/] JUMP';if(rl)rl.style.top=(scrollY/mx*100)+'%';if(bar)bar.style.transform='scaleX('+scrollY/mx+')';
navLinks.forEach(a=>a.classList.toggle('active',a.dataset.sec===activeId||(activeId==='also'&&a.dataset.sec==='about')))};
addEventListener('scroll',tick,{passive:true});tick();
const rvEls=$('.rv,[data-scr]');
const revealNow=()=>{rvEls.forEach(e=>{if(!e.classList.contains('on')&&e.getBoundingClientRect().top<innerHeight+120){e.classList.add('on');if(e.dataset.scr!==undefined)scr(e)}})};
addEventListener('scroll',revealNow,{passive:true});
const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');if(e.target.dataset.scr!==undefined)scr(e.target);ro.unobserve(e.target)}}),{threshold:.01,rootMargin:'120px 0px'});rvEls.forEach(e=>ro.observe(e));revealNow();
const prBtn=$('#pronounce')[0];if(prBtn){prBtn.addEventListener('click',()=>{if('speechSynthesis'in window){const u=new SpeechSynthesisUtterance('Royson Salis');u.rate=.92;speechSynthesis.cancel();speechSynthesis.speak(u)}const old=prBtn.textContent;prBtn.textContent='♪ ROY-son SAH-lis';setTimeout(()=>{prBtn.textContent=old},1800)})}
})();

/* ambient particle field + blueprint toggle */
(()=>{const c=$('#bg')[0],x=c.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1);let W,H,mx=-999,my=-999;
const rs=()=>{W=innerWidth;H=innerHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)};rs();addEventListener('resize',rs);
const P=Array.from({length:Math.min(60,innerWidth/20|0)},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,vx:(Math.random()-.5)*.2,vy:(Math.random()-.5)*.2}));
addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY});
(function f(){requestAnimationFrame(f);x.clearRect(0,0,W,H);
P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1});
x.lineWidth=1;for(let i=0;i<P.length;i++){const a=P[i];x.fillStyle='rgba(235,235,231,.35)';x.fillRect(a.x-1,a.y-1,2,2);
for(let j=i+1;j<P.length;j++){const b=P[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<110){x.strokeStyle='rgba(235,235,231,'+(.1*(1-d/110)).toFixed(3)+')';x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}}
const dm=Math.hypot(a.x-mx,a.y-my);if(dm<150){const rgb=document.body.classList.contains('bp')?'255,90,54':'210,122,97';x.strokeStyle='rgba('+rgb+','+(.4*(1-dm/150)).toFixed(3)+')';x.beginPath();x.moveTo(a.x,a.y);x.lineTo(mx,my);x.stroke()}}})();

const bp=()=>{document.body.classList.toggle('bp')};$('#bpb')[0].onclick=bp;

/* command palette */
const cmd=$('#cmd')[0],ci=$('#ci')[0],cl=$('#cl')[0];let list=[],sel=0;
const go=id=>{const e=document.getElementById(id);if(e)scrollTo({top:e.getBoundingClientRect().top+scrollY,behavior:'smooth'})};
const all=()=>[...[['Hero','top'],['Selected Systems','plates'],['Experience & Research','experience'],['Profile & Stack','about'],['Smaller Experiments','also'],['Contact & Globe','contact']].map(([n,id])=>[n,'section',()=>go(id)]),...$('.cd h3').map((h,i)=>[h.dataset.t||h.textContent,'plate '+String(i+1).padStart(2,'0'),()=>openCard(i)]),['Toggle Blueprint Mode','mode',bp]];
const draw=()=>{const q=ci.value.toLowerCase();list=all().filter(i=>i[0].toLowerCase().includes(q)||i[1].includes(q));sel=Math.min(sel,Math.max(0,list.length-1));cl.innerHTML=list.map((i,k)=>'<li class="'+(k==sel?'on':'')+'">'+i[0]+'<span>'+i[1]+'</span></li>').join('');$('li',cl).forEach((li,k)=>li.onclick=()=>run(k))};
const run=k=>{const i=list[k];if(!i)return;close();i[2]()},open=()=>{cmd.hidden=false;ci.value='';sel=0;draw();ci.focus()},close=()=>{cmd.hidden=true};
$('#cb')[0].onclick=open;cmd.addEventListener('click',e=>{if(e.target==cmd)close()});ci.addEventListener('input',()=>{sel=0;draw()});
addEventListener('keydown',e=>{const typing=/INPUT|TEXTAREA/.test(document.activeElement.tagName);
if(!cmd.hidden){if(e.key=='Escape')close();else if(e.key=='ArrowDown'){sel=Math.min(list.length-1,sel+1);draw();e.preventDefault()}else if(e.key=='ArrowUp'){sel=Math.max(0,sel-1);draw();e.preventDefault()}else if(e.key=='Enter'){e.preventDefault();run(sel)}return}
if((e.key=='/'||(e.key=='k'&&(e.ctrlKey||e.metaKey)))&&!typing){e.preventDefault();open()}else if((e.key=='b'||e.key=='B')&&!typing&&!e.ctrlKey&&!e.metaKey)bp()
else if((e.key==='ArrowDown'||e.key==='ArrowUp')&&!typing&&!document.body.classList.contains('lock')){e.preventDefault();const step=Math.max(220,Math.round(innerHeight*.28));scrollBy({top:e.key==='ArrowDown'?step:-step,behavior:'smooth'})}});
})();

/* experience filters & measured benchmark inspector */
(()=>{
  const fBtns=$('.exp-filters button'),items=$('#exp-timeline .exp-item');
  fBtns.forEach(b=>b.addEventListener('click',()=>{
    const cat=b.dataset.exp;
    fBtns.forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-selected',String(x===b))});
    items.forEach(li=>{li.hidden=cat!=='all'&&li.dataset.cat!==cat});
  }));

  const BENCH={
    rca:{
      kpis:[['324','blind faults scored'],['71%','ML+Hybrid top-1'],['0.37 ms','per service (1 CPU)'],['345','automated tests']],
      bars:[['ML + Hybrid RCA',71,'#3fc8a8'],['Severity Ranking',68,'#4f9cf5'],['Rule Baseline',63,'#949894']],
      note:'Evaluated across ShopFlow (13 services) and LedgerLine (12 services) with zero instrumentation on target containers.'
    },
    aris:{
      kpis:[['5','probe channels'],['2','ESP32 MCUs'],['5.1 V','regulated rail'],['4G/GSM','SIM7600X uplink']],
      bars:[['Soil 4-in-1 (RS485)',96,'#54c27d'],['NPK + pH Electrodes',92,'#3fc8a8'],['Water + Air Telemetry',94,'#4f9cf5']],
      note:'Dual-ESP32 field node streams soil, NPK, pH, water temp and air T/RH to the live Render dashboard and Android app.'
    },
    suite:{
      kpis:[['165','SaaS suite tests'],['100','ARMOR Kotlin tests'],['0','Node runtime deps'],['15/15','security checks']],
      bars:[['SaaS Suite (Node 22)',100,'#4f9cf5'],['ARMOR Offline Core',100,'#ef5a6a'],['Microservice Mapper',98,'#3fc8a8']],
      note:'Zero-dependency Node 22 B2B suite (Stripe/Razorpay + SQLite) and offline-first Kotlin motorcycle safety logic.'
    }
  };

  const body=document.getElementById('bench-body'),tabs=$('#bench-tabs button');
  if(!body)return;
  const render=key=>{
    const d=BENCH[key];if(!d)return;
    body.innerHTML='<div class="bench-kpis">'+d.kpis.map(([v,l])=>'<div><b>'+v+'</b><small>'+l+'</small></div>').join('')+'</div>'+
      '<div class="bench-bars">'+d.bars.map(([lbl,pct,col])=>'<div class="bench-row"><span>'+lbl+'</span><div class="bench-track"><i style="width:'+pct+'%;background:'+col+'"></i></div><b class="mono">'+pct+'%</b></div>').join('')+'</div>'+
      '<p class="bench-note">'+d.note+'</p>';
  };
  tabs.forEach(t=>t.addEventListener('click',()=>{
    tabs.forEach(x=>{x.classList.toggle('active',x===t);x.setAttribute('aria-selected',String(x===t))});
    render(t.dataset.b);
  }));
  render('rca');
})();

/* Engineering playbook */
(() => {
  const tabs = [...document.querySelectorAll('#pb-tabs [role="tab"]')];
  const panel = document.getElementById('pb-detail');
  if (!tabs.length || !panel) return;

  const fields = {
    phase: document.getElementById('pb-phase-label'),
    title: document.getElementById('pb-detail-title'),
    summary: document.getElementById('pb-detail-summary'),
    actions: document.getElementById('pb-actions'),
    output: document.getElementById('pb-output'),
    quality: document.getElementById('pb-quality')
  };
  const phases = [
    {
      label: 'Discover',
      title: 'Define the outcome first.',
      summary: 'Understand the audience, context, and constraints before deciding what to build.',
      actions: 'Research user needs, review existing workflows, and agree on measurable goals.',
      output: 'A prioritized brief with scope, constraints, and acceptance criteria.',
      quality: 'Every requirement connects to a real need and a way to verify it.'
    },
    {
      label: 'Design',
      title: 'Shape the experience and system.',
      summary: 'Turn the brief into clear journeys, a visual direction, and a technical plan that can scale with the need.',
      actions: 'Map content and user flows; define responsive states, architecture, and data boundaries.',
      output: 'A coherent interface direction, system design, and implementation plan.',
      quality: 'Important user states and system responsibilities are clear before coding.'
    },
    {
      label: 'Build',
      title: 'Make the complete path work.',
      summary: 'Connect the interface, application logic, data, and integrations as one usable product.',
      actions: 'Implement the main flows, responsive UI, server logic, persistence, and focused tests.',
      output: 'A working end-to-end feature with reviewable code and regression coverage.',
      quality: 'The experience is accessible, resilient, and tested beyond its happy path.'
    },
    {
      label: 'Deliver',
      title: 'Release with confidence.',
      summary: 'Validate the product against its goals and prepare the people and systems responsible for running it.',
      actions: 'Check usability, performance, accessibility, deployment, monitoring, and rollback needs.',
      output: 'A verified release with operating notes and known risks made explicit.',
      quality: 'Release criteria are met and the team can detect and respond to issues.'
    }
  ];

  const select = index => {
    const phase = phases[index];
    if (!phase) return;

    tabs.forEach((tab, tabIndex) => {
      const selected = tabIndex === index;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });

    panel.setAttribute('aria-labelledby', tabs[index].id);
    fields.phase.textContent = phase.label;
    fields.title.textContent = phase.title;
    fields.summary.textContent = phase.summary;
    fields.actions.textContent = phase.actions;
    fields.output.textContent = phase.output;
    fields.quality.textContent = phase.quality;
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      let next = index;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;

      event.preventDefault();
      tabs[next].focus();
      select(next);
    });
  });

  select(0);
})();
/* rail sidekick: clock + section quips */
(()=>{const say=document.getElementById('rs-say'),clk=document.getElementById('rs-clock');if(!say||!clk)return;
const Q={top:'hi. I’m the sidekick. Royson is the one who ships.',plates:'nine builds. open one, then pull it apart.',experience:'papers, pipelines and the odd 3 a.m. fix.',about:'full stack, one layer at a time.',contact:'email beats Instagram. trust me.'};
document.querySelectorAll('.rs-nav a').forEach(l=>{l.dataset.l=l.title.replace(/^\d+ · /,'')});
const tk=()=>{clk.textContent=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'})};tk();setInterval(tk,20000);
let cur='';const up=()=>{const l=document.querySelector('.rs-nav a.active');if(l&&l.dataset.sec!==cur){cur=l.dataset.sec;say.textContent=Q[cur]||''}};addEventListener('scroll',up,{passive:true});up()})();

/* polish: back-to-top, card spotlight, intro */
(()=>{const b=document.getElementById('totop');if(b){const f=()=>b.classList.toggle('on',scrollY>innerHeight*.9);addEventListener('scroll',f,{passive:true});f();b.onclick=()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
if(matchMedia('(hover:hover)').matches)document.addEventListener('pointermove',e=>{const t=e.target.closest&&e.target.closest('.cd,.rs-card,.exp-item');if(!t)return;const r=t.getBoundingClientRect();t.style.setProperty('--mx',(e.clientX-r.left)+'px');t.style.setProperty('--my',(e.clientY-r.top)+'px')},{passive:true});
document.documentElement.classList.add('ready')})();

(()=>{const b=document.getElementById('rs-pause');if(!b)return;
b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));b.textContent=on?'Play 3D':'Pause 3D';window.heroPaused=on};})();
