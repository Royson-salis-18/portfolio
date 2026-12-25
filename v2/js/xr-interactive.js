/* xr-interactive.js: loads after script.js. Every CAD part explains itself when you tap, drag onto or hover it. */
(()=>{
if(typeof XR==='undefined')return;

const EXPL={
map:[
"OpenTelemetry signals arrive here and are read every five seconds for each service.",
"Each Docker service becomes a node in the call graph, found from the Compose files and live sockets.",
"The highlighted service is where the ranker places the most likely origin of a failure.",
"Edges between services, learned from behaviour rather than written by hand.",
"Collector over SSH and collects data. Nothing is installed on the application.",
"Compose manifests are read to discover which services exist and how they connect.",
"Host server rack housing the monitored Docker containers and network interfaces.",
"Root-cause dashboard displaying ranked failure origins, confidence scores, and evidence.",
"Core switch and patch cables routing east-west microservice traffic.",
"SSH terminal session streaming host telemetry without agent installation.",
"Distributed trace waterfall showing span latencies and cascading bottlenecks.",
"Database tier where slow queries or lock contention propagate upstream.",
"Root-cause alert beacon highlighting the highest-probability origin service.",
"Live log stream ribbon correlating error bursts with anomaly windows.",
"LLM explanation engine synthesizing human-readable incident reports from evidence.",
"Security check runner verifying read-only SSH and zero-instrumentation constraints."],
aris:[
"The sensor node: an ESP32 that reads the soil and environment probes over RS485.",
"The second ESP32 handles the uplink, so readings still leave the field.",
"Steps 12 V down to the 5.1 V rail that powers the ESP32 boards.",
"A 4G/GSM modem that sends readings to the cloud when Wi-Fi is not available.",
"Modbus bridges and terminals that let the probes share one bus cable.",
"One probe that measures soil temperature, moisture, conductivity and pH.",
"Reads nitrogen, phosphorus and potassium levels in the soil.",
"A glass electrode for measuring acidity.",
"A waterproof digital thermometer for water temperature.",
"Air temperature and humidity sensor.",
"Optional solar panel that can keep the node running off-grid.",
"The weatherproof box and circuit board that hold the electronics.",
"The soil layers the probes sit in, with sensor depths shown."],
armor:[
"Each rider's phone reads the sensors and runs the safety logic offline.",
"The bike in the group ride, shown for scale and position.",
"The boundary around the group. Leaving it is what the app checks for.",
"Each rider's position inside the group is tracked.",
"A rider who drifts outside the boundary is flagged.",
"The response escalates from a warning, to a check, to a 30-second countdown, then SOS.",
"A hard impact is what starts the 30-second countdown."],
nutri:[
"The soil profile and root zone that field readings help assess.",
"Crop guidance uses field conditions to identify suitable options.",
"Probes measure soil and environmental conditions in the field.",
"The monitoring unit gathers multi-parameter field data.",
"The Raspberry Pi rig supports controlled plant experiments.",
"The API serves readings and the advisor’s recommendations.",
"The database stores readings and recommendation results.",
"The advisory model informs crop choice and soil-health planning.",
"The data path carries field readings into the advisor.",
"A fertilizer plan matches nutrient needs to the field conditions.",
"The yield forecast estimates the harvest outlook from available data.",
"A short list of practical next actions for the farmer.",
"The sensor and recommendation layers connect field evidence to action."],
saas:[
"A single-file database used for storage, with no separate server to run.",
"Per-account plan limits, with Stripe and Razorpay handling payments.",
"Login sessions and protection against cross-site request forgery.",
"Small B2B apps that run on the same shared platform.",
"The zero-dependency Node 22 core that everything sits on."],
resume:[
"The resume files, read from a folder or Google Drive.",
"Extracts the text and matches each application to a candidate.",
"Matches by exact email first, then fuzzy name, then timestamp.",
"A 0 to 100 score per criterion, so every score has a reason.",
"The highest-ranked candidate for the role.",
"Parsed resumes are cached by content hash, so repeat runs are fast."],
doc:[
"The only input: the PDF pages you upload.",
"Splits pages into passages that can be searched on their own.",
"The passages are indexed and matched to your question.",
"A local Ollama model that writes the answer on your own machine.",
"The on-device boundary. Nothing leaves the machine.",
"No external API is called, so answers work offline.",
"The chat interface where the local answer is shown."],
fund:[
"The student sees the event and a UPI QR code on their phone.",
"Events added to the cart before payment.",
"Payment is made by UPI, outside the app.",
"The student submits the UTR number and a screenshot as proof.",
"The admin checks each proof and confirms the payment.",
"Payment status is stored in MongoDB.",
"JWT sessions keep logged-in users authenticated."],
solo:[
"A blueprint grid framing the self-growth workspace.",
"The mobile shell for daily quests and level progress.",
"XP ring and rank gauge for the current climb.",
"Five daily quests that turn goals into clear next steps.",
"Weekly XP chart, with live packets moving across the data.",
"A streak calendar that makes consistency visible.",
"Life-area radar for a wider view of personal progress.",
"A six-rank ladder from the first step to the top.",
"Training, reading and sleep tools for everyday habits.",
"Companion builds across Flask, TypeScript and Flutter.",
"A reflection journal for notes from the climb.",
"A wearable tracker for the daily streak.",
"Seven physical steps form the rank staircase.",
"A wireframe hunter climbs the stairs and resets for another run."],
pie:[
"The enclosed chamber that the climate system controls.",
"The tray where the crops grow.",
"The ESP32 controller that drives the climate.",
"The A-RIS node the system was validated on.",
"Readings are encrypted before they sync to the cloud.",
"Telemetry feeds the analytics and the dataset."]
};

/* attach explanations to every model's parts */
window.XR_EXPL=EXPL;
for(const k of Object.keys(XR.M)){
  const orig=XR.M[k];
  XR.M[k]=()=>{const m=orig();m.key=k;m.parts.forEach((p,i)=>{p.x=p.x||(EXPL[k]||[])[i]||""});return m};
}

/* style for the explanation panel */
const st=document.createElement('style');
st.textContent='.xexp{margin-top:12px;padding:14px 16px;border:1px solid rgba(255,90,54,.4);background:rgba(8,9,9,.6);min-height:88px}.xexp small{font:500 10px "JetBrains Mono",monospace;color:#ff8b67;letter-spacing:.1em;text-transform:uppercase}.xexp b{display:block;font:400 22px "Instrument Serif",serif;margin:4px 0}.xexp p{margin:0;color:#e6e8e2;font-size:14px;line-height:1.55}.xexp .hint{color:#8a8e89}';
document.head.appendChild(st);

const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const list=()=>document.getElementById('xl')||document.getElementById('pm-list');
let last=null,panel=null;

function show(idx){
  const L=list(); if(!L||!last)return;
  if(!panel||!panel.isConnected){panel=document.createElement('div');panel.className='xexp';panel.setAttribute('aria-live','polite');L.after(panel)}
  const p=last.parts[idx];
  if(idx<0||!p){panel.innerHTML='<small class="hint">Interactive model</small><p class="hint">Drag to turn it. Tap a numbered part, or hover one in the list, to see what it does.</p>';return}
  panel.innerHTML='<small>Part '+(idx+1)+' of '+last.parts.length+'</small><b>'+esc(p.n)+'</b><p>'+esc(p.x)+'</p>';
}

function attach(){
  const L=list(); if(!L||L._xr)return; L._xr=true;
  new MutationObserver(()=>{
    const i=[...L.children].findIndex(l=>l.classList.contains('on'));
    show(i);
  }).observe(L,{subtree:true,attributes:true,attributeFilter:['class'],childList:true});
}

const origView=XR.view;
XR.view=(cv,M0,o={})=>{last=M0;panel=null;const v=origView(cv,M0,o);attach();show(-1);return v};
})();
