/* globe */
(()=>{const c=$('#globe')[0],x=c.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1),d2r=Math.PI/180;let W=0,H=0,on=true,gr=0,drag=false,lx=0,moved=0,idle=0,hov=false,mk={x:0,y:0,v:false},rot=0,ct=1,st=0;
const rs=()=>{W=c.clientWidth;H=c.clientHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)};rs();addEventListener('resize',rs);
new IntersectionObserver(e=>{on=e[0].isIntersecting}).observe(c);
const pre=ls=>ls.map(l=>l.map(([lo,la])=>[Math.cos(la*d2r),Math.sin(la*d2r),lo*d2r]));
const WL=pre(dec(GEO.w,20)),IC=pre(dec(GEO.c,1000).map(l=>l.filter((_,i)=>i%5==0||i==l.length-1)));
const CT=pre([[[72.88,19.08],[73.83,15.5],[75.37,11.87],[76.27,9.93],[76.94,8.52],[80.27,13.08],[77.59,12.97],[78.48,17.38]]])[0];
const pj=q=>{const o=q[2]+rot,X=q[0]*Math.sin(o),Z=q[0]*Math.cos(o);return[X,q[1]*ct-Z*st,q[1]*st+Z*ct]};
const MK=[Math.cos(13.215*d2r),Math.sin(13.215*d2r),74.9925*d2r];
const trace=(ls,f,b)=>{for(const l of ls){let pv=null;for(const q of l){const p=pj(q);if(pv){const h=(p[2]+pv[2])>0?f:b;h.moveTo(pv[0],pv[1]);h.lineTo(p[0],p[1])}pv=p}}};
const sc=(p,cx,cy,r)=>[cx+p[0]*r,cy-p[1]*r];
const f=ms=>{requestAnimationFrame(f);if(!on||!W)return;const bp=document.body.classList.contains('bp');x.clearRect(0,0,W,H);idle++;if(!drag&&idle>140)gr*=.96;
rot=-74.9925*d2r+Math.sin(ms/4200)*.3+gr;const tl=.32;ct=Math.cos(tl);st=Math.sin(tl);const r=Math.min(W,H)*.36,cx=W*.46,cy=H/2;
const g=x.createRadialGradient(cx,cy,r*.96,cx,cy,r*1.32);g.addColorStop(0,bp?'rgba(110,178,246,.2)':'rgba(255,255,255,.16)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r*1.32,0,7);x.fill();
x.fillStyle=bp?'rgba(18,63,117,.96)':'rgba(5,5,5,.94)';x.beginPath();x.arc(cx,cy,r,0,7);x.fill();
x.save();x.translate(cx,cy);x.scale(r,-r);x.lineWidth=1/r;
const gf=new Path2D(),gb=new Path2D();
for(let la=-75;la<=75;la+=15){const p=[];for(let lo=-180;lo<=180;lo+=6)p.push([Math.cos(la*d2r),Math.sin(la*d2r),lo*d2r]);trace([p],gf,gb)}
for(let lo=-180;lo<180;lo+=15){const p=[];for(let la=-90;la<=90;la+=6)p.push([Math.cos(la*d2r),Math.sin(la*d2r),lo*d2r]);trace([p],gf,gb)}
x.strokeStyle='rgba(255,255,255,.07)';x.stroke(gb);x.strokeStyle='rgba(255,255,255,.2)';x.stroke(gf);
const cf=new Path2D(),cb=new Path2D();trace(WL,cf,cb);x.strokeStyle='rgba(255,255,255,.12)';x.stroke(cb);x.lineWidth=1.3/r;x.strokeStyle='rgba(255,255,255,.9)';x.stroke(cf);
const hf=new Path2D(),hb=new Path2D();trace(IC,hf,hb);x.lineWidth=2/r;x.strokeStyle='rgba(245,154,69,.95)';x.stroke(hf);x.restore();
x.beginPath();x.arc(cx,cy,r,0,7);x.strokeStyle='#fff';x.lineWidth=1;x.stroke();
CT.forEach(q=>{const p=pj(q);if(p[2]>0){const s=sc(p,cx,cy,r);x.fillStyle='#f59a45';x.fillRect(s[0]-1.5,s[1]-1.5,3,3)}});
x.save();x.translate(cx,cy);x.rotate(-.35);x.strokeStyle='rgba(245,154,69,.5)';x.setLineDash([4,5]);x.beginPath();x.ellipse(0,0,r*1.38,r*.42,0,0,7);x.stroke();x.setLineDash([]);const oa=ms/1800;x.fillStyle='#fff';x.beginPath();x.arc(Math.cos(oa)*r*1.38,Math.sin(oa)*r*.42,3.2,0,7);x.fill();x.restore();
const m=pj(MK);mk.v=m[2]>.05;if(mk.v){const s=sc(m,cx,cy,r),pu=(ms/900)%1;mk.x=s[0];mk.y=s[1];x.strokeStyle='#ef5a6a';x.globalAlpha=1-pu;x.lineWidth=1.5;x.beginPath();x.arc(s[0],s[1],5+pu*20,0,7);x.stroke();x.globalAlpha=1;
x.fillStyle='#ef5a6a';x.beginPath();x.arc(s[0],s[1],hov?6:4,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=1;x.beginPath();x.arc(s[0],s[1],hov?13:9,0,7);x.stroke();
x.strokeStyle='#888';x.beginPath();x.moveTo(s[0]+8,s[1]-8);x.lineTo(s[0]+34,s[1]-34);x.lineTo(Math.min(W-6,s[0]+190),s[1]-34);x.stroke();x.font='11px "JetBrains Mono",monospace';x.fillStyle='#fff';x.fillText('KARKALA',s[0]+38,s[1]-40);x.fillStyle=hov?'#ef5a6a':'#999';x.font='10px "JetBrains Mono",monospace';x.fillText(hov?'CLICK TO ZOOM IN ▸':'13.215°N 74.9925°E · CLICK ▸',s[0]+38,s[1]-22)}
{const hubs=[['BENGALURU',12.97,77.59],['KOCHI',9.93,76.27],['CHENNAI',13.08,80.27],['MUMBAI',19.08,72.88],['HYDERABAD',17.38,78.48]],a0=pj(MK);
hubs.forEach(([n,la,lo],i)=>{const q=pj([Math.cos(la*d2r),Math.sin(la*d2r),lo*d2r]);if(q[2]<=.05||a0[2]<=.05)return;const A=sc(a0,cx,cy,r),B=sc(q,cx,cy,r),mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,k=1.35,qx=cx+(mx-cx)*k,qy=cy+(my-cy)*k;
x.setLineDash([3,4]);x.strokeStyle='rgba(245,154,69,.55)';x.lineWidth=1;x.beginPath();x.moveTo(A[0],A[1]);x.quadraticCurveTo(qx,qy,B[0],B[1]);x.stroke();x.setLineDash([]);
const u=((ms/2600)+i*.2)%1,px=(1-u)*(1-u)*A[0]+2*(1-u)*u*qx+u*u*B[0],py=(1-u)*(1-u)*A[1]+2*(1-u)*u*qy+u*u*B[1];x.fillStyle='#fff';x.beginPath();x.arc(px,py,2,0,7);x.fill();
x.fillStyle='#f59a45';x.fillRect(B[0]-2,B[1]-2,4,4);x.fillStyle='rgba(255,255,255,.75)';x.font='9px "JetBrains Mono",monospace';x.fillText(n,B[0]+6,B[1]+3)});
x.textAlign='right';x.fillStyle='#bbb';x.font='10px "JetBrains Mono",monospace';x.fillText('BASE · KARKALA, KARNATAKA',W-14,H-40);x.fillStyle='#ef5a6a';x.fillText('IST UTC+5:30 · OPEN TO REMOTE & RELOCATION',W-14,H-26);x.textAlign='left'}
x.fillStyle='#666';x.font='9px "JetBrains Mono",monospace';x.fillText('LON '+(((-rot/d2r)%360+360)%360).toFixed(1)+'° · TILT 18.3°',14,H-12)};
requestAnimationFrame(f);
const pos=e=>{const b=c.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
const chk=e=>{const[px,py]=pos(e);hov=mk.v&&Math.hypot(px-mk.x,py-mk.y)<26;c.style.cursor=hov?'pointer':drag?'grabbing':'grab'};
c.style.cursor='grab';c.style.touchAction='pan-y';
c.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;moved=0;idle=0;c.setPointerCapture(e.pointerId)});
c.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-lx;gr+=dx*.008;moved+=Math.abs(dx);lx=e.clientX;idle=0}chk(e)});
c.addEventListener('pointerup',e=>{drag=false;chk(e);if(moved<6&&hov)window.openMap(e.clientX,e.clientY)});
c.addEventListener('pointerleave',()=>{hov=false})})();

