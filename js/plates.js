/* plates grid + detail modal */
(()=>{const GH='https://github.com/Royson-salis-18/',N2=v=>String(v).padStart(2,'0'),cols={map:'#3fc8a8',aris:'#54c27d',armor:'#ef5a6a',nutri:'#e3b341',saas:'#4f9cf5',resume:'#a58cf0',doc:'#3fc8a8',fund:'#e3b341',solo:'#ef5a6a',pie:'#54c27d'};
const PL=[
{k:'map',dom:'Observability · Research',t:'Microservice Mapper',tg:'React 19 · Three.js · Node.js · Python',
links:[['Mapper repository',GH+'profesional-ui-final-'],['Research harness',GH+'new-repo'],['ShopFlow bench',GH+'bench-1'],['LedgerLine bench',GH+'bench-2']],
more:'Real-time observability for Docker microservices. It connects over SSH, discovers the call graph from Compose files and live sockets, collects telemetry every five seconds and finds the root cause of a failure, with nothing installed on the application. The cascading-failure RCA research is this system: its model of normal, its random-walk ranker and its learned cascade probabilities. ShopFlow and LedgerLine are the two test benches built to score it.',
facts:[['Research','Co-authored paper on cascading-failure RCA, under review'],['Scored on','324 blind faults: 62 real, 84 live, 178 synthetic'],['Cost','0.37 ms per service, one core, no GPU'],['Test benches','ShopFlow (13 services) and LedgerLine (12), built for it'],['Honest','Gain over rules is not significant'],['Authors','Anish C, Dhanush K Murthy, K Bharath Parmar, Royson Salis']],
flow:[['Connect','SSH with a fixed command catalogue'],['Discover','Compose files and live sockets become a call graph'],['Collect','Eight signals per service, every 5 s'],['Detect','Rules, load-aware ML and container facts'],['Rank','Own versus explained deviation, random walk'],['Predict','Noisy-OR cascade with learned edge probabilities'],['Explain','Incident, cascade, runbook and next steps']],
ch:[{ty:'bars',t:'Time in alarm when only the load moves (%), from the paper',rows:[['Isolation Forest, organic',23],['Isolation Forest, steady',52],['Load-aware, organic',0],['Load-aware, steady',0]],max:60,c:['#ef5a6a','#ef5a6a','#3fc8a8','#3fc8a8']},{ty:'bars',t:'True cause named first, 62 real faults (%), from the paper',rows:[['Rules',63],['Severity ranking',68],['ML and Hybrid',71]],max:80,c:'#4f9cf5'},{ty:'div',t:'Ablation: change in caught-and-named, real benches (points), from the paper',rows:[['No docker-stop fact',-18],['No crash-loop fact',0],['No random walk',-3],['Two-sided features',-2],['Alarm at level 1',2]]},{ty:'bars',t:'Calibration error, lower is better, from the paper',rows:[['Fixed edge probability',.051],['Learned propagation',.033]],max:.06,fmt:3,c:['#ef5a6a','#3fc8a8']},{ty:'stats',rows:[['345','automated tests'],['15 / 15','security checks'],['5 s','refresh cycle']]}]},
{k:'aris',dom:'IoT · Agriculture',t:'ARIS',tg:'ESP32 · SIM7600X · RS485 · React · Android',u:'https://aris-dashboard-h6jz.onrender.com/#/system',lk:'Live dashboard',
more:'A real-time agriculture sensor system. A weatherproof field node reads soil, nutrient, water and air probes over RS485 and analog buses, streams telemetry via a SIM7600X 4G/GSM modem to a live web dashboard, and an Android app (ARIS by Sylvedha) carries the same system into the field.',
facts:[['Showcase','Stall at Bengaluru Tech Summit 2026, sponsored by IIIT Bangalore'],['Field node','Two ESP32-WROOM boards: SENS ESP for probe acquisition, GSM ESP for uplink'],['Power','12 V DC input stepped down to 5.1 V via buck converter; optional solar PV'],['Probes','Soil 4-in-1 (temp, moisture, EC, pH), NPK, pH glass electrode, DS18B20, DHT22'],['Protocol','Dual RS485 Modbus RTU bridges + UART bridge between SENS & GSM ESP32'],['Telemetry','Continuous field sampling with live Render web dashboard'],['Clients','Browser dashboard + ARIS by Sylvedha Android app']],
leg:['SENS ESP · ESP32-WROOM','GSM ESP · ESP32-WROOM','12 V to 5.1 V buck converter','Soil 4-in-1 · temp, moisture, EC, pH','NPK probe · N, P, K','pH glass electrode','DS18B20 · water temperature','DHT22 · air temperature and humidity'],
flow:[['Sense','Soil, NPK, pH, water and air probes take readings'],['Acquire','SENS ESP32 polls RS485 & analog channels'],['Uplink','GSM ESP32 transmits over SIM7600X modem'],['Dashboard','Live web telemetry & hardware schematic view'],['Android app','ARIS by Sylvedha takes it to the field']],ch:[{ty:'signal',t:'Soil, water & air sensor channels',note:'Illustrative normalized trends, not live readings. EC is measured; salinity is an estimate, not a separate probe.',series:[['Nitrogen','#54c27d','wave'],['Phosphorus','#4f9cf5','wave'],['Potassium','#e3b341','wave'],['Moisture','#3fc8a8','wave'],['pH','#a58cf0','wave'],['Soil temperature','#f59a45','wave'],['EC (salinity proxy)','#ff5a36','wave'],['Water temperature','#d8eaff','wave'],['Air temperature','#ee8e75','wave'],['Air humidity','#8fbbd1','wave']]},{ty:'stats',rows:[['5','probe modules'],['2','ESP32 MCUs'],['SIM7600X','4G/GSM uplink']]}]},
{k:'armor',dom:'Safety · Offline-first',t:'ARMOR',tg:'Kotlin · Jetpack Compose · Room · Firebase',u:GH+'Armour',lk:'Repository',
more:'A safety app for motorcycle group rides that needs no internet. It watches the phone’s sensors, notices separation or a crash and escalates by fixed rules and timers until help is alerted. No learned model ever decides an emergency.',
facts:[['Crash','A hard impact starts a 30 s countdown'],['Offline','SOS goes out by SMS with a map link'],['Core logic','Pure Kotlin, 100 tests'],['Stack','Jetpack Compose, Room, Firebase']],
flow:[['Ride starts','Group radar tracks every rider'],['Separation or impact','Sensors flag a gap or a hard hit'],['Are you OK?','The rider gets a prompt'],['30 s countdown','Cancel it, or it escalates'],['SOS','SMS with a map link goes to contacts']],ch:[{ty:'signal',t:'Ride safety signal preview',note:'Illustrative sensor traces—not recorded ride data. Escalation uses fixed rules; SOS can send by SMS without internet.',series:[['Rider separation','#4f9cf5','wave'],['Impact sensor','#ef5a6a','impact'],['SOS countdown','#e3b341','countdown']]},{ty:'count'}]},
{k:'nutri',dom:'AgriTech · Full-stack',t:'NutriTech',tg:'React · Flask · Streamlit · MySQL · ESP32',
links:[['Live dashboard','https://nutritech-dashboard-ef8h.onrender.com/'],['Repository',GH+'experiments-rpi']],
more:'An agricultural management platform under Sylvedha LLP that monitors soil health, manages plant experiments, recommends suitable crops and fertilizer, predicts yield, and gives farmers practical next steps for healthier soil and a better harvest. Presented at the NAIN Innovation Conclave, IIIT Bangalore.',
facts:[['Grant','₹4 Lakhs funding approved under NAIN 2.0 (KITS, Govt. of Karnataka)'],['Showcase','Presented at NAIN Innovation Conclave, IIIT Bangalore (under Sylvedha LLP)'],['Frontend','React, Vite, Tailwind'],['API','Flask'],['Data','Supabase'],['ML service','Flask with scikit-learn']],
flow:[['Capture','Soil, crop and field data come in'],['Assess','Readings inform crop and nutrient needs'],['Forecast','Estimate yield from the available field data'],['Advise','Recommend fertilizer and soil-health actions'],['Act','Farmers get practical next steps in the dashboard']],ch:[]},
{k:'saas',dom:'Platform',t:'SaaS Suite',tg:'Node.js · SQLite · Billing',u:GH+'Saas',lk:'Repository',
more:'A suite of small B2B products on one zero-dependency Node 22 platform: accounts, sessions and CSRF protection, plan limits, Stripe and Razorpay billing, email, scheduled jobs and SQLite.',
facts:[['Apps','LeadRevive, DunningDesk, PingPulse, QuoteForge and more'],['Runtime','Node 22, no runtime dependencies'],['Status','Payments and email tested with mocks']],
flow:[['Request','HTTP into the shared platform'],['Auth','Sessions and CSRF protection'],['Limits','Plan limits per account'],['App logic','One of the small B2B apps'],['Side effects','Billing, email and scheduled jobs'],['Storage','SQLite']],ch:[{ty:'stats',rows:[['165','tests passing'],['0','runtime dependencies']]}]},
{k:'resume',dom:'Python · Explainable AI',t:'Resume Checker',tg:'Python · pdfplumber · RapidFuzz · SQLite · Flask',priv:'Private repository',
more:'Reads resumes from local folders or Google Drive, matches each one to its application-form record and ranks candidates against a job’s requirements. Every score is explainable, and uncertain matches go to a human.',
facts:[['Matching','Exact email, then fuzzy name, then timestamp as a last resort'],['Scoring','0 to 100, with a score for each criterion'],['Cache','Parsed resumes cached by content hash in SQLite'],['Honest','A regex and keyword parser, not a claim of deep NLP']],
flow:[['Ingest','Local folders or Google Drive'],['Extract','Text and details from each PDF'],['Match','Resume to application-form record'],['Require','Job-specific requirements'],['Score','0 to 100 with a criterion breakdown'],['Shortlist','Ranked list, exported']],ch:[]},
{k:'doc',dom:'Local AI',t:'DocChat',tg:'Python · Streamlit · Ollama',u:GH+'docchat',lk:'Repository',
more:'Ask questions about your PDFs using local language models through Ollama. Nothing leaves your machine.',
facts:[['Retrieval','Chunked semantic search'],['Models','Local, via Ollama'],['UI','Streamlit'],['Privacy','No external APIs']],
flow:[['Upload','Drop in a PDF'],['Chunk','Text is split into passages'],['Retrieve','The relevant passages are found'],['Local model','Ollama writes the answer'],['Answer','Shown in Streamlit, on your machine']],ch:[]},
{k:'fund',dom:'Web app',t:'MITE Fundraiser',tg:'React · Express · MongoDB · JWT',u:GH+'Fundraiser_for_mite',lk:'Repository',
more:'A fundraising app for MITE where students pay for college events by UPI and admins confirm each payment.',
facts:[['Student','Browse events, cart, pay by UPI'],['Proof','UTR number and screenshot'],['Admin','Reviews and confirms payments'],['Stack','React, Express, MongoDB, JWT']],
flow:[['Browse','Events and a cart'],['Pay','A UPI payment'],['Prove','Submit the UTR and a screenshot'],['Review','An admin checks the payment'],['Confirm','The student’s status updates']],ch:[]},
{k:'solo',dom:'Gamified self-development',t:'Solo Leveling',tg:'React · TypeScript · Supabase · Flask · Flutter',
links:[['Live app','https://solo-leveling-vl1u.onrender.com/'],['Repository',GH+'Solo-Leveling-self-development']],
more:'A family of habit and to-do apps with levels and power ratings, built as a Python Flask app, a TypeScript version and a Flutter app called Arise.',
facts:[['Levels','5 tasks per level'],['Ranks','E up to S'],['Builds','Flask, TypeScript, Flutter'],['Look','Cyberpunk neon grid']],
flow:[['Add tasks','A list for each level'],['Complete','Finish five to clear a level'],['Level up','The power rating rises'],['Rank','Climb from E towards S']],ch:[]},
{k:'pie',dom:'AgriTech · Controlled Environment',t:'PIE-auto',tg:'ESP32 · Climate Control · Encrypted Cloud · A-RIS',
links:[['Setup video','https://sylvedha.com/images/nutritech/nutritech_setup_video.mp4'],['Sylvedha LLP','https://sylvedha.com']],
more:'Sylvedha’s smart agriculture initiative combining hardware integration, automated climate control, and encrypted cloud analytics for controlled plant growth experiments. PIE-auto creates a controlled environment while A-RIS captures every variable, producing a proprietary training dataset for agricultural AI.',
facts:[['Initiative','Sylvedha LLP smart agriculture & dataset pipeline'],['Controlled Env','Automated climate control for plant growth experiments'],['Validation','A-RIS hardware captures and validates every variable'],['Cloud & Sync','Encrypted cloud analytics & structured dataset generation']],
flow:[['Climate Control','PIE-auto regulates temp, humidity, and light'],['Growth Trials','Controlled plant growth experiments run continuously'],['A-RIS Capture','A-RIS hardware logs and validates every sensor variable'],['Encrypted Sync','Telemetry syncs securely to cloud analytics'],['AI Dataset','Produces clean, proprietary agricultural training data']],ch:[]}];
const CO={
map:[['Collector: SSH, nothing installed on the host',28,34,19],['Service container, one node of the call graph',140,40,19],['Highlighted root cause',112,104,30],['Learned call-graph edge',36,66,6]],
aris:[['SENS ESP · ESP32-WROOM',72,54,44],['GSM ESP · ESP32-WROOM',114,54,44],['12V to 5.1V Buck Converter',24,30,36],['Soil 4-in-1 · temp, moisture, EC, pH',28,136,12],['NPK probe · N, P, K',64,136,12],['pH glass electrode',108,136,10],['DS18B20 · water temperature',134,136,10],['DHT22 · air T / RH',156,30,32]],
armor:[['A rider’s phone in the group',40,44,15],['Group boundary ring',137,85,5],['Rider being checked on',85,85,19],['Separated rider',84,134,15]],
nutri:[['Soil probe',30,40,44],['Field node reading the probes',17,123,28],['Flask API and ML service',80,74,68],['Second probe',70,92,56]],
saas:[['One of the apps',65,65,97],['Plan limits and billing',0,130,81],['Accounts, sessions, CSRF',130,0,45],['SQLite storage',130,130,9]],
resume:[['Resume PDFs',28,50,25],['Exact email, fuzzy name, timestamp',77,59,11],['Top-ranked candidate',132,23,15],['Explainable 0 to 100 score',124,75,15]],
doc:[['PDF pages',30,48,25],['Text chunks',70,38,13],['Local model, Ollama',128,54,39]],
fund:[['Student pays by UPI',24,52,19],['UTR and screenshot proof',83,52,10],['Admin review panel',132,55,47]],
solo:[['Level 1, rank E',12,40,12],['Climbing the levels',70,40,36],['Top rank',132,40,72]],
pie:[['Controlled growth chamber',85,60,40],['Automated climate control',24,60,30],['A-RIS hardware validation',146,60,26],['Encrypted cloud analytics',85,60,92]]};
const XT={map:[['Gateway service, entry of the call graph',85,20,13],['Database service, last hop of the cascade',44,98,13]],
aris:[['Optional solar PV array',135,-2,66],['RS485 bridges between ESP and probes',55,24,34]],
armor:[['Riders tracked inside the group ring',132,60,10],['Escalation rings: warn, check, SOS',85,85,5]],
nutri:[['Second field node',150,12,28],['Data path from probes to the ML service',110,66,60]],
saas:[['Stripe and Razorpay billing, tested with mocks',65,0,40]],
resume:[['Parsed-resume cache keyed by content hash',10,24,23],['Shortlist exported for the recruiter',112,66,10]],
doc:[['Chunks matched to the question',76,50,9],['No network calls, all on-device',108,34,40]],
fund:[['Cart of college events',68,42,10],['Payment status updated after admin review',136,70,42]],
solo:[['Five tasks clear one level',36,40,24],['Power rating rises per level',108,40,60]]};
Object.keys(XT).forEach(k=>CO[k]=CO[k].concat(XT[k]));
PL.forEach(p=>{if(CO[p.k])p.co=CO[p.k]});
const SC={
map(g){OX=250;OY=50;box(g,0,0,0,170,170,6);const n=[[28,34],[85,20],[140,40],[44,98],[112,104],[84,148]],e=[[0,1],[1,2],[0,3],[1,4],[2,4],[3,5],[4,5]];
e.forEach(([a,b])=>ln(g,[...n[a],6],[...n[b],6],'s d'));n.forEach(([x,y],i)=>box(g,x-8,y-8,6,16,16,i==4?24:13,i==4?'a':''));
const[rx,ry]=X(112,104,30);el(g,'ellipse',{cx:rx,cy:ry,rx:16,ry:9,class:'a ring'});[[0,1],[1,4],[3,5],[5,4]].forEach(([a,b],i)=>D2(g,[...n[a],13],[...n[b],13],2+i*.4,i*.5));
dim(g,[0,170,0],[170,170,0],'170');dim(g,[170,0,0],[170,170,0],'170',[14,0,0])},
aris(g){OX=220;OY=118;
// 3D Isometric Field Enclosure Cutaway
box(g,0,0,18,166,86,28);
// Inner PCB carrier & 12V->5.1V Buck Converter
box(g,8,12,24,32,28,14);ell(g,22,26,38,7,'s');
// RS485-1 & RS485-2 Bridges
box(g,46,12,24,18,16,10);box(g,46,34,24,18,16,10);
// SENS ESP32 & GSM ESP32 with RF shields
box(g,70,18,24,26,46,18,'a');box(g,74,24,42,18,20,4);
box(g,106,18,24,26,46,18,'a');box(g,110,24,42,18,20,4);
// SIM7600X HAT + Vertical SMA Antenna Mast
box(g,138,16,24,22,42,20);ln(g,[149,26,44],[149,26,88],'a');ell(g,149,26,88,6,'s d');
// Angled 3D Solar PV Array on Struts
ln(g,[118,6,46],[118,6,68],'s');ln(g,[152,6,46],[152,6,68],'s');
pa(g,[[106,-18,74],[164,-18,74],[164,14,62],[106,14,62]],'f');
[120,135,150].forEach(x=>ln(g,[x,-18,74],[x,14,62],'s'));
ln(g,[106,-2,68],[164,-2,68],'s');
// DHT22 Air Sensor Pod
box(g,150,24,24,14,14,12);ln(g,[138,32,30],[150,32,30],'s');
// 3D Soil & Water Cutaway Tank below enclosure
box(g,16,112,-14,132,46,24,'s');
// 4 Field Probes dropping in 3D from enclosure into soil/water
[[28,136,12],[64,136,12],[108,136,10],[134,136,10]].forEach(([px,py,h],idx)=>{
  ln(g,[px,86,24],[px,py,24],'s d');
  box(g,px-5,py-5,24-h,10,10,h+4,idx===0?'a':'');
  ln(g,[px,py,24-h],[px,py,-8],'s');
});
// Live 3D Telemetry Signal Packets
D2(g,[55,20,29],[70,28,33],1.1,0);D2(g,[96,40,33],[106,40,33],1.0,.3);D2(g,[132,38,33],[149,26,44],1.2,.6);
D2(g,[28,86,24],[28,136,20],1.6,.2);D2(g,[64,86,24],[64,136,20],1.8,.5);
dim(g,[0,86,18],[166,86,18],'166');dim(g,[166,0,18],[166,86,18],'86',[14,0,0])},
armor(g){OX=250;OY=50;box(g,0,0,0,170,170,5);ell(g,85,85,5,28,'s');ell(g,85,85,5,52,'s d m');ell(g,85,85,5,76,'s');
const r=[[40,44],[132,60],[84,134]];r.forEach(([x,y])=>box(g,x-6,y-6,5,12,12,10));[[0,1],[1,2],[2,0]].forEach(([a,b],i)=>{ln(g,[...r[a],5],[...r[b],5],'s d m');D2(g,[...r[a],10],[...r[b],10],2.4,i*.6)});
box(g,78,78,5,14,14,14,'a');const[rx,ry]=X(85,85,19);el(g,'ellipse',{cx:rx,cy:ry,rx:14,ry:8,class:'a ring'});dim(g,[0,170,0],[170,170,0],'170')},
nutri(g){OX=250;OY=75;box(g,0,0,0,170,150,10);[[30,40,34],[70,92,46],[112,40,28],[136,106,40]].forEach(([x,y,h])=>{ln(g,[x,y,10],[x,y,10+h],'');ell(g,x,y,10+h,6,'a')});
box(g,12,118,10,10,10,18);box(g,150,12,10,10,10,18);box(g,62,56,52,36,36,16,'a');ln(g,[17,123,28],[62,74,60],'s d');ln(g,[155,17,28],[112,56,60],'s d');D2(g,[17,123,28],[62,74,60],1.8);D2(g,[155,17,28],[112,56,60],2.2,.5);dim(g,[0,150,0],[170,150,0],'170')},
saas(g){OX=250;OY=110;[0,36,72].forEach(z=>box(g,0,0,z,130,130,9));[[130,130],[130,0],[0,130]].forEach(([x,y])=>{ln(g,[x,y,9],[x,y,36],'s d');ln(g,[x,y,45],[x,y,72],'s d')});
box(g,45,45,81,40,40,16,'a');dim(g,[0,130,0],[130,130,0],'130');dim(g,[130,130,0],[130,130,97],'97',[16,0,0])},
resume(g){OX=250;OY=70;box(g,0,0,0,170,120,5);[0,6,12,18].forEach(z=>box(g,10,24,5+z,36,52,3,z==18?'a':''));
[16,46,76].forEach((y,i)=>{box(g,64,y,5,26,18,6);ln(g,[46,50,16],[64,y+9,11],'s d');D2(g,[46,50,16],[64,y+9,11],1.6,i*.4)});
for(let i=0;i<4;i++){box(g,112,14+i*26,5,40-i*8,18,10,i==0?'a':'');ln(g,[90,26+i*26>76?76:56,11],[112,23+i*26,10],'s d')}D2(g,[90,56,11],[112,23,10],1.8,.2);dim(g,[0,120,0],[170,120,0],'explainable score')},
doc(g){OX=250;OY=70;box(g,0,0,0,170,120,5);[0,6,12].forEach(z=>box(g,10,20,5+z,40,56,4));for(let i=0;i<4;i++)box(g,64,14+i*24,5,12,12,8);box(g,108,34,5,40,40,34,'a');
for(let i=0;i<4;i++){ln(g,[76,20+i*24,9],[108,54,9],'s d');D2(g,[76,20+i*24,9],[108,54,9],1.6,i*.35)}ln(g,[50,48,10],[64,48,10],'s d');dim(g,[0,120,0],[170,120,0],'local only')},
fund(g){OX=250;OY=65;box(g,0,0,0,170,110,5);box(g,12,40,5,24,24,14);box(g,68,42,5,30,20,5);box(g,128,18,5,8,74,42,'a');for(let i=0;i<4;i++)ln(g,[136,28+i*16,10],[136,28+i*16,18+(i%2)*10]);
ln(g,[36,52,10],[68,52,10],'s d');ln(g,[98,52,10],[128,52,10],'s d');D2(g,[36,52,10],[68,52,10],1.2);D2(g,[98,52,10],[128,52,10],1.2,.5);const[tx,ty]=X(83,52,18);el(g,'text',{x:tx,y:ty,class:'dm','text-anchor':'middle'},'UPI + UTR');dim(g,[0,110,0],[170,110,0],'170')},
solo(g){OX=170;OY=135;for(let i=0;i<6;i++)box(g,i*24,0,0,24,80,12*(i+1),i==5?'a':'');ln(g,[132,40,72],[132,40,104],'');pa(g,[[132,40,104],[148,40,98],[132,40,92]],'a');
D2(g,[10,40,12],[130,40,72],3);dim(g,[0,80,0],[144,80,0],'144');dim(g,[144,0,0],[144,0,72],'72',[16,0,0])},
pie(g){OX=250;OY=65;box(g,36,20,0,98,80,48);box(g,12,34,0,20,52,32,'a');box(g,138,34,0,24,52,26);box(g,60,36,68,50,48,18,'a');ln(g,[22,60,32],[36,60,32],'s d');ln(g,[134,60,26],[138,60,26],'s d');ln(g,[150,60,26],[150,60,77],'s d');ln(g,[150,60,77],[110,60,77],'s d');D2(g,[22,60,32],[85,60,77],2);dim(g,[36,100,0],[134,100,0],'PIE-AUTO')}};

const decor=(sv,p)=>{const g=el(sv,'g',{class:'dec'});let t='';for(let i=1;i<20;i++){const v=8+i*24.2;t+='M'+v+' 8v5M'+v+' 332v-5'}for(let i=1;i<13;i++){const v=8+i*24.9;t+='M8 '+v+'h5M492 '+v+'h-5'}
el(g,'path',{d:'M8 8H492V332H8ZM322 304H492M322 304V332M400 304V332'+t,class:'fr2'});el(g,'text',{x:330,y:321,class:'dm',style:'font-size:8px'},'PLATE '+p.no+'/'+N2(PL.length));el(g,'text',{x:408,y:321,class:'dm',style:'font-size:8px'},'SCALE 1:1');el(g,'text',{x:16,y:26,class:'dm',style:'font-size:8px'},(p.t+' · '+p.dom).toUpperCase());el(g,'text',{x:16,y:321,class:'dm',style:'font-size:7px'},('STACK: '+p.tg).slice(0,64));
if(!p.co)return;const cs=[];p.co.forEach((c,i)=>{const[px,py]=X(c[1],c[2],c[3]);let dx=px-250,dy=py-150,l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;let cx=px+dx*46,cy=py+dy*46;
for(let k=0;k<8;k++){let hit=false;for(const q of cs)if(Math.hypot(q[0]-cx,q[1]-cy)<22){hit=true;cx+=-dy*20;cy+=dx*20;break}if(!hit)break}
cx=clamp(cx,26,474);cy=clamp(cy,26,288);cs.push([cx,cy]);const a=Math.atan2(py-cy,px-cx);
el(g,'path',{d:'M'+(cx+Math.cos(a)*9).toFixed(1)+' '+(cy+Math.sin(a)*9).toFixed(1)+'L'+px.toFixed(1)+' '+py.toFixed(1),class:'a ld'});el(g,'circle',{cx:px,cy:py,r:2.2,class:'af'});el(g,'circle',{cx,cy,r:9,class:'cb'});el(g,'text',{x:cx,y:cy+3.5,'text-anchor':'middle',class:'cn2'},i+1)})};
const legend=p=>{const L=p.co?p.co.map(c=>c[0]):(p.leg||[]);return L.length?'<ol class="co mono">'+L.map((t,i)=>'<li><i>'+(i+1)+'</i>'+t+'</li>').join('')+'</ol>':''};
const RL={map:'Designed the collector, ranker and cascade model; co-authored the paper.',aris:'Lead engineer across node firmware, live dashboard and Android app.',armor:'Built the offline Kotlin safety core and its 100 tests.',nutri:'Technical lead: architecture, hardware vendors, API and ML service.',saas:'Built the shared zero-dependency platform and its small B2B apps.',resume:'Built the parser, matcher and explainable scorer.',doc:'Built the chunking, retrieval and local-model pipeline.',fund:'Built the student, payment-proof and admin flows.',solo:'Built the same idea three ways: Flask, TypeScript, Flutter.',pie:'Architected controlled-environment automation, A-RIS validation, and encrypted cloud sync.'};
const grid=$('#grid')[0],md=$('#md')[0],mp=$('#mp')[0],SP=['c4','c4 o1','c4 o2','c4','c4 o1','c4 o2','c4','c4 o1','c4 o2','c4'];let opener=null,timers=[],arisRaf=0;
PL.forEach((p,i)=>{p.no=N2(i+1);const a=document.createElement('article');a.className='cd rv '+SP[i];a.style.setProperty('--ac',cols[p.k]);a.tabIndex=0;a.setAttribute('role','button');a.setAttribute('aria-label','Open '+p.t);
const extUrl=p.u||(p.links&&p.links[0]?p.links[0][1]:null);
const extLabel=p.lk||(p.links&&p.links[0]?'Repo ↗':'');
const proof=p.facts&&p.facts[0]?p.facts[0][0]+': '+p.facts[0][1]:'';
a.innerHTML='<div class="cd__art"><span class="mono fg">FIG.'+p.no+'</span><svg class="art" viewBox="0 0 500 340" role="img" aria-label="'+p.t+' blueprint"></svg><span class="mono op">Inspect plate ↗</span></div><div class="cd__cap"><div class="cd__top"><div><p class="mono mut">'+p.dom+'</p><h3 data-t="'+p.t+'">'+p.t+'</h3></div>'+(extUrl?'<a class="cd__ext mono" href="'+extUrl+'" target="_blank" rel="noopener" onclick="event.stopPropagation()">'+(extLabel.includes('↗')?extLabel:extLabel+' ↗')+'</a>':'<span class="mono mut">'+(p.priv||'Private')+'</span>')+'</div><p class="cd__desc">'+p.more.split('. ').slice(0,2).join('. ').replace(/\.$/,'')+'.</p><p class="cd__role"><b>My role</b>'+(RL[p.k]||'')+'</p>'+(proof?'<p class="cd__proof mono"><b>'+p.facts[0][0]+':</b> '+p.facts[0][1]+'</p>':'')+'<p class="mono tg">'+p.tg+'</p></div>';
grid.appendChild(a);const sv=a.querySelector('svg'),cvs=document.createElement('canvas');cvs.className='art xc';sv.replaceWith(cvs);const xv=XR.view(cvs,XR.M[p.k](),{acc:cols[p.k],spin:.16,dpr:1.5,glow:.3});
new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?xv.start():xv.stop()),{rootMargin:'120px'}).observe(cvs);
a.addEventListener('mouseenter',()=>xv.explode(1));a.addEventListener('mouseleave',()=>xv.explode(0));a.addEventListener('focus',()=>xv.explode(1));a.addEventListener('blur',()=>xv.explode(0));
a.addEventListener('click',()=>open(i));a.addEventListener('keydown',e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();open(i)}});
new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){sv.classList.add('go');scr(a.querySelector('h3'));o.disconnect()}},{threshold:.2}).observe(a)});
const bars=d=>'<div class="gr"><p class="mono mut">'+d.t+'</p>'+d.rows.map((r,i)=>'<div class="br2"><span>'+r[0]+'</span><div class="tr2"><i style="--w:'+(r[1]/d.max*100).toFixed(1)+'%;background:'+(Array.isArray(d.c)?d.c[i]:d.c)+'"></i></div><b class="mono">'+(d.fmt?r[1].toFixed(d.fmt):r[1])+'</b></div>').join('')+'</div>';
const dv=d=>'<div class="gr"><p class="mono mut">'+d.t+'</p>'+d.rows.map(r=>{const v=r[1],w=Math.abs(v)/24*100;return '<div class="br2"><span>'+r[0]+'</span><div class="tr2 dv"><i style="--w:'+w.toFixed(1)+'%;left:'+(v<0?75-w:75).toFixed(1)+'%;background:'+(v<0?'#f59a45':'#54c27d')+'"></i></div><b class="mono">'+(v>0?'+':'')+v+'</b></div>'}).join('')+'</div>';
const stats=d=>'<div class="gr"><div class="stt">'+d.rows.map(r=>'<div><b>'+r[0]+'</b><small>'+r[1]+'</small></div>').join('')+'</div></div>';
const signalChart=d=>'<div class="gr signal-chart"><p class="mono mut">'+d.t+'</p><ul class="signal-legend">'+d.series.map(s=>'<li><i style="--series-color:'+s[1]+'"></i><span>'+s[0]+'</span></li>').join('')+'</ul><svg class="sim signal-plot" viewBox="0 0 400 150" preserveAspectRatio="none" role="img" aria-label="'+d.note+'"><g class="signal-grid"><path d="M0 25H400M0 55H400M0 85H400M0 115H400M0 145H400M50 0V150M100 0V150M150 0V150M200 0V150M250 0V150M300 0V150M350 0V150"/></g>'+d.series.map(s=>'<path data-signal="'+s[2]+'" style="--series-color:'+s[1]+'"/>').join('')+'</svg><p class="signal-note">'+d.note+'</p></div>';
const countdown=()=>'<div class="gr cdw"><p class="mono mut">The 30 s rule: cancel it, or the SOS goes out</p><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="46"/><circle id="cdr" cx="60" cy="60" r="46" style="stroke-dasharray:289"/><text id="cdn" x="60" y="68" text-anchor="middle">30</text></svg></div>';
const chart=d=>d.ty=='bars'?bars(d):d.ty=='div'?dv(d):d.ty=='stats'?stats(d):d.ty=='signal'?signalChart(d):countdown();
const signalPath=(index,kind,time)=>{const count=50,phase=index*.83;return Array.from({length:count+1},(_,i)=>{const x=i/count*400,p=i/count;let y=76+Math.sin(i*.22+phase+time*(.45+index*.025))*15+Math.sin(i*.43+phase*.6-time*.3)*5;if(kind=='impact')y-=42*Math.exp(-Math.pow((p-.58)/.055,2));if(kind=='countdown')y=31+p*83+Math.sin(i*.18+time)*2;return(i?'L':'M')+x.toFixed(1)+' '+Math.max(9,Math.min(143,y)).toFixed(1)}).join('')};
let xv=null;
const mountXR=p=>{const c=document.getElementById('aris-3d'),M=XR.M[p.k](),ol=document.getElementById('xl'),xb=document.getElementById('xb');let ex=0;
ol.innerHTML=M.parts.map((q,i)=>'<li tabindex="0" data-i="'+i+'"><i>'+(i+1)+'</i>'+q.n+'</li>').join('');
const hl=i=>{xv.hl(i);[...ol.children].forEach((l,k)=>l.classList.toggle('on',k===i))};
xv=XR.view(c,M,{acc:cols[p.k],glow:.4,interactive:true,tags:true,spin:.1,onPick:i=>hl(i)});
ol.addEventListener('mouseover',e=>{const l=e.target.closest('li');if(l)hl(+l.dataset.i)});ol.addEventListener('mouseleave',()=>hl(-1));ol.addEventListener('focusin',e=>{const l=e.target.closest('li');if(l)hl(+l.dataset.i)});
xb.onclick=()=>{ex=ex?0:1;xv.explode(ex);xb.classList.toggle('on',!!ex);xb.textContent=ex?'Assemble':'Explode view'};xv.start()};
const open=i=>{const p=PL[i],C=innerWidth<700?2:Math.min(p.flow.length,innerWidth<1100?3:5);opener=document.activeElement;mp.style.setProperty('--ac',cols[p.k]);
mp.innerHTML='<button class="mx hb" type="button">Close ✕</button><p class="mono mut">Plate '+p.no+' / '+N2(PL.length)+' — '+p.dom+'</p><h2>'+p.t+'</h2><div class="mb"><div class="mfig"><div class="ma">'+(true?'<canvas id="aris-3d" style="width:100%;aspect-ratio:500/340;display:block;cursor:grab"></canvas><div class="mono rd">FIG.'+p.no+' · 3D X-RAY CAD · DRAG TO ROTATE · TAP A NUMBER</div><button type="button" class="xb mono" id="xb">Explode view</button>':'<svg class="art" viewBox="0 0 500 340"></svg><div class="mono rd">FIG.'+p.no+' · SCALE 1:1</div>')+'</div><ol class="co mono" id="xl"></ol></div><div class="mt"><p class="d">'+p.more+'</p><dl>'+p.facts.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl><p class="mono tg">'+p.tg+'</p><div class="lk">'+(p.links||(p.u?[[p.lk,p.u]]:[])).map(([a,b])=>'<a class="btn mono" href="'+b+'" target="_blank" rel="noopener">'+a+' ↗</a>').join('')+(p.priv?'<span class="mono mut">'+p.priv+'</span>':'')+'</div></div></div><h4 class="mono">Flowchart</h4><ol class="fl" style="--n:'+C+'">'+p.flow.map(([t,d],j)=>'<li class="'+((j+1)%C==0||j==p.flow.length-1?'end':'')+'" style="--d:'+(j*.09)+'s"><i class="mono">'+N2(j+1)+'</i><b>'+t+'</b><small>'+d+'</small></li>').join('')+'</ol>'+(p.ch.length?'<h4 class="mono">Graphs</h4><div class="gs">'+p.ch.map(chart).join('')+'</div>':'<p class="mono mut nog">No measured data for this one yet, so no graphs.</p>');
if(XR.M[p.k]){mountXR(p)}else if(p.k==='aris'){const c3=document.getElementById('aris-3d'),g3=c3.getContext('2d'),T=Math.PI*2,wh=a=>`rgba(245,245,242,${Math.min(1,Math.max(0,a)).toFixed(3)})`,grn=a=>`rgba(84,194,125,${Math.min(1,Math.max(0,a)).toFixed(3)})`;
const dpr=Math.min(2,devicePixelRatio||1),b=c3.getBoundingClientRect();c3.width=(b.width||460)*dpr;c3.height=(b.height||312)*dpr;g3.setTransform(dpr,0,0,dpr,0,0);
const W=b.width||460,H=b.height||312,sg=(a,b)=>[...a,...b],bx=(cx,cy,cz,w,h,d)=>{const P=[];for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])P.push([cx+x*w/2,cy+y*h/2,cz+z*d/2]);return[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]].map(([a,b])=>sg(P[a],P[b]))};
const cy=(cx,cy,cz,r,h,n)=>{const o=[];for(let i=0;i<n;i++){const a=i/n*T,a2=(i+1)/n*T,x1=cx+Math.cos(a)*r,z1=cz+Math.sin(a)*r,x2=cx+Math.cos(a2)*r,z2=cz+Math.sin(a2)*r;o.push([x1,cy-h/2,z1,x2,cy-h/2,z2],[x1,cy+h/2,z1,x2,cy+h/2,z2]);if(i%2===0)o.push([x1,cy-h/2,z1,x1,cy+h/2,z1])}return o};
const base=[...bx(0,0,0,2.8,.12,1.8),...bx(1.05,.15,-.15,.5,.18,.55),...cy(1.18,.58,-.15,.035,.72,8),...cy(-1.08,.18,-.45,.14,.12,12),...bx(-1.08,.12,.35,.48,.1,.45),...bx(.6,.78,-.95,1.2,.04,.8)];
const esp=[...bx(-.5,.14,.1,.7,.16,.6),...bx(.35,.14,.1,.7,.16,.6)];
for(let i=0;i<4;i++){const px=-.95+i*.62;esp.push([px,0,.9,px,0,1.25],...cy(px,-.35,1.35,.09,.65,10))}
let yaw=.65,pit=.46,drag=false,lx=0,ly=0;
c3.onpointerdown=e=>{drag=true;lx=e.clientX;ly=e.clientY;c3.setPointerCapture(e.pointerId)};
c3.onpointermove=e=>{if(drag){yaw+=(e.clientX-lx)*.01;pit=Math.max(-.4,Math.min(.9,pit+(e.clientY-ly)*.008));lx=e.clientX;ly=e.clientY}};
c3.onpointerup=()=>drag=false;
const drawL=(L,cf)=>{const fp=new Path2D(),bp=new Path2D();L.forEach(s=>{const A=pr(s[0],s[1],s[2]),B=pr(s[3],s[4],s[5]),pth=A[2]+B[2]>0?fp:bp;pth.moveTo(A[0],A[1]);pth.lineTo(B[0],B[1])});g3.lineWidth=.8;g3.strokeStyle=cf(.24);g3.stroke(bp);g3.lineWidth=4;g3.strokeStyle=cf(.12);g3.stroke(fp);g3.lineWidth=1.2;g3.strokeStyle=cf(.95);g3.stroke(fp)};
const pr=(x,y,z)=>{const c=Math.cos(yaw),s=Math.sin(yaw),x1=x*c+z*s,z1=-x*s+z*c,cp=Math.cos(pit),sp=Math.sin(pit),y2=y*cp-z1*sp,z2=y*sp+z1*cp,k=7/(7-z2);return[cx+x1*U*k,cy0-y2*U*k,z2]};
let U=Math.min(W,H)*.22,cx=W*.5,cy0=H*.54;
const loop=ms=>{arisRaf=requestAnimationFrame(loop);if(!drag)yaw+=.005;g3.clearRect(0,0,W,H);drawL(base,wh);drawL(esp,grn)};
arisRaf=requestAnimationFrame(loop);
}else{const sv=$('.ma svg',mp)[0];SC[p.k](sv);decor(sv,p);sv.classList.add('go');}
const signals=$('.signal-plot',mp);if(signals.length){const paths=$('path[data-signal]',mp);let t=0;const step=()=>{t+=.16;paths.forEach((path,i)=>path.setAttribute('d',signalPath(i,path.dataset.signal,t)))};step();timers.push(setInterval(step,120))}
const cdn=$('#cdn',mp)[0],cdr=$('#cdr',mp)[0];if(cdn){let s=30;const step=()=>{cdn.textContent=String(Math.ceil(s)).padStart(2,'0');cdr.style.strokeDashoffset=(289*(1-s/30)).toFixed(1);s-=.1;if(s<=0)s=30};step();timers.push(setInterval(step,100))}
md.hidden=false;md.scrollTop=0;mp.scrollTop=0;document.body.classList.add('lock');requestAnimationFrame(()=>requestAnimationFrame(()=>md.classList.add('on')));$('.mx',mp)[0].focus()};
const close=()=>{if(xv){xv.destroy();xv=null}md.classList.remove('on');document.body.classList.remove('lock');timers.forEach(clearInterval);timers=[];if(arisRaf){cancelAnimationFrame(arisRaf);arisRaf=0}setTimeout(()=>{md.hidden=true},300);if(opener&&opener.focus)opener.focus()};
md.addEventListener('click',e=>{if(e.target==md)close()});mp.addEventListener('click',e=>{if(e.target.closest('.mx'))close()});
addEventListener('keydown',e=>{if(e.key=='Escape'&&!md.hidden&&document.getElementById('cmd').hidden)close()});
window.openCard=open})();