/* blueprint map */
(()=>{const mp=$('#map')[0],c=$('#mc')[0],x=c.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1),xy=$('#mxy')[0];let W=1,H=1,run=false,anim=null;
const my=la=>Math.log(Math.tan(Math.PI/4+la*Math.PI/360))*180/Math.PI,iy=m=>(2*Math.atan(Math.exp(m*Math.PI/180))-Math.PI/2)*180/Math.PI;
const prj=ls=>dec(ls,1000).map(l=>l.map(([a,b])=>[a,my(b)]));const CO=prj(GEO.c),BD=prj(GEO.b),RV=prj(GEO.r);
const HOME=[74.9925,13.215],V={lon:78.5,my:my(15.5),k:20};
const CITIES=[['Mumbai',19.08,72.88,1],['Goa',15.5,73.83,2],['Karwar',14.81,74.13,3],['Udupi',13.34,74.75,3],['Kannur',11.87,75.37,3],['Kozhikode',11.26,75.78,2],['Kochi',9.93,76.27,1],['Thiruvananthapuram',8.52,76.94,2],['Kanyakumari',8.08,77.54,3],['Chennai',13.08,80.27,1],['Bengaluru',12.97,77.59,1],['Mysuru',12.3,76.65,2],['Colombo',6.93,79.86,1],['Hyderabad',17.38,78.48,1],['Surat',21.17,72.83,2],['Kolkata',22.57,88.37,1],['Visakhapatnam',17.69,83.22,2],['Moodbidri · MITE',13.06,74.99,4],['Surathkal',13.0,74.79,4]];
const rs=()=>{W=innerWidth;H=innerHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)};addEventListener('resize',()=>{if(run)rs()});
const kmin=()=>Math.min(W,H)/34,KMAX=150000;
const trace=(ls,k,sx,sy,st)=>{const M=k<200?1e9:500;x.beginPath();for(const l of ls){let pen=false;for(let i=0;i<l.length;i+=st){const p=l[i],X=sx(p[0]),Y=sy(p[1]);if(X<-M||X>W+M||Y<-M||Y>H+M){pen=false;continue}if(pen)x.lineTo(X,Y);else{x.moveTo(X,Y);pen=true}}}};

/* ---- street layer: real OpenStreetMap roads for Karkala ---- */
const CLS={motorway:0,motorway_link:0,trunk:0,trunk_link:0,primary:1,primary_link:1,secondary:2,secondary_link:2,tertiary:3,tertiary_link:3,unclassified:4,residential:4,living_street:4};
let ST=null,stState='idle',stMsg='',STLABELS=new Map();const SW=[4.4,3.7,3.1,2.25,1.45,.8],SA=[1,.98,.92,.84,.78,.62],ROAD_DARK=['#ffbd68','#f5a46d','#e3edf6','#c7d7e8','#aebfd2','#8da2b8'],ROAD_BLUE=['#9bcfff','#81bfff','#e2f0ff','#c6dcf7','#a6c5e8','#89add8'];
const stAdd=(c,co,label='')=>{if(co.length<2)return;if(!ST)ST=[[],[],[],[],[],[],[],[]];const p=new Float32Array(co.length*2);let a=1e9,b=1e9,e=-1e9,d=-1e9;co.forEach(([lo,la],i)=>{const m=my(la);p[i*2]=lo;p[i*2+1]=m;if(lo<a)a=lo;if(lo>e)e=lo;if(m<b)b=m;if(m>d)d=m});ST[c].push({p,b:[a,b,e,d]});if(c<6&&label&&/[A-Za-z0-9]/.test(label)){const[lon,lat]=co[Math.floor(co.length/2)],score=(lon-HOME[0])**2+(lat-HOME[1])**2,old=STLABELS.get(label);if(!old||score<old.score)STLABELS.set(label,{c,lon,lat,label,score})}};
const stDecode=(rows,labels=[])=>{ST=null;STLABELS=new Map();rows.forEach(r=>{let X=r[1],Y=r[2];const co=[[X/1e5,Y/1e5]];for(let i=3;i<r.length;i+=2){X+=r[i];Y+=r[i+1];co.push([X/1e5,Y/1e5])}stAdd(r[0],co)});labels.forEach(([c,lon,lat,label])=>STLABELS.set(label,{c,lon,lat,label}))};
const OVP=['https://overpass.kumi.systems/api/interpreter','https://overpass-api.de/api/interpreter'],BB=[13.12,74.89,13.31,75.10],MAJ='motorway|motorway_link|trunk|trunk_link|primary|primary_link|secondary|secondary_link|tertiary|tertiary_link',MIN='unclassified|residential|living_street';
const ovq=(hw,b)=>'[out:json][timeout:90];way["highway"~"^('+hw+')$"]('+b.join(',')+');out geom;';
const ovGet=async(hw,b)=>{const key='https://rs-map.invalid/'+hw.length+'/'+b.join(',');let cache=null;try{if(typeof caches!=='undefined'){cache=await caches.open('rs-map-v1');const hit=await cache.match(key);if(hit)return await hit.json()}}catch(e){}
let err;for(const base of OVP){try{const r=await fetch(base+'?data='+encodeURIComponent(ovq(hw,b)));if(!r.ok)throw new Error('HTTP '+r.status);const t=await r.text(),j=JSON.parse(t);try{if(cache)await cache.put(key,new Response(t))}catch(e){}return j}catch(e){err=e}}throw err};
const ovAdd=j=>(j.elements||[]).forEach(w=>{if(w.type!=='way'||!w.geometry||!w.tags)return;const c=CLS[w.tags.highway];if(c==null)return;const label=[w.tags.ref,w.tags['name:en']||w.tags.name].filter(Boolean).join(' · ');stAdd(c,w.geometry.map(q=>[q.lon,q.lat]),label)});
let stBusy=false;
const loadStreets=async()=>{if(stBusy||stState==='ready')return;stBusy=true;stState='loading';stMsg='LOADING STREET NETWORK…';
try{const r=await fetch('assets/karkala-streets.json');if(r.ok){const j=await r.json();stDecode(j.w,j.l||[]);stState='ready';stBusy=false;return}}catch(e){}
try{const tiles=[[MAJ,BB]];const[s,w,n,e]=BB;for(let i=0;i<3;i++)for(let j=0;j<2;j++)tiles.push([MIN,[+(s+(n-s)*j/2).toFixed(4),+(w+(e-w)*i/3).toFixed(4),+(s+(n-s)*(j+1)/2).toFixed(4),+(w+(e-w)*(i+1)/3).toFixed(4)]]);
let ok=0;for(let t=0;t<tiles.length;t++){stMsg='LOADING STREETS FROM OPENSTREETMAP '+(t+1)+' / '+tiles.length;try{ovAdd(await ovGet(...tiles[t]));ok++}catch(e){}}
if(!ok)throw new Error('none');stState='ready'}catch(e){stState='error';stMsg='STREET DATA UNAVAILABLE · CHECK NETWORK'}stBusy=false};
let exSt='idle';const loadExtra=async()=>{if(exSt!=='idle'||stState!=='ready')return;exSt='loading';const[s,w,n,e]=BB;
for(let i=0;i<3;i++)for(let q=0;q<2;q++){const b=[+(s+(n-s)*q/2).toFixed(4),+(w+(e-w)*i/3).toFixed(4),+(s+(n-s)*(q+1)/2).toFixed(4),+(w+(e-w)*(i+1)/3).toFixed(4)].join(',');
const ql='[out:json][timeout:90];(way["highway"~"^(service|track|path|footway|pedestrian|steps|cycleway)$"]('+b+');way["waterway"~"^(river|stream|canal)$"]('+b+');way["natural"="water"]('+b+');way["railway"~"^(rail|light_rail)$"]('+b+'););out geom;';
for(const base of OVP){try{const r=await fetch(base+'?data='+encodeURIComponent(ql));if(!r.ok)throw 0;const jj=await r.json();(jj.elements||[]).forEach(wy=>{if(wy.type!=='way'||!wy.geometry||!wy.tags)return;const t=wy.tags,cl=t.railway?7:(t.waterway||t.natural==='water')?6:t.highway?5:-1,label=[t.ref,t['name:en']||t.name].filter(Boolean).join(' · ');if(cl>0)stAdd(cl,wy.geometry.map(p=>[p.lon,p.lat]),label)});break}catch(err){}}}
exSt='done'};
const streets=(k,sx,sy,a,bp)=>{const maxc=k<6000?1:k<10000?2:k<16000?3:k<26000?4:5,u=clamp(Math.pow(k/16000,.3),.75,2.2),st=k<9000?2:1,colors=bp?ROAD_BLUE:ROAD_DARK;x.lineCap='round';x.lineJoin='round';
for(let c=maxc;c>=0;c--){const L=ST[c];if(!L.length)continue;x.beginPath();for(const w of L){const b=w.b,X0=sx(b[0]),X1=sx(b[2]),Y0=sy(b[3]),Y1=sy(b[1]);if(X1<0||X0>W||Y1<0||Y0>H)continue;const p=w.p,n=p.length;x.moveTo(sx(p[0]),sy(p[1]));for(let i=2;i<n;i+=2*st)x.lineTo(sx(p[i]),sy(p[i+1]));if(st>1)x.lineTo(sx(p[n-2]),sy(p[n-1]))}
x.strokeStyle=bp?'rgba(10,47,92,.88)':'rgba(0,0,0,.82)';x.globalAlpha=SA[c]*a;x.lineWidth=SW[c]*u+2;x.stroke();x.strokeStyle=colors[c];x.lineWidth=SW[c]*u;x.stroke()}x.globalAlpha=1};
const pathOf=(L,sx,sy,st)=>{x.beginPath();for(const w of L){const b=w.b;if(sx(b[2])<0||sx(b[0])>W||sy(b[1])<0||sy(b[3])>H)continue;const p=w.p,n=p.length;x.moveTo(sx(p[0]),sy(p[1]));for(let i=2;i<n;i+=2*st)x.lineTo(sx(p[i]),sy(p[i+1]));if(st>1)x.lineTo(sx(p[n-2]),sy(p[n-1]))}};
const extras=(k,sx,sy,a,bp)=>{if(!ST)return;const st=k<9000?2:1,W6=ST[6],R7=ST[7];x.lineCap='round';x.lineJoin='round';
if(W6.length){pathOf(W6,sx,sy,st);x.strokeStyle=bp?'rgba(155,207,255,.16)':'rgba(63,200,168,.12)';x.lineWidth=6;x.globalAlpha=a;x.stroke();x.strokeStyle=bp?'#9bcfff':'#3fc8a8';x.lineWidth=1.1;x.globalAlpha=.75*a;x.stroke()}
if(R7.length&&k>2500){pathOf(R7,sx,sy,st);x.setLineDash([7,5]);x.strokeStyle='#d9d9d9';x.lineWidth=1.3;x.globalAlpha=.7*a;x.stroke();x.setLineDash([])}x.globalAlpha=1};
const ARC=[['Mumbai',19.08,72.88],['Bengaluru',12.97,77.59],['Goa',15.5,73.83],['Kochi',9.93,76.27],['Hyderabad',17.38,78.48],['Chennai',13.08,80.27]];
const hud=(ms,k,sx,sy,bp)=>{const t=ms/1000,hx=sx(HOME[0]),hy=sy(my(HOME[1])),pk=k/(111.32*Math.cos(HOME[1]*Math.PI/180)),A=bp?'120,190,255':'255,154,31';
x.save();x.lineWidth=1;x.font='9px "JetBrains Mono",monospace';x.textAlign='left';
if(k>1200)[1,2,5,10,25,50,100].forEach(km=>{const r=km*pk;if(r<46||r>Math.max(W,H)*1.2)return;x.setLineDash([2,6]);x.strokeStyle='rgba(255,255,255,.2)';x.beginPath();x.arc(hx,hy,r,0,7);x.stroke();x.setLineDash([]);
x.strokeStyle='rgba(255,255,255,.35)';x.beginPath();for(let i=0;i<48;i++){const a=i/48*6.2832,l=i%4?3:7;x.moveTo(hx+Math.cos(a)*r,hy+Math.sin(a)*r);x.lineTo(hx+Math.cos(a)*(r+l),hy+Math.sin(a)*(r+l))}x.stroke();x.fillStyle='rgba(255,255,255,.6)';x.fillText(km+' KM',hx+r*.7071+8,hy-r*.7071-6)});
const R=Math.min(10*pk,Math.max(W,H)*.5);if(k>2500&&R>50)for(let i=0;i<30;i++){const a=t*1.1-i*.03;x.strokeStyle='rgba('+A+','+((1-i/30)*(i?.14:.6)).toFixed(3)+')';x.beginPath();x.moveTo(hx,hy);x.lineTo(hx+Math.cos(a)*R,hy+Math.sin(a)*R);x.stroke()}
const fa=clamp(1-(k-1500)/3000);if(fa>0)ARC.forEach(([n,la,lo],i)=>{const X=sx(lo),Y=sy(my(la)),mx=(hx+X)/2,qy0=(hy+Y)/2-Math.hypot(X-hx,Y-hy)*.32;x.strokeStyle='rgba('+A+','+(.5*fa).toFixed(3)+')';x.beginPath();x.moveTo(hx,hy);x.quadraticCurveTo(mx,qy0,X,Y);x.stroke();
const u=(t*.1+i*.17)%1,qx=(1-u)*(1-u)*hx+2*(1-u)*u*mx+u*u*X,qy=(1-u)*(1-u)*hy+2*(1-u)*u*qy0+u*u*Y;x.fillStyle='rgba(255,255,255,'+fa.toFixed(3)+')';x.beginPath();x.arc(qx,qy,2.2,0,7);x.fill();x.strokeStyle='rgba(255,255,255,'+(.6*fa).toFixed(3)+')';x.beginPath();x.arc(X,Y,5,0,7);x.stroke()});
x.strokeStyle='#ef5a6a';x.setLineDash([3,4]);x.lineDashOffset=-t*12;x.beginPath();x.arc(hx,hy,20,0,7);x.stroke();x.setLineDash([]);x.beginPath();[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([a,b])=>{x.moveTo(hx+a*30,hy+b*20);x.lineTo(hx+a*30,hy+b*30);x.lineTo(hx+a*20,hy+b*30)});x.stroke();
if(W>=580){const nr=ST?ST.slice(0,6).reduce((s,l)=>s+l.length,0):0,nw=ST?ST[6].length:0;x.fillStyle='rgba(255,255,255,.55)';x.fillText('LAYERS  COAST · BORDER · RIVERS '+(nw||'—')+' · ROADS '+(nr||'—'),26,H-50);x.fillText('FOCUS   KARKALA  13.215°N 74.993°E  ·  SWEEP '+(R/pk).toFixed(0)+' KM',26,H-36)}
const vg=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,bp?'rgba(4,20,48,.6)':'rgba(0,0,0,.6)');x.fillStyle=vg;x.fillRect(0,0,W,H);x.restore()};
const roadLabels=(sx,sy,bp)=>{if(V.k<9000||!STLABELS.size)return;const placed=[];x.save();x.font='9px "JetBrains Mono",monospace';x.textAlign='center';for(const road of [...STLABELS.values()].sort((a,b)=>a.c-b.c)){const X=sx(road.lon),Y=sy(my(road.lat)),text=road.label,maxWidth=Math.min(190,W*.52),width=x.measureText(text).width+12;if(X<16||X>W-16||Y<62||Y>H-42||width>maxWidth)continue;if(placed.some(([px,py,pw])=>Math.abs(X-px)<(width+pw)/2+8&&Math.abs(Y-py)<18))continue;x.fillStyle=bp?'rgba(10,47,92,.94)':'rgba(8,9,9,.9)';x.fillRect(X-width/2,Y-8,width,16);x.fillStyle=(bp?ROAD_BLUE:ROAD_DARK)[road.c];x.fillText(text,X,Y+3);placed.push([X,Y,width]);if(placed.length===8)break}x.restore()};
const draw=ms=>{const bp=document.body.classList.contains('bp'),k=V.k,sx=lo=>(lo-V.lon)*k+W/2,sy=m=>(V.my-m)*k+H/2;
x.fillStyle=bp?'#0a2f5c':'#000';x.fillRect(0,0,W,H);
const lo0=V.lon-W/2/k,lo1=V.lon+W/2/k,la0=iy(V.my-H/2/k),la1=iy(V.my+H/2/k),steps=[10,5,2,1,.5,.2,.1,.05,.02,.01,.005],st=steps.find(s=>s*k>=96)||.005,dg=st>=1?0:(String(st).split('.')[1]||'').length;
const grid=(s,a,lab)=>{x.strokeStyle='rgba(255,255,255,'+a+')';x.lineWidth=1;x.beginPath();for(let i=Math.ceil(lo0/s);i*s<=lo1;i++){const X=sx(i*s);x.moveTo(X,0);x.lineTo(X,H)}for(let i=Math.ceil(la0/s);i*s<=la1;i++){const Y=sy(my(i*s));x.moveTo(0,Y);x.lineTo(W,Y)}x.stroke();
if(lab){x.fillStyle='rgba(255,255,255,.55)';x.font='10px "JetBrains Mono",monospace';for(let i=Math.ceil(lo0/s);i*s<=lo1;i++)x.fillText((i*s).toFixed(dg)+'°E',sx(i*s)+4,30);for(let i=Math.ceil(la0/s);i*s<=la1;i++)x.fillText((i*s).toFixed(dg)+'°N',8,sy(my(i*s))-4)}};
const ga=clamp(1-(k-1800)/5200,0,1);x.globalAlpha=ga;if(ga>0){if(st/5*k>=18)grid(st/5,.045,false);grid(st,.13,true)}
const stp=k<40?3:k<120?2:1;
x.lineJoin='round';trace(CO,k,sx,sy,stp);x.strokeStyle='rgba(255,255,255,.05)';x.lineWidth=14;x.stroke();x.strokeStyle='rgba(255,255,255,.09)';x.lineWidth=6;x.stroke();
trace(RV,k,sx,sy,stp);x.strokeStyle='rgba(160,200,255,.55)';x.lineWidth=1;x.stroke();
x.setLineDash([6,5]);trace(BD,k,sx,sy,stp);x.strokeStyle='rgba(255,255,255,.4)';x.stroke();x.setLineDash([]);
trace(CO,k,sx,sy,stp);x.strokeStyle='#fff';x.lineWidth=1.4;x.stroke();
x.globalAlpha=1;x.setLineDash([]);if(ST&&k>900){const sa=clamp((k-900)/1800);extras(k,sx,sy,sa,bp);streets(k,sx,sy,sa,bp);if(k>1500)roadLabels(sx,sy,bp)}if(stState==='loading'||stState==='error'){x.fillStyle=stState==='error'?'#ef5a6a':'rgba(255,255,255,.7)';x.font='10px "JetBrains Mono",monospace';x.fillText(stMsg,26,86)}
hud(ms,k,sx,sy,bp);
const lv=k<60?1:k<160?2:k<700?3:4;x.font='11px "JetBrains Mono",monospace';
CITIES.forEach(([n,la,lo,l])=>{if(l>lv)return;const X=sx(lo),Y=sy(my(la));if(X<0||X>W||Y<0||Y>H)return;if(l==4&&k>2500){x.fillStyle='#ff9a1f';x.beginPath();x.arc(X,Y,3.6,0,7);x.fill();x.fillStyle='rgba(255,154,31,.9)';x.fillText(n.toUpperCase(),X+9,Y+4);return}x.fillStyle='#fff';x.fillRect(X-2,Y-2,4,4);x.fillStyle='rgba(255,255,255,.8)';x.fillText(n.toUpperCase(),X+7,Y+4)});
const hx=sx(HOME[0]),hy=sy(my(HOME[1])),pu=(ms/1000)%1,hc=k>6000?'#3b8cff':'#ef5a6a';x.strokeStyle=hc;x.lineWidth=1.5;x.globalAlpha=1-pu;x.beginPath();x.arc(hx,hy,6+pu*26,0,7);x.stroke();x.globalAlpha=1;x.fillStyle=hc;x.beginPath();x.arc(hx,hy,5,0,7);x.fill();x.strokeStyle='#fff';x.beginPath();x.arc(hx,hy,11,0,7);x.stroke();
if(W<580){const labelY=Math.max(78,hy-42);x.beginPath();x.moveTo(hx,hy-12);x.lineTo(hx,labelY+20);x.strokeStyle=hc;x.stroke();x.textAlign='center';x.fillStyle='#fff';x.font='13px "JetBrains Mono",monospace';x.fillText('KARKALA',hx,labelY);x.fillStyle='#bbb';x.font='10px "JetBrains Mono",monospace';x.fillText('13.215°N 74.9925°E',hx,labelY+16);x.textAlign='left'}else{x.beginPath();x.moveTo(hx+10,hy-10);x.lineTo(hx+46,hy-46);x.lineTo(hx+230,hy-46);x.strokeStyle=hc;x.stroke();x.fillStyle='#fff';x.font='13px "JetBrains Mono",monospace';x.fillText('KARKALA',hx+52,hy-52);x.fillStyle='#bbb';x.font='10px "JetBrains Mono",monospace';x.fillText('13.215°N 74.9925°E · HOME BASE',hx+52,hy-34)}
// frame, compass, scale, title block
x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=1;x.strokeRect(8.5,8.5,W-17,H-17);[[8,8],[W-8,8],[8,H-8],[W-8,H-8]].forEach(([a,b])=>{x.beginPath();x.moveTo(a-10,b);x.lineTo(a+10,b);x.moveTo(a,b-10);x.lineTo(a,b+10);x.stroke()});
const nx=W-80,ny=150;x.beginPath();x.arc(nx,ny,26,0,7);x.moveTo(nx,ny-34);x.lineTo(nx-6,ny-8);x.lineTo(nx,ny-14);x.lineTo(nx+6,ny-8);x.closePath();x.moveTo(nx-26,ny);x.lineTo(nx+26,ny);x.stroke();x.fillStyle='#fff';x.font='11px "JetBrains Mono",monospace';x.fillText('N',nx-4,ny-40);
const lat=iy(V.my),kmpx=111.32*Math.cos(lat*Math.PI/180)/k,tg=kmpx*140,nice=[.05,.1,.2,.5,1,2,5,10,20,50,100,200,500,1000].reduce((a,b)=>b<=tg?b:a,.05),bl=nice/kmpx,bx=W-bl-34,by=H-60;
x.fillStyle='#fff';x.fillRect(bx,by,bl/2,4);x.strokeRect(bx+.5,by+.5,bl,4);x.font='10px "JetBrains Mono",monospace';x.fillText('0',bx-3,by-6);x.fillText(nice+' km',bx+bl-14,by-6);
x.fillStyle='rgba(255,255,255,.6)';{const tl=(ST&&k>3000?'© OPENSTREETMAP CONTRIBUTORS · ODbL':'SHEET M-01 · NATURAL EARTH 1:10M')+' · MERCATOR · 1 PX = '+(kmpx*1000).toFixed(kmpx*1000<10?1:0)+' M';x.fillText(tl,W-34-x.measureText(tl).width,H-24)}};
const loop=ms=>{if(!run)return;requestAnimationFrame(loop);if(anim){const t=clamp((ms-anim.t0)/anim.d),e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,e2=1-Math.pow(1-t,2.4);V.k=anim.k0*Math.pow(anim.k1/anim.k0,e);V.lon=anim.a+(anim.b-anim.a)*e2;V.my=anim.c+(anim.d2-anim.c)*e2;if(t>=1)anim=null}draw(ms)};
const fly=(lon,la,k,d)=>{anim={t0:performance.now(),d,k0:V.k,k1:k,a:V.lon,b:lon,c:V.my,d2:my(la)}};
const home=()=>fly(HOME[0],HOME[1],W<580?30000:44000,1800),india=()=>fly(78.5,15.5,Math.min(W/27,H/22),2200);
const zoomAt=(px,py,f)=>{anim=null;const lo=V.lon+(px-W/2)/V.k,m=V.my-(py-H/2)/V.k,k2=clamp(V.k*f,kmin(),KMAX);V.lon=lo-(px-W/2)/k2;V.my=m+(py-H/2)/k2;V.k=k2};
const ptr=new Map();let pd=0;
c.addEventListener('pointerdown',e=>{ptr.set(e.pointerId,[e.clientX,e.clientY]);c.setPointerCapture(e.pointerId);anim=null;c.style.cursor='grabbing';if(ptr.size==2){const[a,b]=[...ptr.values()];pd=Math.hypot(a[0]-b[0],a[1]-b[1])}});
c.addEventListener('pointermove',e=>{const pv=ptr.get(e.pointerId);xy.textContent=(V.lon+(e.clientX-W/2)/V.k).toFixed(4)+'°E  '+iy(V.my-(e.clientY-H/2)/V.k).toFixed(4)+'°N';if(!pv)return;
if(ptr.size==1){V.lon-=(e.clientX-pv[0])/V.k;V.my+=(e.clientY-pv[1])/V.k}ptr.set(e.pointerId,[e.clientX,e.clientY]);
if(ptr.size==2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoomAt((a[0]+b[0])/2,(a[1]+b[1])/2,d/pd);pd=d}});
const up=e=>{ptr.delete(e.pointerId);pd=0;c.style.cursor='grab'};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
c.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*.0018))},{passive:false});
$('#mz1')[0].onclick=()=>zoomAt(W/2,H/2,1.8);$('#mz2')[0].onclick=()=>zoomAt(W/2,H/2,1/1.8);$('#mh')[0].onclick=india;$('#mm')[0].onclick=home;
const close=()=>{mp.classList.remove('on');mp.setAttribute('aria-hidden','true');document.body.classList.remove('lock');setTimeout(()=>{run=false},700)};$('#mx')[0].onclick=close;
addEventListener('keydown',e=>{if(!mp.classList.contains('on')||document.getElementById('cmd').hidden===false)return;if(e.key=='Escape')close();else if(e.key=='+'||e.key=='=')zoomAt(W/2,H/2,1.6);else if(e.key=='-')zoomAt(W/2,H/2,1/1.6)});
window.openMap=(cx,cy)=>{mp.style.setProperty('--cx',cx+'px');mp.style.setProperty('--cy',cy+'px');rs();loadStreets().then(loadExtra);V.lon=78.5;V.my=my(15.5);V.k=Math.min(W/27,H/22);run=true;requestAnimationFrame(loop);mp.classList.add('on');mp.setAttribute('aria-hidden','false');document.body.classList.add('lock');$('#mx')[0].focus();setTimeout(home,500)}})();
