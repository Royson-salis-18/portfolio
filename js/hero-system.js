/* ===== xr.js — X-Ray CAD engine ===== */
const XR=(()=>{
const T=Math.PI*2,rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const sg=(a,b)=>[a[0],a[1],a[2],b[0],b[1],b[2]];
const mp=(ax,cx,cy,cz,u,v,w)=>ax==='x'?[cx+v,cy+u,cz+w]:ax==='z'?[cx+u,cy+w,cz+v]:[cx+u,cy+v,cz+w];
const lp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const poly=(P,c)=>{const o=[];for(let i=0;i<P.length-1;i++)o.push(sg(P[i],P[i+1]));if(c)o.push(sg(P[P.length-1],P[0]));return o};
const box=(cx,cy,cz,w,h,d)=>{const P=[];for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])P.push([cx+x*w/2,cy+y*h/2,cz+z*d/2]);return[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]].map(([a,b])=>sg(P[a],P[b]))};
const circ=(cx,cy,cz,r,n=24,ax='y',a0=0,a1=T)=>{const o=[];let p0=null;for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,p=mp(ax,cx,cy,cz,Math.cos(a)*r,0,Math.sin(a)*r);if(p0)o.push(sg(p0,p));p0=p}return o};
const cyl=(cx,cy,cz,r,h,n=14,o={})=>{const ax=o.ax||'y',R=o.rings||0,out=[],vs=[-h/2,h/2];for(let k=1;k<=R;k++)vs.push(-h/2+h*k/(R+1));vs.forEach(v=>{const c=mp(ax,cx,cy,cz,0,v,0);out.push(...circ(c[0],c[1],c[2],r,n,ax))});const st=o.ribs||(n>10?2:1);for(let i=0;i<n;i+=st){const a=i/n*T;out.push(sg(mp(ax,cx,cy,cz,Math.cos(a)*r,-h/2,Math.sin(a)*r),mp(ax,cx,cy,cz,Math.cos(a)*r,h/2,Math.sin(a)*r)))}return out};
const cone=(cx,cy,cz,r1,r2,h,n=16,rings=3)=>{const o=[];for(let k=0;k<=rings;k++){const t=k/rings;o.push(...circ(cx,cy-h/2+h*t,cz,r1+(r2-r1)*t,n))}for(let i=0;i<n;i+=2){const a=i/n*T;o.push(sg([cx+Math.cos(a)*r1,cy-h/2,cz+Math.sin(a)*r1],[cx+Math.cos(a)*r2,cy+h/2,cz+Math.sin(a)*r2]))}return o};
const hex=(cx,cy,cz,r,h)=>{const o=[],a=[],b=[];for(let i=0;i<6;i++){const t=i/6*T;a.push([cx+Math.cos(t)*r,cy-h/2,cz+Math.sin(t)*r]);b.push([cx+Math.cos(t)*r,cy+h/2,cz+Math.sin(t)*r]);o.push(sg(a[i],b[i]))}return o.concat(poly(a,1),poly(b,1))};
const gear=(cx,cy,cz,r,teeth,th=.1,o={})=>{const ax=o.ax||'y',ri=r*.8,out=[],pts=v=>{const P=[];for(let i=0;i<teeth;i++){const a=i/teeth*T,da=T/teeth;[[0,ri],[.2,r],[.48,r],[.68,ri]].forEach(([f,rr])=>{const aa=a+da*f;P.push(mp(ax,cx,cy,cz,Math.cos(aa)*rr,v,Math.sin(aa)*rr))})}return P},A=pts(-th/2),B=pts(th/2);for(const P of[A,B])out.push(...poly(P,1));for(let i=0;i<A.length;i+=2)out.push(sg(A[i],B[i]));for(const v of[-th/2,th/2]){const c=mp(ax,cx,cy,cz,0,v,0);out.push(...circ(c[0],c[1],c[2],r*.28,14,ax),...circ(c[0],c[1],c[2],r*.55,24,ax))}const c=mp(ax,cx,cy,cz,0,th/2,0);for(let i=0;i<5;i++){const a=i/5*T;out.push(sg(mp(ax,cx,cy,cz,Math.cos(a)*r*.28,th/2,Math.sin(a)*r*.28),mp(ax,cx,cy,cz,Math.cos(a)*r*.55,th/2,Math.sin(a)*r*.55)))}return out};
const spring=(cx,cy,cz,r,h,turns,o={})=>{const ax=o.ax||'y',N=Math.round(turns*14),P=[];for(let i=0;i<=N;i++){const a=i/14*T;P.push(mp(ax,cx,cy,cz,Math.cos(a)*r,-h/2+h*i/N,Math.sin(a)*r))}return poly(P)};
const sphere=(cx,cy,cz,r,lat=5,lon=8)=>{const o=[];for(let i=1;i<lat;i++){const a=-Math.PI/2+Math.PI*i/lat;o.push(...circ(cx,cy+Math.sin(a)*r,cz,Math.cos(a)*r,Math.max(10,lon*2)))}for(let j=0;j<lon;j++){const b=j/lon*Math.PI,P=[];for(let i=0;i<=16;i++){const a=i/16*T;P.push([cx+Math.cos(a)*r*Math.cos(b),cy+Math.sin(a)*r,cz+Math.cos(a)*r*Math.sin(b)])}o.push(...poly(P))}return o};
const torus=(cx,cy,cz,R,r,n1=14,n2=6)=>{const o=[];for(let i=0;i<n1;i++){const a=i/n1*T,ca=Math.cos(a),sa=Math.sin(a),P=[];for(let k=0;k<=n2*2;k++){const b=k/(n2*2)*T;P.push([cx+(R+r*Math.cos(b))*ca,cy+r*Math.sin(b),cz+(R+r*Math.cos(b))*sa])}o.push(...poly(P))}return o};
const fins=(cx,cy,cz,w,h,d,n,axis='x')=>{const o=[];for(let i=0;i<n;i++){const t=-.5+i/Math.max(1,n-1);if(axis==='x'){const x=cx+t*w;o.push(...poly([[x,cy-h/2,cz-d/2],[x,cy+h/2,cz-d/2],[x,cy+h/2,cz+d/2],[x,cy-h/2,cz+d/2]],1))}else{const z=cz+t*d;o.push(...poly([[cx-w/2,cy-h/2,z],[cx+w/2,cy-h/2,z],[cx+w/2,cy+h/2,z],[cx-w/2,cy+h/2,z]],1))}}return o};
const pins=(x,y,z,n,dx,dz,len)=>{const o=[];for(let i=0;i<n;i++)o.push([x+i*dx,y,z+i*dz,x+i*dx,y+len,z+i*dz]);return o};
const rect=(cx,y,cz,w,d)=>poly([[cx-w/2,y,cz-d/2],[cx+w/2,y,cz-d/2],[cx+w/2,y,cz+d/2],[cx-w/2,y,cz+d/2]],1);
const rectV=(cx,cy,cz,w,h,ax='z')=>ax==='z'?poly([[cx-w/2,cy-h/2,cz],[cx+w/2,cy-h/2,cz],[cx+w/2,cy+h/2,cz],[cx-w/2,cy+h/2,cz]],1):poly([[cx,cy-h/2,cz-w/2],[cx,cy-h/2,cz+w/2],[cx,cy+h/2,cz+w/2],[cx,cy+h/2,cz-w/2]],1);
const text=(cx,y,cz,w,rows,gap,seed)=>{const o=[];for(let r=0;r<rows;r++){const l=w*(.4+.6*rnd(seed+r*3.1));o.push([cx-w/2,y,cz-(rows-1)*gap/2+r*gap,cx-w/2+l,y,cz-(rows-1)*gap/2+r*gap])}return o};
const textV=(cx,cy,cz,w,rows,gap,seed)=>{const o=[];for(let r=0;r<rows;r++){const l=w*(.4+.6*rnd(seed+r*3.1)),y=cy+(rows-1)*gap/2-r*gap;o.push([cx-w/2,y,cz,cx-w/2+l,y,cz])}return o};
const quadGrid=(p0,p1,p2,p3,nu,nv)=>{const o=[];for(let i=0;i<=nu;i++)o.push(sg(lp(p0,p1,i/nu),lp(p3,p2,i/nu)));for(let j=0;j<=nv;j++)o.push(sg(lp(p0,p3,j/nv),lp(p1,p2,j/nv)));return o};
const slab=(cx,cy,cz,w,d,nx,nz)=>{const o=rect(cx,cy,cz,w,d);for(let i=1;i<nx;i++){const x=cx-w/2+w*i/nx;o.push([x,cy,cz-d/2,x,cy,cz+d/2])}for(let j=1;j<nz;j++){const z=cz-d/2+d*j/nz;o.push([cx-w/2,cy,z,cx+w/2,cy,z])}return o};
const pipe=(pts,r=.04,n=8,step=.18)=>{const o=[];for(let s=0;s<pts.length-1;s++){const A=pts[s],B=pts[s+1],d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],L=Math.hypot(...d)||1;d[0]/=L;d[1]/=L;d[2]/=L;let h=Math.abs(d[1])>.9?[1,0,0]:[0,1,0],u=[d[1]*h[2]-d[2]*h[1],d[2]*h[0]-d[0]*h[2],d[0]*h[1]-d[1]*h[0]],ul=Math.hypot(...u)||1;u=u.map(v=>v/ul);const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],at=(t,a)=>[A[0]+d[0]*t+(u[0]*Math.cos(a)+v[0]*Math.sin(a))*r,A[1]+d[1]*t+(u[1]*Math.cos(a)+v[1]*Math.sin(a))*r,A[2]+d[2]*t+(u[2]*Math.cos(a)+v[2]*Math.sin(a))*r];for(let q=0;q<4;q++){const a=q/4*T;o.push(sg(at(0,a),at(L,a)))}for(let t=0;t<=L+1e-6;t+=step){const P=[];for(let k=0;k<=n;k++)P.push(at(Math.min(t,L),k/n*T));o.push(...poly(P))}}return o};
const qrV=(cx,cy,cz,size,n,seed)=>{const o=[],c=size/n,x0=cx-size/2,y0=cy+size/2,fd=(i,j)=>{const a=i<3&&j<3,b=i>=n-3&&j<3,d=i<3&&j>=n-3;return a||b||d};for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(fd(i,j)){if((i%2==0)||(j%2==0))o.push(...rectV(x0+(i+.5)*c,y0-(j+.5)*c,cz,c*.9,c*.9))}else if(rnd(seed+i*13+j*7)>.5)o.push(...rectV(x0+(i+.5)*c,y0-(j+.5)*c,cz,c*.7,c*.7))}return o};
const human=(x,y,z,s=1,arms=1)=>{const o=[],J=(a,b)=>o.push(sg([x+a[0]*s,y+a[1]*s,z+a[2]*s],[x+b[0]*s,y+b[1]*s,z+b[2]*s]));o.push(...sphere(x,y+1.48*s,z,.13*s,3,6));J([0,1.34,0],[0,.8,0]);J([0,1.25,0],[.28,arms?1.62:1.0,.05]);J([0,1.25,0],[-.28,arms?1.62:1.0,-.05]);J([0,.8,0],[.16,.4,.08]);J([.16,.4,.08],[.2,.0,.2]);J([0,.8,0],[-.16,.45,-.06]);J([-.16,.45,-.06],[-.2,.05,-.12]);o.push(...box(x,y+1.0*s,z,.26*s,.5*s,.14*s));return o};
const P=(n,c,s,a,e)=>({n,c,s,a:a||null,e:e||[0,0,0]});
const bars=(x0,y0,z0,n,dx,w,seed,hm)=>{const o=[];for(let k=0;k<n;k++){const h=.05+rnd(seed+k)*hm;o.push(...box(x0+k*dx,y0+h/2,z0,w,h,w))}return o};
const dial=(cx,cy,cz,r,ticks,ax='z',a0=Math.PI*.8,a1=Math.PI*2.2)=>{const o=[...circ(cx,cy,cz,r,40,ax),...circ(cx,cy,cz,r*.82,40,ax,a0,a1)];for(let i=0;i<=ticks;i++){const a=a0+(a1-a0)*i/ticks;o.push(sg(mp(ax,cx,cy,cz,Math.cos(a)*r*.82,0,Math.sin(a)*r*.82),mp(ax,cx,cy,cz,Math.cos(a)*r*.96,0,Math.sin(a)*r*.96)))}return o};
const needle=(cx,cy,cz,r,a,ax='z')=>[sg([cx,cy,cz],mp(ax,cx,cy,cz,Math.cos(a)*r,0,Math.sin(a)*r)),...circ(cx,cy,cz,r*.1,8,ax)];

const M={};
M.map=()=>{const N=[[-1.7,-1],[0,-1.5],[1.7,-.9],[-1.2,.8],[.55,.5],[1.8,1.2]],root=4,cont=[],rc=[],edge=[],flows=[],top=i=>[N[i][0],.34,N[i][1]];
N.forEach(([x,z],i)=>{const r=i===root,w=r?.7:.52,h=r?.7:.46,o=r?rc:cont;o.push(...box(x,h/2,z,w,h,w),...box(x,h/2,z,w*.6,h*.6,w*.6),...fins(x,h+.05,z,w*.82,.1,w*.82,r?7:5,'x'),...pins(x-w*.32,0,z+w/2,5,w*.16,0,.1),...bars(x-.2,h+.12,z,8,.057,.03,i*9,.45),...cyl(x,.04,z,w*.62,.08,12))});
[[0,1],[1,2],[0,3],[1,4],[2,4],[3,4],[4,5],[2,5]].forEach(([a,b],i)=>{edge.push(...pipe([top(a),top(b)],.035,8,.16));flows.push({pts:[top(a),top(b)],sp:.28+i*.03,n:2,c:(a===root||b===root)?1:0})});
const col=[...box(-2.5,.06,1.6,.7,.12,.7),...cyl(-2.5,.62,1.6,.11,1,10,{rings:6}),...circ(-2.5,1.18,1.6,.22,16),...circ(-2.5,1.18,1.6,.4,20),...circ(-2.5,1.3,1.6,.28,16)];N.forEach((_,i)=>col.push(...poly([[-2.5,1.18,1.6],[(N[i][0]-2.5)/2,1.75-i*.05,(N[i][1]+1.6)/2],top(i)])));
const man=[];for(let k=0;k<4;k++)man.push(...rect(2.5+k*.04,.04*k+.02,-2.1,.9,1.2),...text(2.5+k*.04,.04*k+.02,-2.1,.7,6,.16,k+3));
return{r:3.5,ctr:[0,.5,0],cam:{yaw:.6,pit:.52},parts:[P('Telemetry plane · call-graph canvas',0,slab(0,0,0,5.8,4.8,14,11),null,[0,-.6,0]),P('Service containers · call-graph nodes',0,cont,[-1.2,.9,.8],[0,.7,0]),P('Root cause · highlighted service',1,rc,[.55,1,.5],[0,1.2,0]),P('Learned call-graph edges',0,edge,[.9,.45,-.5],[0,.4,0]),P('Collector · SSH, nothing installed',0,col,[-2.5,1.4,1.6],[-.9,.3,.5]),P('Compose manifests · discovery source',0,man,[2.5,.25,-2.1],[.8,.2,-.6])],flows,rings:[{c:[.55,.02,.5],r0:.5,r1:2.2,per:2.6,ax:'y'}]}};
M.aris=()=>{const sh=[],pcb=[],e1=[],e2=[],sim=[],buck=[],rs=[],sol=[],dht=[],pr=[[],[],[],[]],soil=[],flows=[],PX=[-1.1,-.4,.4,1.1];
sh.push(...box(0,.45,0,3.4,.9,1.8),...box(0,.45,0,3.28,.78,1.68));for(const sx of[-1,1])for(const sz of[-1,1])sh.push(...hex(sx*1.55,.93,sz*.8,.07,.06));PX.forEach(x=>sh.push(...cyl(x,.28,.9,.1,.14,10,{ax:'z',rings:1})));sh.push(...cyl(-1.2,.9,-.9,.05,.5,8,{ax:'x'}),...cyl(1.2,.9,-.9,.05,.5,8,{ax:'x'}));
pcb.push(...box(0,.1,0,3.1,.05,1.6));for(let i=0;i<7;i++){const z=-.7+i*.22;pcb.push(...poly([[-1.5,.13,z],[-1.1+i*.05,.13,z],[-.9+i*.05,.13,z+.1],[1.4,.13,z+.1]]))}for(let i=0;i<16;i++)pcb.push(...box(-1.4+i*.18,.15,-.72,.07,.03,.04));for(let i=0;i<14;i++)pcb.push(...circ(-1.3+(i%7)*.4,.13,.55+Math.floor(i/7)*.16,.025,6));
const esp=(x,o)=>{o.push(...box(x,.22,.05,.8,.12,.62),...box(x,.3,.05,.58,.05,.4),...pins(x-.36,.16,-.31,15,.05,0,.06),...pins(x-.36,.16,.41,15,.05,0,.06),...poly([[x+.4,.17,-.25],[x+.46,.17,-.15],[x+.4,.17,-.05],[x+.46,.17,.05],[x+.4,.17,.15],[x+.46,.17,.25]]),...fins(x,.34,.05,.5,.03,.34,5,'x'))};esp(-.8,e1);esp(.1,e2);
sim.push(...box(1.05,.24,-.25,.8,.14,.7),...box(1,.34,-.2,.34,.06,.24),...cyl(1.5,.3,-.25,.05,.14,10,{ax:'x'}),...cyl(1.58,1.26,-.25,.035,1.9,8,{rings:9}),...circ(1.58,2.2,-.25,.1,14),...circ(1.58,2.2,-.25,.2,18),...circ(1.58,2.3,-.25,.14,14),...pins(.7,.17,-.58,10,.07,0,.05));
buck.push(...box(-1.35,.17,-.45,.6,.08,.5),...torus(-1.45,.3,-.45,.15,.06,14,6),...cyl(-1.12,.3,-.3,.07,.22,10,{rings:1}),...cyl(-1.12,.3,-.6,.07,.22,10,{rings:1}),...fins(-1.3,.28,-.7,.4,.1,.04,7,'x'),...spring(-1.55,.3,-.6,.05,.2,4));
rs.push(...box(-.1,.17,-.55,.32,.08,.2),...pins(-.24,.12,-.65,5,.07,0,.05),...pins(-.24,.12,-.45,5,.07,0,.05),...box(.6,.17,-.55,.32,.08,.2),...pins(.46,.12,-.65,5,.07,0,.05),...pins(.46,.12,-.45,5,.07,0,.05));PX.forEach((x,i)=>{rs.push(...box(x,.2,.62,.38,.12,.2),...circ(x-.08,.27,.62,.045,8),...circ(x+.08,.27,.62,.045,8),...pipe([[x,.24,.7],[x,.28,.95],[x,.28,1.45],[x,.05,1.7]],.025,6,.14))});
sol.push(...quadGrid([-1.7,1.7,-1.4],[.8,1.7,-1.4],[.8,1.05,-.4],[-1.7,1.05,-.4],12,6),...poly([[-1.75,1.72,-1.46],[.85,1.72,-1.46],[.85,1.03,-.35],[-1.75,1.03,-.35]],1),...pipe([[-1.2,1.35,-.9],[-1.2,.9,-.8]],.03,6,.2),...pipe([[.3,1.35,-.9],[.3,.9,-.8]],.03,6,.2),...pipe([[-1.7,1.7,-1.4],[-1.7,.9,-1.0]],.03,6,.2));
dht.push(...box(2.05,.55,.2,.34,.5,.3),...fins(2.05,.55,.2,.28,.4,.24,6,'z'),...pins(1.97,.0,.2,3,.08,0,.3),...pipe([[1.7,.4,.2],[1.88,.4,.2]],.03,6,.1));
const heads=[()=>[...box(-1.1,.34,1.7,.34,.22,.22),...cyl(-1.17,-.35,1.7,.03,1.4,8,{rings:6}),...cyl(-1.03,-.35,1.7,.03,1.4,8,{rings:6}),...circ(-1.1,.34,1.7,.04,8)],()=>[...box(-.4,.34,1.7,.34,.22,.22),...cyl(-.5,-.35,1.7,.03,1.4,8,{rings:6}),...cyl(-.4,-.35,1.78,.03,1.4,8,{rings:6}),...cyl(-.3,-.35,1.7,.03,1.4,8,{rings:6})],()=>[...cyl(.4,.25,1.7,.08,.5,10,{rings:2}),...cyl(.4,-.2,1.7,.04,.6,8,{rings:3}),...sphere(.4,-.62,1.7,.1,4,8)],()=>[...cyl(1.1,.3,1.7,.08,.18,10),...cyl(1.1,-.42,1.7,.035,1.25,8,{rings:6}),...circ(1.1,-1.04,1.7,.05,8)]];heads.forEach((f,i)=>pr[i].push(...f()));
soil.push(...box(0,-.55,1.7,3.4,1,1.3),...rect(0,-.25,1.7,3.4,1.3),...rect(0,-.5,1.7,3.4,1.3),...rect(0,-.78,1.7,3.4,1.3));for(let i=0;i<22;i++)soil.push(...circ(-1.5+rnd(i)*3,-.3-rnd(i+40)*.7,1.2+rnd(i+80)*1,.03+rnd(i+9)*.04,6));
PX.forEach((x,i)=>flows.push({pts:[[x,-.25,1.7],[x,.3,1.7],[x,.3,.62],[-.8+i*.1,.3,.34]],sp:.22+i*.02,n:1,c:0}));flows.push({pts:[[-.45,.3,.05],[-.05,.3,.05]],sp:.5,n:2,c:1},{pts:[[.5,.3,.05],[.85,.3,-.2]],sp:.5,n:2,c:1},{pts:[[1.58,.3,-.25],[1.58,2.2,-.25]],sp:.45,n:2,c:1});
return{r:3.2,ctr:[0,.6,.5],cam:{yaw:.7,pit:.5},parts:[P('SENS ESP · ESP32-WROOM',1,e1,[-.8,.4,.05],[-.2,.9,0]),P('GSM ESP · ESP32-WROOM',1,e2,[.1,.4,.05],[0,.9,0]),P('12 V to 5.1 V buck converter',0,buck,[-1.35,.45,-.45],[-.6,.7,-.3]),P('SIM7600X · 4G/GSM + antenna mast',0,sim,[1.58,1.6,-.25],[.5,.5,-.3]),P('RS485 Modbus bridges + terminals',0,rs,[.3,.3,.62],[0,.3,.5]),P('Soil 4-in-1 · temp, moisture, EC, pH',0,pr[0],[-1.1,.4,1.7],[0,.1,.7]),P('NPK probe · N, P, K',0,pr[1],[-.4,.4,1.7],[0,.1,.7]),P('pH glass electrode',0,pr[2],[.4,.4,1.7],[0,.1,.7]),P('DS18B20 · water temperature',0,pr[3],[1.1,.4,1.7],[0,.1,.7]),P('DHT22 · air temperature and humidity',0,dht,[2.05,.9,.2],[.9,.3,0]),P('Solar PV array (optional)',0,sol,[-.5,1.45,-.9],[0,1,-.8]),P('Weatherproof enclosure + PCB',0,sh.concat(pcb),[0,.95,0],[0,.1,0]),P('Soil cross-section',0,soil,[0,-1.05,1.7],[0,-.7,.3])],flows,rings:[{c:[1.58,2.2,-.25],r0:.1,r1:1.3,per:2,ax:'y'}]}};
M.armor=()=>{const wheel=x=>{const o=[];for(const z of[-.1,.1])o.push(...circ(x,.62,z,.62,40,'z'),...circ(x,.62,z,.5,40,'z'));o.push(...circ(x,.62,0,.4,32,'z'),...circ(x,.62,0,.1,12,'z'),...cyl(x,.62,0,.07,.34,10,{ax:'z'}));for(let i=0;i<18;i++){const a=i/18*T;o.push([x+Math.cos(a)*.1,.62+Math.sin(a)*.1,0,x+Math.cos(a+.25)*.4,.62+Math.sin(a+.25)*.4,0])}for(let i=0;i<36;i++){const a=i/36*T;for(const z of[-.1,.1])o.push([x+Math.cos(a)*.5,.62+Math.sin(a)*.5,z,x+Math.cos(a)*.62,.62+Math.sin(a)*.62,z])}return o};
const both=p=>[...poly(p.map(q=>[q[0],q[1],.12])),...poly(p.map(q=>[q[0],q[1],-.12]))];
const bike=[...wheel(1.2),...wheel(-1.2),...both([[.85,1.25],[.1,1.1],[-.5,.85],[-.45,.55]]),...both([[.85,1.25],[.45,.5],[-.45,.45]]),...both([[.78,1.4],[1.2,.62]]),...both([[-.45,.55],[-1.2,.62]]),...both([[-.5,.85],[-1.2,.62]]),...box(-.05,.55,0,.75,.5,.36),...cyl(.05,.95,0,.17,.3,12,{rings:2}),...fins(.05,1.0,0,.4,.2,.34,6,'x'),...gear(-.05,.5,.2,.16,12,.04,{ax:'z'}),...gear(-1.2,.62,.2,.22,18,.03,{ax:'z'}),sg([-.05,.66,.19],[-1.2,.84,.19]),sg([-.05,.34,.19],[-1.2,.4,.19]),...box(.25,1.28,0,.85,.32,.42),...box(-.55,1.1,0,.85,.1,.34),...cyl(1.05,1.1,0,.14,.12,14,{ax:'x',rings:1}),...pipe([[.85,1.3,-.55],[.85,1.3,.55]],.025,6,.1),...pipe([[.3,.35,.2],[-.6,.28,.22],[-1.5,.4,.22]],.07,10,.2),...spring(-.75,.78,0,.06,.45,6),...circ(1.2,.62,.16,.24,24,'z')];
const ph=[...box(.8,1.58,0,.06,.34,.2),...rectV(.84,1.58,0,.16,.26,'x'),...circ(.84,1.58,0,.04,10,'x'),...poly([[.85,1.4,0],[.82,1.3,0]]),...pipe([[.85,1.36,0],[.85,1.3,0]],.02,6,.05)];
const bound=[...circ(0,.01,0,3,90),...circ(0,.01,0,2.85,90)];for(let i=0;i<72;i++){const a=i/72*T;bound.push([Math.cos(a)*2.85,.01,Math.sin(a)*2.85,Math.cos(a)*3,.01,Math.sin(a)*3])}
const mini=(x,z)=>[...box(x,.2,z,.5,.14,.2),...circ(x-.22,.15,z,.14,12,'z'),...circ(x+.22,.15,z,.14,12,'z'),...poly([[x,.62,z],[x-.14,.36,z-.14],[x+.14,.36,z-.14]],1),...poly([[x,.62,z],[x-.14,.36,z+.14],[x+.14,.36,z+.14]],1),...poly([[x,.62,z],[x+.14,.36,z-.14],[x+.14,.36,z+.14]],1),...circ(x,.01,z,.4,18),...circ(x,.01,z,.6,24)];
const riders=[...mini(-2.1,-1.8),...mini(2.3,-1.6),...mini(.5,2.3),sg([-2.1,.1,-1.8],[-1.2,.1,-.2]),sg([2.3,.1,-1.6],[1.4,.1,-.3]),sg([.5,.1,2.3],[.3,.1,.7])];
const sep=[...mini(-2.9,2.9),...circ(-2.9,.9,2.9,.2,16),sg([-2.9,.7,2.9],[-2.9,.55,2.9]),sg([-2.9,1.0,2.9],[-2.9,1.1,2.9]),...poly([[-2.9,.1,2.9],[-2.3,.1,2.0]])];
const esc=[...pipe([[.8,1.78,0],[.8,2.1,0]],.02,6,.1)];[[.42,2.15],[.62,2.5],[.86,2.85]].forEach(([r,y])=>{esc.push(...circ(.8,y,0,r,40),...circ(.8,y,0,r*.86,40));for(let i=0;i<24;i++){const a=i/24*T;esc.push([.8+Math.cos(a)*r*.86,y,Math.sin(a)*r*.86,.8+Math.cos(a)*r,y,Math.sin(a)*r])}for(let i=0;i<4;i++){const a=i/4*T;esc.push([.8,y,0,.8+Math.cos(a)*r*.86,y,Math.sin(a)*r*.86])}});for(let i=0;i<30;i++){const a=i/30*T;esc.push([.8+Math.cos(a)*.5,2.5,Math.sin(a)*.5,.8+Math.cos(a)*.58,2.5,Math.sin(a)*.58])}esc.push(...sphere(.8,2.5,0,.1,3,6));
const burst=[...sphere(2.1,.8,0,.28,3,8)];for(let i=0;i<16;i++){const a=i/16*T,e=i%2?.55:.9;burst.push([2.1+Math.cos(a)*.3,.8+Math.sin(a*2)*.2,Math.sin(a)*.3,2.1+Math.cos(a)*e,.8+Math.sin(a*2)*.4,Math.sin(a)*e])}
return{r:3.6,ctr:[0,1.3,0],cam:{yaw:.55,pit:.5},parts:[P('Rider phone · sensors, no internet needed',1,ph,[.8,1.7,0],[0,.5,0]),P('Motorcycle in the group ride',0,bike,[-.5,1.1,0],[0,.1,0]),P('Group boundary ring',0,bound,[3,.01,0],[0,-.2,0]),P('Riders tracked inside the group',0,riders,[2.3,.7,-1.6],[0,.4,0]),P('Separated rider · flagged',1,sep,[-2.9,1.1,2.9],[0,.6,0]),P('Escalation: warn · check · 30 s · SOS',1,esc,[.8,2.85,.86],[0,1.2,0]),P('Crash impact · hard hit detected',1,burst,[2.1,1.1,0],[.7,.4,0])],flows:[{pts:[[.8,1.7,0],[.8,2.85,0],[-1.5,3.2,1.4],[-2.9,1,2.9]],sp:.22,n:2,c:1}],rings:[{c:[2.1,.8,0],r0:.3,r1:1.2,per:1.8,ax:'x'},{c:[.8,.01,0],r0:.5,r1:3,per:3.4,ax:'y'}]}};
M.nutri=()=>{const soil=[...box(0,-.6,0,4.2,1.2,2.4),...rect(0,-.3,0,4.2,2.4),...rect(0,-.65,0,4.2,2.4),...rect(0,-.95,0,4.2,2.4)];for(let i=0;i<28;i++)soil.push(...circ(-2+rnd(i)*4,-.2-rnd(i+30)*.95,-1+rnd(i+60)*2,.03+rnd(i+5)*.04,6));
const plant=[...pipe([[0,0,.2],[.05,.5,.18],[-.05,1,.2],[0,1.4,.15]],.035,6,.14)];[[.05,.5,1],[-.05,.8,-1],[.02,1.1,1],[0,1.4,-1]].forEach(([x,y,s],i)=>plant.push(...poly([[x,y,.2],[x+.3*s,y+.12,.2+.1*s],[x+.55*s,y+.05,.2+.1*s],[x+.3*s,y-.08,.2]],1)));
for(let r=0;r<9;r++){const a=r/9*Math.PI+.2;plant.push(...poly([[0,0,.2],[Math.cos(a)*.4,-.3,.2+Math.sin(a)*.15],[Math.cos(a)*.8,-.7-rnd(r)*.2,.2+Math.sin(a)*.3]]))}
const probes=[],PP=[[-1.6,.6],[-.9,-.6],[1,.6],[1.6,-.5]];PP.forEach(([x,z])=>probes.push(...cyl(x,.35,z,.06,1.4,8,{rings:6}),...circ(x,1.1,z,.1,10),...cyl(x,-.45,z,.02,.6,6)));
const fsmu=[...box(2.3,.75,-.2,.7,1.1,.5),...rectV(2.3,.95,.07,.5,.4,'z'),...textV(2.3,.95,.075,.4,4,.08,4),...circ(2.15,.5,.07,.04,8,'z'),...circ(2.3,.5,.07,.04,8,'z'),...circ(2.45,.5,.07,.04,8,'z'),...cyl(2.5,1.7,-.3,.025,1.1,6,{rings:5}),...circ(2.5,2.25,-.3,.15,12)];PP.forEach(([x,z])=>fsmu.push(...pipe([[x,1.1,z],[x,1.5,z],[2.0,1.5,-.2],[2.0,.9,-.2]],.02,6,.2)));
const pi=[...box(-2.2,1.5,-1,1.2,.08,.8),...box(-2.2,1.58,-1,.4,.12,.4),...pins(-2.75,1.54,-1.25,20,.06,0,.1),...pins(-2.75,1.54,-1.18,20,.06,0,.1),...box(-1.7,1.6,-.8,.3,.2,.28),...box(-1.7,1.6,-1.2,.3,.2,.28),...box(-2.6,1.6,-.7,.2,.16,.2)];
const api=[];for(let i=0;i<3;i++)api.push(...box(0,1.9+i*.2,-1.3,1.2,.14,.8),...pins(-.5,2.04+i*.2,-1.0,6,.2,0,.04));
const db=[];for(let i=0;i<3;i++)db.push(...cyl(2.3,1.9+i*.22,-1.5,.38,.18,18,{rings:0}));db.push(...circ(2.3,2.65,-1.5,.38,18));
const ml=[];const nodes=[[[0,3.3,-1.3]],[[-.5,2.95,-1.3],[.5,2.95,-1.3]],[[-.8,2.6,-1.3],[-.2,2.6,-1.3],[.2,2.6,-1.3],[.8,2.6,-1.3]]];nodes.flat().forEach(p=>ml.push(...circ(p[0],p[1],p[2],.08,10,'z')));ml.push(...poly([[0,3.3,-1.3],[-.5,2.95,-1.3],[-.8,2.6,-1.3]]),...poly([[-.5,2.95,-1.3],[-.2,2.6,-1.3]]),...poly([[0,3.3,-1.3],[.5,2.95,-1.3],[.2,2.6,-1.3]]),...poly([[.5,2.95,-1.3],[.8,2.6,-1.3]]));
const wires=[...pipe([[-1.6,1.1,.6],[-1.6,1.5,0],[-2.2,1.5,-.6]],.02,6,.2),...pipe([[2.3,.2,-.2],[2.3,.2,-1.0],[2.3,1.7,-1.5]],.025,6,.2),...pipe([[-1.5,1.55,-1.2],[-.6,1.9,-1.3]],.02,6,.2),...pipe([[.6,2.2,-1.3],[1.9,2.2,-1.5]],.02,6,.2),...pipe([[0,2.3,-1.3],[0,2.6,-1.3]],.02,6,.1)];
return{r:3.5,ctr:[0,.9,-.2],cam:{yaw:.55,pit:.45},parts:[P('Soil cross-section · strata and roots',0,soil,[0,-1.2,.9],[0,-.8,0]),P('Crop recommendation · sprout',1,plant,[.5,1.1,.2],[0,.6,.3]),P('Soil probes in the field',0,probes,[-1.6,1.2,.6],[0,.4,.6]),P('FSMU · full-scale monitoring unit',0,fsmu,[2.3,1.4,-.2],[.9,.3,.2]),P('Raspberry Pi · experiments rig',0,pi,[-2.2,1.65,-1],[-.8,.7,-.2]),P('Flask API service',0,api,[0,2.5,-1.3],[0,.6,0]),P('Supabase · Postgres store',0,db,[2.3,2.2,-1.5],[.8,.5,-.2]),P('scikit-learn model · decision tree',1,ml,[0,3.3,-1.3],[0,1,0]),P('Data path · probes to model',0,wires,null,[0,0,0])],flows:[{pts:[[-1.6,1.1,.6],[-1.6,1.5,0],[-2.2,1.5,-.6]],sp:.3,n:2,c:0},{pts:[[-1.5,1.55,-1.2],[-.6,1.9,-1.3]],sp:.3,n:2,c:0},{pts:[[0,2.3,-1.3],[0,2.9,-1.3],[.5,2.95,-1.3],[.2,2.6,-1.3]],sp:.3,n:2,c:1},{pts:[[0,2.6,-1.3],[.5,1.3,.2]],sp:.25,n:2,c:1}],rings:[{c:[0,.02,.2],r0:.3,r1:1.5,per:3,ax:'y'}]}};
M.saas=()=>{const mk=(y,w,d)=>[...box(0,y,0,w,.14,d),...rect(0,y+.07,0,w-.2,d-.2)];
const store=[...mk(0,3,2.4),...cyl(-.8,.3,0,.45,.4,20,{rings:1}),...cyl(0,.3,0,.45,.4,20,{rings:1}),...cyl(.8,.3,0,.45,.4,20,{rings:1}),...text(0,.08,.95,2.2,1,.1,3)];
const bill=[...mk(1.3,3,2.4),...dial(-.9,1.8,.1,.5,12),...needle(-.9,1.8,.1,.4,4.4),...dial(0,1.8,.1,.5,12),...needle(0,1.8,.1,.4,5.4)];for(let i=0;i<5;i++)bill.push(...cyl(1,1.45+i*.07,0,.3,.05,18));bill.push(...cyl(1.1,1.9,.7,.22,.08,16,{ax:'x'}),...cyl(.5,1.9,.7,.22,.08,16,{ax:'x'}));
const auth=[...mk(2.6,3,2.4),...box(-.7,2.95,0,.7,.5,.2),...circ(-.7,3.45,0,.2,14,'z',0,Math.PI),sg([-.9,3.2,0],[-.9,3.45,0]),sg([-.5,3.2,0],[-.5,3.45,0]),...circ(-.7,3.0,.105,.05,8,'z')];for(let i=0;i<4;i++)auth.push(...rect(.5,2.72+i*.06,.1,1.4-i*.05,.9),...text(.5,2.72+i*.06+.02,.1,1.1,4,.2,i+8));
const apps=[];[[-.9,-.4,.5],[0,.5,.6],[.9,-.3,.45],[.35,.7,.4],[-.5,.6,.38]].forEach(([x,z,s])=>{apps.push(...box(x,3.55+s/2+.1,z*.6,s,s,s),...rect(x,3.55+s+.1,z*.6,s*.7,s*.7),...fins(x,3.55+s+.14,z*.6,s*.6,.05,s*.6,3,'x'))});
const pil=[];for(const sx of[-1,1])for(const sz of[-1,1])for(const y of[0,1.3,2.6])pil.push(...cyl(sx*1.35,y+.67,sz*.95,.06,1.1,8,{rings:3}));
const pipes=[...pipe([[0,3.45,.5],[0,3.1,1],[1.35,2.6,1],[1.35,.2,1]],.04,8,.18),...pipe([[-.2,3.45,-.3],[-1.2,3.1,-.6],[-1.35,.2,-.95]],.04,8,.18)];
return{r:3.4,ctr:[0,1.8,0],cam:{yaw:.65,pit:.4},parts:[P('SQLite storage',0,store,[1.5,.2,0],[0,-.5,0]),P('Plan limits and Stripe / Razorpay billing',0,bill,[1.5,1.5,0],[0,0,0]),P('Accounts, sessions, CSRF',0,auth,[-1.5,3,0],[0,.5,0]),P('Small B2B apps on one platform',1,apps,[0,4.5,0],[0,1.1,0]),P('Zero-dependency Node 22 spine',0,pil.concat(pipes),null,[0,0,0])],flows:[{pts:[[0,3.45,.5],[0,3.1,1],[1.35,2.6,1],[1.35,.2,1]],sp:.25,n:3,c:1},{pts:[[-.2,3.45,-.3],[-1.2,3.1,-.6],[-1.35,.2,-.95]],sp:.22,n:2,c:0}],rings:[{c:[0,4.2,0],r0:.3,r1:1.4,per:3,ax:'y'}]}};
M.resume=()=>{const pages=[];for(let i=0;i<7;i++){const x=-2.2+i*.16,z=-.5+i*.02;pages.push(...rectV(x,1,0+z,.9,1.2,'x'),...textV(x,.95,0+z,.7,6,.14,i*5))}
const pg=(x,y,z)=>[...rectV(x,y,z,.9,1.2,'x'),...textV(x,y-.1,z,.6,6,.14,x*7),...rectV(x,y+.38,z+.28,.22,.22,'x')];
const fun=[...cone(-.9,1.2,0,1.1,.3,1.2,20,6),...circ(-.9,1.8,0,1.1,24)];
const match=[...pg(.5,1.6,-.7),...pg(.5,1.6,.5),sg([.5,1.8,-.3],[.5,1.8,.1]),sg([.5,1.4,-.3],[.5,1.4,.1]),...torus(.5,1.6,-.1,.28,.04,16,5),sg([.5,1.35,.1],[.5,1.1,.35])];
const score=[...slab(2.2,0,0,1.6,2.6,4,6)];[.9,.6,1.3,.8,1.1].forEach((h,i)=>score.push(...box(2.2,h/2,-1+i*.5,.7,h,.32),...fins(2.2,h/2,-1+i*.5,.7,h,.32,3,'x')));
const top=[...pg(2.2,1.9,-1.5),...circ(2.2,2.8,-1.5,.2,5),...poly([[2.2,2.95,-1.5],[2.24,2.82,-1.5],[2.4,2.82,-1.5],[2.27,2.72,-1.5],[2.32,2.58,-1.5],[2.2,2.66,-1.5],[2.08,2.58,-1.5],[2.13,2.72,-1.5],[2,2.82,-1.5],[2.16,2.82,-1.5]],1)];
const cache=[];for(let i=0;i<3;i++)cache.push(...cyl(-.9,.2+i*.22,-1.4,.4,.18,18));cache.push(...text(-.9,.9,-1.4,.5,1,.1,2));
const flows=[{pts:[[-1.9,1,0],[-.9,1.5,0],[-.9,.7,0],[0,1.6,.1],[.5,1.6,-.1],[1.8,1.4,-.1],[2.2,.5,-.1]],sp:.14,n:3,c:1}];
return{r:3.5,ctr:[0,1.3,0],cam:{yaw:.6,pit:.45},parts:[P('Resume PDFs · folders or Google Drive',0,pages,[-2.2,1.7,-.5],[-.8,0,0]),P('Funnel · extract and match',0,fun,[-.9,1.9,.7],[0,.5,0]),P('Exact email → fuzzy name → timestamp',1,match,[.5,2.3,-.1],[0,.8,0]),P('Explainable 0–100 score, per criterion',0,score,[2.2,1.3,-1],[.5,0,0]),P('Top-ranked candidate',1,top,[2.2,2.6,-1.5],[.5,.8,0]),P('Parsed-resume cache · content hash',0,cache,[-.9,.9,-1.4],[0,-.3,-.5])],flows,rings:[{c:[.5,.9,-.1],r0:.2,r1:1,per:2.4,ax:'y'}]}};
M.doc=()=>{const pdf=[];for(let i=0;i<5;i++)pdf.push(...rect(-2.4,.04*i+.02,0,1.1,1.4),...text(-2.4,.04*i+.02,0,.9,8,.16,i*4+2));
const chunk=[];for(let i=0;i<4;i++)for(let j=0;j<3;j++)chunk.push(...box(-1.05+i*.34,.12,-.4+j*.4,.28,.1+rnd(i*3+j)*.1,.32));
const blade=[...box(-1.5,.6,0,.05,.9,1.5),...fins(-1.5,.2,0,.05,.4,1.4,9,'z')];
const idx=[...slab(.2,-.02,0,2.2,2.2,8,8)];for(let i=0;i<48;i++){const x=.2+(rnd(i)-.5)*2,z=(rnd(i+50)-.5)*2,y=.05+rnd(i+90)*.5;idx.push(...circ(x,y,z,.035,6,'y'),[x,0,z,x,y,z])}
idx.push(...sphere(.2,.45,.1,.12,3,6),sg([.2,.45,.1],[-.8,1.4,.9]));
const core=[...sphere(2.2,1.1,0,.55,6,10),...sphere(2.2,1.1,0,.3,4,6)];[-.45,0,.45].forEach(x=>{for(let k=0;k<5;k++)core.push(...circ(2.2+x,.75+k*.18,-.55+(x+.45)*.0,.04,6,'z'))});
const cage=[...box(2.2,1.1,0,1.9,1.9,1.9),...box(2.2,1.1,0,1.7,1.7,1.7)];for(let i=0;i<6;i++)cage.push(...rect(2.2,.2+i*.34,0,1.9,1.9));
const cut=[...pipe([[3.15,.4,0],[3.6,.4,0],[3.9,.5,.3]],.04,8,.16),sg([4.0,.4,.2],[4.25,.6,.4]),sg([4.0,.6,.4],[4.25,.4,.2])];
const ui=[...box(.2,2.2,-1.6,2.4,1.4,.08),...rectV(.2,2.2,-1.55,2.2,1.2,'z'),...rectV(-.4,2.4,-1.55,1.0,.3,'z'),...textV(-.4,2.4,-1.545,.8,2,.08,3),...rectV(.6,2.0,-1.55,1.0,.3,'z'),...textV(.6,2.0,-1.545,.8,2,.08,9),...rectV(.2,1.7,-1.55,1.8,.2,'z')];
return{r:3.5,ctr:[.7,1,0],cam:{yaw:.55,pit:.5},parts:[P('PDF pages · the only input',0,pdf,[-2.4,.35,0],[-.7,0,0]),P('Chunker · passages',0,chunk.concat(blade),[-1.05,.45,-.4],[-.3,.5,0]),P('Semantic index · chunks matched to the question',1,idx,[.2,.7,.1],[0,.5,0]),P('Local model · Ollama',1,core,[2.2,1.8,0],[0,.8,0]),P('Sealed on-device cage',0,cage,[3.15,1.9,.9],[.6,.4,0]),P('No external APIs · cable cut',0,cut,[3.9,.8,.3],[.8,0,0]),P('Streamlit chat · answer shown locally',0,ui,[.2,3,-1.6],[0,.8,-.4])],flows:[{pts:[[-2.4,.3,0],[-1.2,.3,0],[-.2,.3,0],[.2,.6,.1],[1.5,1.1,0]],sp:.16,n:3,c:1},{pts:[[2.2,1.1,0],[2.2,1.1,-1],[.8,2.0,-1.55]],sp:.2,n:2,c:0}],rings:[{c:[2.2,1.1,0],r0:.7,r1:1.5,per:3,ax:'y'}]}};
M.fund=()=>{const ph=[...box(-2.4,.9,0,.7,1.4,.08),...rectV(-2.4,.9,.05,.6,1.25,'z'),...qrV(-2.4,.95,.06,.45,11,5),...textV(-2.4,.45,.06,.4,2,.06,2)];
const cart=[...cone(-1.1,.55,0,.3,.5,.5,18,4),...circ(-1.1,1.1,0,.35,14,'z',0,Math.PI),...circ(-1.3,.2,.3,.07,8,'z'),...circ(-.9,.2,.3,.07,8,'z')];for(let i=0;i<3;i++)cart.push(...box(-1.1+(i-1)*.22,.9+i*.02,0,.14,.18,.14));
const coin=[];for(let i=0;i<6;i++)coin.push(...cyl(.1,.05+i*.06,0,.32,.05,24),...circ(.1,.08+i*.06,0,.22,20));coin.push(...cyl(.1,.7,.9,.3,.05,24,{ax:'z'}),...circ(.1,.7,.93,.2,20,'z'));
const rc=[...poly([[1,.2,-.5],[1,1.7,-.5],[1,1.7,.5],[1,.2,.5]]),...poly([[1,.2,-.5],[1,.1,-.4],[1,.2,-.3],[1,.1,-.2],[1,.2,-.1],[1,.1,0],[1,.2,.1],[1,.1,.2],[1,.2,.3],[1,.1,.4],[1,.2,.5]]),...textV(1,1.5,0,.8,4,.12,6)];for(let i=0;i<14;i++)rc.push([1,.5,-.4+i*.06,1,.5+rnd(i)*.25+.1,-.4+i*.06]);rc.push(...rectV(1.25,.9,0,.5,.5,'x'));
const adm=[...box(2.4,1.2,0,1.4,.9,.08),...rectV(2.4,1.2,.05,1.3,.8,'z'),...cyl(2.4,.55,0,.07,.4,10),...box(2.4,.34,0,.7,.06,.4)];for(let i=0;i<5;i++)adm.push(...rectV(2.15,1.45-i*.14,.06,.5,.08,'z'));const chk=[...poly([[2.7,1.1,.07],[2.8,1.0,.07],[3.0,1.3,.07]])];adm.push(...rectV(2.85,1.2,.06,.3,.3,'z'),...rectV(2.7,.95,.06,.4,.12,'z'));
const db=[];for(let i=0;i<3;i++)db.push(...cyl(2.4,.1+i*.26,-1.4,.4,.2,18));
const key=[...torus(1.1,2.3,-.5,.16,.04,12,5),...pipe([[1.26,2.3,-.5],[1.9,2.3,-.5]],.03,8,.1),sg([1.7,2.3,-.5],[1.7,2.15,-.5]),sg([1.85,2.3,-.5],[1.85,2.15,-.5])];
return{r:3.5,ctr:[0,1,0],cam:{yaw:.5,pit:.42},parts:[P('Student phone · UPI QR',0,ph,[-2.4,1.7,0],[-.6,.2,0]),P('Cart of college events',0,cart,[-1.1,1.2,0],[-.3,.4,0]),P('UPI payment',1,coin,[.1,.6,0],[0,.4,.3]),P('UTR + screenshot proof',0,rc,[1,1.8,0],[0,.4,0]),P('Admin review panel',1,adm.concat(chk),[2.4,1.9,0],[.5,.2,0]),P('MongoDB · payment status',0,db,[2.4,1.1,-1.4],[.4,0,-.5]),P('JWT session',0,key,[1.1,2.5,-.5],[0,.6,0])],flows:[{pts:[[-2.4,.9,.2],[-1.1,.9,.2],[.1,.4,0],[1,.8,0],[2.2,1.2,.1]],sp:.16,n:3,c:1},{pts:[[2.4,.9,.1],[2.4,.4,-1.4]],sp:.3,n:2,c:0}],rings:[{c:[.1,.4,0],r0:.35,r1:1.2,per:2.4,ax:'y'}]}};
M.solo=()=>{const st=[],pips=[],ranks=6;for(let i=0;i<ranks;i++){const h=.28*(i+1),x=-2+i*.72;st.push(...box(x,h/2,0,.72,h,1.5),...fins(x,h/2,0,.72,h,1.5,3,'x'));for(let k=0;k<=i;k++)pips.push(...circ(x,h+.01,-.5+k*.2,.05,8))}
const fig=human(-.6,.28*3,0,.9);
const gate=[...cyl(2.4,1.0,-.8,.08,2,8,{rings:5}),...cyl(2.4,1.0,.8,.08,2,8,{rings:5}),...circ(2.4,2.0,0,.8,24,'x',0,Math.PI),...circ(2.4,2.0,0,.65,20,'x',0,Math.PI)];for(let i=1;i<7;i++)gate.push(...circ(2.4,1.2,0,.1*i,18,'x'));
const gauge=[...dial(-2.6,2.4,-1.2,.7,20),...needle(-2.6,2.4,-1.2,.55,5.2),...circ(-2.6,2.4,-1.2,.2,12,'z'),...cyl(-2.6,1.4,-1.2,.05,1.6,8,{rings:4}),...box(-2.6,.6,-1.2,.7,.1,.5)];
const xp=[];for(let i=0;i<5;i++)xp.push(...box(-1.6+i*.5,3.1,-1.6,.34,.12,.14),...box(-1.6+i*.5,3.1,-1.6,.24,.06,.08));
const dev=[...box(-1.6,.1,-2.1,.5,.16,.8),...box(-.6,.1,-2.1,.9,.16,.6),...rectV(-.6,.55,-2.1,.9,.55,'z'),...textV(-.6,.55,-2.09,.7,4,.1,5),...box(.5,.1,-2.1,.9,.16,.6),...rectV(.5,.55,-2.1,.9,.55,'z'),...textV(.5,.55,-2.09,.7,4,.1,7),...rectV(-1.6,.6,-2.1,.38,.7,'z')];
const grid=slab(.2,0,0,6.8,4.6,17,11);
return{r:3.6,ctr:[0,1.3,0],cam:{yaw:.55,pit:.45},parts:[P('Neon grid · the dungeon floor',0,grid,null,[0,-.5,0]),P('Rank steps · E up to S',0,st.concat(pips),[-2,.4,.9],[0,.1,0]),P('Hunter · five tasks clear a level',1,fig,[-.6,2.2,0],[0,1,0]),P('Power rating gauge',0,gauge,[-2.6,3.2,-1.2],[-.4,.6,0]),P('S-rank gate',1,gate,[2.4,2.9,0],[.6,.5,0]),P('Level progress · XP segments',0,xp,[-.6,3.3,-1.6],[0,.8,0]),P('Three builds · Flask, TypeScript, Flutter',0,dev,[-.6,1.2,-2.1],[0,.2,-.7])],flows:[{pts:[[-1.8,.35,0],[-1.1,.7,0],[-.4,1.0,0],[.3,1.4,0],[1,1.7,0],[1.7,1.4,0],[2.4,1.2,0]],sp:.16,n:3,c:1}],rings:[{c:[2.4,1.2,0],r0:.2,r1:1,per:2.2,ax:'x'}]}};
M.pie=()=>{const ch=[...box(0,1.05,0,2.6,2.1,1.8),...box(0,1.05,0,2.42,1.92,1.62)];
const tray=[...box(0,.22,0,2.1,.16,1.4),...rect(0,.31,0,1.9,1.2)];
const plants=[];[[-.65,-.3],[0,-.3],[.65,-.3],[-.65,.3],[0,.3],[.65,.3]].forEach(([x,z])=>{plants.push(...cyl(x,.55,z,.04,.45,6),...circ(x,.8,z,.14,8),...circ(x,.65,z,.1,8))});
const hvac=[...box(-1.65,1.25,0,.55,1.3,.9),...fins(-1.65,1.25,0,.45,1.1,.8,6,'y'),...cyl(-1.65,1.95,0,.18,.18,12),...pipe([[-1.38,1.6,0],[-1.1,1.6,0]],.04,8,.1)];
const aris=[...box(1.65,.65,0,.6,.7,.7),...pins(1.4,.98,-.2,6,.08,0,.06),...cyl(1.65,1.35,0,.03,.6,8,{rings:3})];
const cloud=[...box(0,2.85,-.4,1.4,.45,.9),...rect(0,3.1,-.4,1.2,.7),...torus(0,2.85,-.4,.28,.04,12,5)];
const bus=[...pipe([[1.65,1,0],[1.65,2.4,-.4],[.7,2.85,-.4]],.03,8,.15),...pipe([[-1.65,1.9,0],[-1.65,2.4,-.4],[-.7,2.85,-.4]],.03,8,.15)];
return{r:3.5,ctr:[0,1.25,0],cam:{yaw:.58,pit:.44},parts:[P('Controlled growth chamber',0,ch,[0,1.2,0],[0,-.3,0]),P('Hydroponic / soil tray + crops',1,tray.concat(plants),[0,.6,0],[0,.1,0]),P('Automated climate control',0,hvac,[-1.65,1.6,0],[-.7,.3,0]),P('A-RIS hardware validation node',1,aris,[1.65,1.1,0],[.7,.2,0]),P('Encrypted cloud sync & analytics',0,cloud,[0,3.1,-.4],[0,.9,0]),P('Telemetry & dataset pipeline',0,bus,null,[0,0,0])],flows:[{pts:[[-1.65,1.25,0],[0,.8,0],[1.65,.65,0],[1.65,2.4,-.4],[0,2.85,-.4]],sp:.2,n:3,c:1}],rings:[{c:[0,2.85,-.4],r0:.35,r1:1.1,per:2.4,ax:'y'}]}};
const hexRgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const view=(cv,M0,o={})=>{const GL=o.glow??1,g=cv.getContext('2d'),acc=hexRgb(o.acc||'#ff5a36'),RM=matchMedia('(prefers-reduced-motion:reduce)').matches,R=M0.r||3,ctr=M0.ctr||[0,0,0],parts=M0.parts;
let W=1,H=1,dpr=1,yaw=M0.cam.yaw,pit=M0.cam.pit,ex=o.explode||0,exT=ex,hl=-1,drag=false,moved=0,lx=0,ly=0,run=false,raf=0,last=0,t=0,cx=0,cy=0,U=1,tags=[];
const size=()=>{dpr=Math.min(o.dpr||2,devicePixelRatio||1);const b=cv.getBoundingClientRect();W=b.width||300;H=b.height||200;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);g.setTransform(dpr,0,0,dpr,0,0)};
const prj=(x,y,z)=>{x-=ctr[0];y-=ctr[1];z-=ctr[2];const c=Math.cos(yaw),s=Math.sin(yaw),x1=x*c+z*s,z1=-x*s+z*c,cp=Math.cos(pit),sp=Math.sin(pit),y2=y*cp-z1*sp,z2=y*sp+z1*cp,k=R*3.4/(R*3.4-z2);return[cx+x1*U*k,cy-y2*U*k,z2]};
const col=(rgb,a,mix=0)=>`rgba(${rgb.map(v=>v+(255-v)*mix|0).join(',')},${Math.max(0,Math.min(1,a)).toFixed(3)})`;
const WH=[245,245,242];
const draw=(segs,off,rgb,a,lw)=>{const B=[new Path2D(),new Path2D(),new Path2D()],zr=R*.28;for(let i=0;i<segs.length;i++){const s=segs[i],A=prj(s[0]+off[0],s[1]+off[1],s[2]+off[2]),C=prj(s[3]+off[0],s[4]+off[1],s[5]+off[2]),z=(A[2]+C[2])/2,b=z<-zr?0:z<zr?1:2;B[b].moveTo(A[0],A[1]);B[b].lineTo(C[0],C[1])}
g.lineWidth=.7*lw;g.strokeStyle=col(rgb,.2*a);g.stroke(B[0]);g.lineWidth=.9*lw;g.strokeStyle=col(rgb,.45*a);g.stroke(B[1]);g.lineWidth=3.2*lw;g.strokeStyle=col(rgb,.05*a*GL);g.stroke(B[1]);
g.lineWidth=7*lw;g.strokeStyle=col(rgb,.045*a*GL);g.stroke(B[2]);g.lineWidth=3.4*lw;g.strokeStyle=col(rgb,.13*a*GL);g.stroke(B[2]);g.lineWidth=1.15*lw;g.strokeStyle=col(rgb,(.62+.33*GL)*a,.2);g.stroke(B[2])};
const polyAt=(pts,u)=>{let L=0;const ls=[];for(let i=0;i<pts.length-1;i++){const d=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1],pts[i+1][2]-pts[i][2]);ls.push(d);L+=d}let q=u*L;for(let i=0;i<ls.length;i++){if(q<=ls[i]||i===ls.length-1)return lp(pts[i],pts[i+1],Math.min(1,q/(ls[i]||1)));q-=ls[i]}return pts[0]};
const frame=ms=>{if(!run)return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,(ms-last)/1000||.016);last=ms;if(!RM)t+=dt;if(!drag&&!RM)yaw+=(o.spin??.12)*dt;ex+=(exT-ex)*.09;
cx=W*.5;cy=H*(o.cy??.54);U=Math.min(W,H*1.3)/(R*2.05)*(o.zoom||1);g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);
const hg=g.createRadialGradient(cx,cy,0,cx,cy,Math.max(W,H)*.62);hg.addColorStop(0,col(acc,.2*GL));hg.addColorStop(.5,col(acc,.06*GL));hg.addColorStop(1,col(acc,0));g.fillStyle=hg;g.fillRect(0,0,W,H);
g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round';
const fy=(M0.floor??0);[.5,.8,1.05].forEach((k,i)=>{g.beginPath();for(let j=0;j<=72;j++){const a=j/72*T,p=prj(ctr[0]+Math.cos(a)*R*k,fy-.05-ex*.2,ctr[2]+Math.sin(a)*R*k);j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.lineWidth=.8;g.strokeStyle=col(WH,.1-i*.025);g.stroke()});
g.beginPath();for(let j=0;j<24;j++){const a=j/24*T+t*.05,p=prj(ctr[0]+Math.cos(a)*R*1.05,fy-.05-ex*.2,ctr[2]+Math.sin(a)*R*1.05),q=prj(ctr[0]+Math.cos(a)*R*1.14,fy-.05-ex*.2,ctr[2]+Math.sin(a)*R*1.14);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])}g.lineWidth=1;g.strokeStyle=col(WH,.18);g.stroke();
const dim=hl>=0;parts.forEach((p,i)=>{const off=[p.e[0]*ex,p.e[1]*ex,p.e[2]*ex],on=!dim||hl===i;draw(p.s,off,p.c||hl===i?acc:WH,on?1:.28,hl===i?1.35:1)});
(M0.flows||[]).forEach(f=>{for(let k=0;k<f.n;k++){const u=((t*f.sp+k/f.n)%1);for(let q=0;q<6;q++){const uu=((u-q*.012)+1)%1,p=polyAt(f.pts,uu),s=prj(p[0],p[1]+ex*.15,p[2]);g.fillStyle=col(f.c?acc:WH,(1-q/6)*.7,q?0:.5);g.beginPath();g.arc(s[0],s[1],q?1.6-q*.15:2.4,0,T);g.fill()}const p=polyAt(f.pts,u),s=prj(p[0],p[1]+ex*.15,p[2]),gr=g.createRadialGradient(s[0],s[1],0,s[0],s[1],9);gr.addColorStop(0,col(f.c?acc:WH,.5*GL));gr.addColorStop(1,col(f.c?acc:WH,0));g.fillStyle=gr;g.fillRect(s[0]-9,s[1]-9,18,18)}});
(M0.rings||[]).forEach(r=>{for(let k=0;k<3;k++){const u=((t/r.per)+k/3)%1,rad=r.r0+(r.r1-r.r0)*u;g.beginPath();for(let j=0;j<=48;j++){const a=j/48*T,q=mp(r.ax,r.c[0],r.c[1]+ex*.15,r.c[2],Math.cos(a)*rad,0,Math.sin(a)*rad),s=prj(q[0],q[1],q[2]);j?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1])}g.lineWidth=2.4;g.strokeStyle=col(acc,(1-u)*.18*GL);g.stroke();g.lineWidth=1;g.strokeStyle=col(acc,(1-u)*.85,.2);g.stroke()}});
g.globalCompositeOperation='source-over';tags=[];
if(o.tags){g.font='600 10px "JetBrains Mono",monospace';g.textAlign='center';parts.forEach((p,i)=>{if(!p.a)return;const off=[p.e[0]*ex,p.e[1]*ex,p.e[2]*ex],s=prj(p.a[0]+off[0],p.a[1]+off[1],p.a[2]+off[2]);let dx=s[0]-cx,dy=s[1]-cy,l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const d=30+(i%3)*12;let lx2=s[0]+dx*d,ly2=s[1]+dy*d;lx2=Math.max(16,Math.min(W-16,lx2));ly2=Math.max(16,Math.min(H-16,ly2));const a=Math.atan2(s[1]-ly2,s[0]-lx2),on=hl===i;g.strokeStyle=col(on?acc:WH,on?.95:.38);g.lineWidth=1;g.beginPath();g.moveTo(lx2+Math.cos(a)*9,ly2+Math.sin(a)*9);g.lineTo(s[0],s[1]);g.stroke();g.fillStyle=col(on?acc:WH,on?1:.6);g.beginPath();g.arc(s[0],s[1],2.2,0,T);g.fill();g.fillStyle=on?col(acc,1):'rgba(8,9,9,.88)';g.strokeStyle=col(p.c||on?acc:WH,on?1:.7);g.beginPath();g.arc(lx2,ly2,9,0,T);g.fill();g.stroke();g.fillStyle=on?'#080909':'#fff';g.fillText(String(i+1),lx2,ly2+3.5);tags.push([lx2,ly2,i])})}
};
const start=()=>{if(run)return;run=true;last=performance.now();raf=requestAnimationFrame(frame)},stop=()=>{run=false;cancelAnimationFrame(raf)};
size();const ro=new ResizeObserver(()=>size());ro.observe(cv);
if(o.interactive){cv.style.touchAction='none';cv.addEventListener('pointerdown',e=>{drag=true;moved=0;lx=e.clientX;ly=e.clientY;cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!drag)return;moved+=Math.abs(e.clientX-lx)+Math.abs(e.clientY-ly);yaw+=(e.clientX-lx)*.01;pit=Math.max(-.2,Math.min(1.25,pit+(e.clientY-ly)*.008));lx=e.clientX;ly=e.clientY});cv.addEventListener('pointerup',e=>{drag=false;if(moved<5&&o.onPick){const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,h=tags.find(q=>Math.hypot(q[0]-x,q[1]-y)<13);o.onPick(h?h[2]:-1)}})}
return{start,stop,destroy:()=>{stop();ro.disconnect()},explode:v=>{exT=v},hl:i=>{hl=i},resize:size,get ex(){return exT},parts}};
return{M,view}})();


/* hero-system.js — Pure B&W X-Ray CAD 4-Layer End-to-End Architecture */
(() => {
  const cv = document.querySelector('#rs-canvas');
  if (!cv) return;
  const g = cv.getContext('2d');
  const scene = document.querySelector('#rs-scroll');
  const stageName = document.querySelector('#rs-stage-name');
  const canvasHint = document.querySelector('#rs-canvas-hint');
  const mainCard = document.querySelector('.rs-main');
  const partLabel = document.querySelector('#rs-part-label');
  const layerVal = document.querySelector('#rs-layer-val');
  const stackVal = document.querySelector('#rs-stack-val');
  const logTitle = document.querySelector('#rs-log-title');
  const buildHint = document.querySelector('#rs-build-hint');
  const playbookIndex = document.querySelector('#rs-playbook-index');
  const proofVal = document.querySelector('#rs-proof-val');
  const flowList = document.querySelector('#rs-flow-nodes');
  const flowEdgeGroup = document.querySelector('#rs-flow-edges');
  const stageHint = document.querySelector('#rs-stage-hint');
  const buttons = [...document.querySelectorAll('.rs-steps button')];
  const modeButtons = [...document.querySelectorAll('.rs-mode-switch button')];

  const T = Math.PI * 2;
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ez = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const wh = a => `rgba(255,255,255,${cl(a).toFixed(3)})`;
  const acc = a => `rgba(255,90,54,${cl(a).toFixed(3)})`;

  // CAD Geometry Builders
  const sg = (a, b) => [a[0], a[1], a[2], b[0], b[1], b[2]];
  const box = (cx, cy, cz, w, h, d) => {
    const P = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
      P.push([cx + (x * w) / 2, cy + (y * h) / 2, cz + (z * d) / 2]);
    }
    return [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]].map(([a, b]) => sg(P[a], P[b]));
  };
  const circ = (cx, cy, cz, r, n, pl = 'xz') => {
    const o = [];
    let p0 = null;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * T, c = Math.cos(a) * r, s = Math.sin(a) * r;
      const p = pl === 'xz' ? [cx + c, cy, cz + s] : pl === 'xy' ? [cx + c, cy + s, cz] : [cx, cy + c, cz + s];
      if (p0) o.push(sg(p0, p));
      p0 = p;
    }
    return o;
  };
  const cyl = (cx, cy, cz, r, h, n, rings = 0) => {
    const o = [...circ(cx, cy - h / 2, cz, r, n, 'xz'), ...circ(cx, cy + h / 2, cz, r, n, 'xz')];
    for (let k = 1; k <= rings; k++) {
      o.push(...circ(cx, cy - h / 2 + (h * k) / (rings + 1), cz, r, n, 'xz'));
    }
    for (let i = 0; i < n; i += n > 10 ? 2 : 1) {
      const a = (i / n) * T, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      o.push([x, cy - h / 2, z, x, cy + h / 2, z]);
    }
    return o;
  };
  const fins = (cx, cy, cz, w, h, d, count, axis = 'x') => {
    const o = [];
    for (let i = 0; i < count; i++) {
      const t = -0.5 + i / Math.max(1, count - 1);
      if (axis === 'x') o.push(...box(cx + t * w, cy, cz, 0.015, h, d));
      else o.push(...box(cx, cy, cz + t * d, w, h, 0.015));
    }
    return o;
  };

  // =========================================================
  // 4 MEANINGFUL CAD ARCHITECTURE LAYERS (PURE B&W)
  // =========================================================
  const Y1 = -1.5, Y2 = -0.5, Y3 = 0.5, Y4 = 1.5;

  // LAYER 01: Edge hardware and field telemetry
  // Multi-layer PCB + standoffs + 32-pin ESP32 + SIM7600X + Buck converter + 4 ribbed probes
  const layer1 = [
    ...box(0, Y1, 0, 2.8, 0.09, 1.9), // Main carrier PCB
    ...box(0, Y1 + 0.05, 0, 2.66, 0.01, 1.76), // Inner ground plane
  ];
  // Corner mounting standoffs + hex bolts
  [[-1.28, -0.82], [1.28, -0.82], [-1.28, 0.82], [1.28, 0.82]].forEach(([bx, bz]) => {
    layer1.push(...cyl(bx, Y1 - 0.08, bz, 0.07, 0.24, 6), ...circ(bx, Y1 + 0.06, bz, 0.09, 8, 'xz'));
  });
  // PCB copper trace buses
  for (let i = -3; i <= 3; i++) {
    layer1.push([-1.2, Y1 + 0.05, i * 0.22, 1.2, Y1 + 0.05, i * 0.22]);
  }
  // ESP32-WROOM MCU with RF shield can + 2x16 GPIO pin headers
  layer1.push(
    ...box(-0.52, Y1 + 0.12, 0.12, 0.78, 0.14, 0.62),
    ...box(-0.56, Y1 + 0.21, 0.12, 0.52, 0.05, 0.44),
    ...fins(-0.56, Y1 + 0.24, 0.12, 0.44, 0.02, 0.36, 6, 'x')
  );
  for (let p = 0; p < 10; p++) {
    const px = -0.86 + p * 0.075;
    layer1.push([px, Y1 + 0.05, 0.44, px, Y1 + 0.14, 0.48], [px, Y1 + 0.05, -0.2, px, Y1 + 0.14, -0.24]);
  }
  // SIM7600X LTE/GSM modem + SMA coaxial connector + ribbed dipole mast
  layer1.push(
    ...box(0.66, Y1 + 0.13, -0.18, 0.62, 0.16, 0.58),
    ...cyl(0.88, Y1 + 0.26, -0.18, 0.06, 0.12, 8),
    ...cyl(0.88, Y1 + 0.56, -0.18, 0.032, 0.52, 8, 3),
    ...circ(0.88, Y1 + 0.84, -0.18, 0.16, 16, 'xz'),
    ...circ(0.88, Y1 + 0.84, -0.18, 0.28, 20, 'xz')
  );
  // 12V -> 5.1V Buck converter (toroidal coil + dual electrolytic capacitors + heatsink)
  layer1.push(
    ...box(-0.98, Y1 + 0.1, -0.5, 0.48, 0.1, 0.44),
    ...cyl(-1.06, Y1 + 0.2, -0.52, 0.11, 0.1, 12, 1),
    ...cyl(-0.84, Y1 + 0.22, -0.44, 0.06, 0.16, 10, 1),
    ...cyl(-0.84, Y1 + 0.22, -0.58, 0.06, 0.16, 10, 1)
  );
  // 4 Ribbed Field Sensor Probes (Soil 4-in-1, NPK, pH, Water Temp)
  [-0.96, -0.32, 0.32, 0.96].forEach(px => {
    layer1.push(
      [px, Y1 + 0.04, 0.95, px, Y1 + 0.04, 1.28],
      ...cyl(px, Y1 + 0.04, 1.44, 0.09, 0.3, 10, 2),
      [px, Y1 + 0.04, 1.59, px, Y1 - 0.12, 1.72]
    );
  });

  // LAYER 02: Docker Microservice Mesh (Microservice Mapper / SaaS)
  // 5 High-density Container Pods with cooling fins + socket bus + ring manifold
  const svcPos = [
    [-1.02, Y2, 0.52], [1.02, Y2, 0.52], [0, Y2, -0.88], [-0.58, Y2, -0.18], [0.58, Y2, -0.18]
  ];
  const svcEdges = [[0, 3], [3, 2], [2, 4], [4, 1], [3, 4], [0, 1], [0, 2], [1, 2]];
  const layer2 = [
    ...circ(0, Y2 - 0.12, 0, 1.62, 48, 'xz'),
    ...circ(0, Y2 - 0.12, 0, 1.38, 36, 'xz')
  ];
  svcPos.forEach(([x, y, z]) => {
    layer2.push(
      ...box(x, y + 0.12, z, 0.46, 0.28, 0.46),     // Container chassis
      ...box(x, y + 0.12, z, 0.26, 0.16, 0.26),     // Internal process core
      ...fins(x, y + 0.28, z, 0.38, 0.05, 0.38, 5, 'x'), // Cooling fins
      ...cyl(x, y - 0.05, z, 0.18, 0.06, 8)         // Socket pedestal
    );
  });
  svcEdges.forEach(([a, b]) => {
    layer2.push(sg([svcPos[a][0], Y2 + 0.12, svcPos[a][2]], [svcPos[b][0], Y2 + 0.12, svcPos[b][2]]));
  });

  // LAYER 03: Cascading-Failure RCA & ML Engine
  // Radial stator turbine + 3 concentric probability rings + fault-isolation manifold
  const layer3 = [
    ...cyl(0, Y3 + 0.06, 0, 0.62, 0.4, 12, 2),   // Outer inference drum
    ...cyl(0, Y3 + 0.06, 0, 0.34, 0.48, 8, 1),    // Inner random-walk core
    ...circ(0, Y3 + 0.06, 0, 1.18, 48, 'xz'),     // Probability ring 1
    ...circ(0, Y3 + 0.06, 0, 1.48, 48, 'xz'),     // Probability ring 2
    ...circ(0, Y3 + 0.24, 0, 0.92, 32, 'xz')      // Upper telemetry ring
  ];
  // 12 Radial stator vanes
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * T;
    layer3.push(
      [Math.cos(a) * 0.34, Y3 + 0.06, Math.sin(a) * 0.34, Math.cos(a) * 1.18, Y3 + 0.06, Math.sin(a) * 1.18],
      [Math.cos(a) * 1.18, Y3 + 0.02, Math.sin(a) * 1.18, Math.cos(a) * 1.48, Y3 + 0.02, Math.sin(a) * 1.48]
    );
  }
  const faultNode = [1.04, Y3 + 0.12, 0.64];
  const layer3Fault = [
    ...box(faultNode[0], faultNode[1], faultNode[2], 0.34, 0.26, 0.34),
    ...fins(faultNode[0], faultNode[1] + 0.16, faultNode[2], 0.28, 0.04, 0.28, 4, 'z'),
    ...circ(faultNode[0], faultNode[1] + 0.16, faultNode[2], 0.32, 20, 'xz'),
    sg([0, Y3 + 0.12, 0], faultNode)
  ];

  // LAYER 04: Web Dashboard & Mobile Client (React / Kotlin / Flutter)
  const layer4 = [
    ...box(-0.3, Y4 + 0.08, 0, 1.88, 0.06, 1.12),   // Display chassis
    ...box(-0.3, Y4 + 0.13, 0, 1.7, 0.02, 0.94),    // Active screen area
    ...box(0.98, Y4 + 0.08, 0.14, 0.5, 0.07, 0.92), // Android/Flutter phone
    ...box(0.98, Y4 + 0.13, 0.14, 0.4, 0.02, 0.76)  // Mobile screen
  ];
  const layer4Accent = [];
  const uiY = Y4 + 0.15;
  const uiLine = (x1, z1, x2, z2, target = layer4) => target.push([x1, uiY, z1, x2, uiY, z2]);
  const uiFrame = (left, top, right, bottom, target = layer4) => {
    uiLine(left, top, right, top, target);
    uiLine(right, top, right, bottom, target);
    uiLine(right, bottom, left, bottom, target);
    uiLine(left, bottom, left, top, target);
  };
  uiLine(-1.12, -0.34, 0.52, -0.34);
  uiLine(-0.9, -0.34, -0.9, 0.42);
  [-0.76, -0.6, -0.44].forEach(z => uiLine(-0.84, z, -0.64, z));
  uiFrame(-0.78, -0.27, -0.42, -0.07);
  uiFrame(-0.34, -0.27, 0.02, -0.07);
  uiFrame(0.1, -0.27, 0.46, -0.07);
  uiFrame(-0.78, -0.01, -0.06, 0.38);
  uiFrame(0.02, -0.01, 0.46, 0.38);
  uiLine(-0.7, 0.28, -0.58, 0.18, layer4Accent);
  uiLine(-0.58, 0.18, -0.44, 0.23, layer4Accent);
  uiLine(-0.44, 0.23, -0.3, 0.08, layer4Accent);
  uiLine(-0.3, 0.08, -0.14, 0.15, layer4Accent);
  uiLine(0.1, 0.1, 0.38, 0.1, layer4Accent);
  uiLine(0.1, 0.2, 0.32, 0.2, layer4Accent);
  uiLine(-0.72, -0.18, -0.52, -0.18, layer4Accent);
  uiLine(-0.28, -0.18, -0.08, -0.18, layer4Accent);
  uiLine(0.16, -0.18, 0.36, -0.18, layer4Accent);

  // Vertical telemetry bus conduits connecting Layer 1 -> 2 -> 3 -> 4
  const conduits = [
    [[-0.52, Y1 + 0.2, 0.12], [-0.58, Y2 + 0.12, -0.18], [0, Y3 + 0.06, 0], [-0.3, Y4 + 0.08, 0]],
    [[0.66, Y1 + 0.2, -0.18], [0.58, Y2 + 0.12, -0.18], [1.04, Y3 + 0.12, 0.64], [0.98, Y4 + 0.08, 0.14]],
    [[0, Y1 + 0.08, 0], [0, Y2 + 0.12, -0.88], [0, Y3 + 0.06, 0], [-0.9, Y4 + 0.08, 0]]
  ];

  const LAYERS = [
    { id: 0, name: '01 EDGE HARDWARE', lines: layer1, y: Y1, anchor: [-1.4, Y1, 0.95], s: 0.0 },
    { id: 1, name: '02 SERVICE MESH', lines: layer2, y: Y2, anchor: [1.45, Y2, 0.55], s: 0.2 },
    { id: 2, name: '03 RCA / ML CORE', lines: layer3, y: Y3, anchor: [-1.5, Y3, 0], s: 0.4 },
    { id: 3, name: '04 CLIENT / UI', lines: layer4, y: Y4, anchor: [1.28, Y4, 0.14], s: 0.6 }
  ];

  const pageLine = (target, y, x1, z1, x2, z2) => {
    target.push([x1, y, z1, x2, y, z2]);
    return target;
  };
  const pageFrame = (target, y, left, top, right, bottom) => {
    pageLine(target, y, left, top, right, top);
    pageLine(target, y, right, top, right, bottom);
    pageLine(target, y, right, bottom, left, bottom);
    pageLine(target, y, left, bottom, left, top);
    return target;
  };
  const wTop = 0.04;
  const wbx = (x, y, z, w, h, d) => box(x, y + wTop + h / 2, z, w, h, d);
  const wElbow = (y, x1, z1, x2, z2) => {
    const xm = (x1 + x2) / 2;
    return [[x1, y, z1, xm, y, z1], [xm, y, z1, xm, y, z2], [xm, y, z2, x2, y, z2]];
  };
  const wArrow = (y, x1, z, x2, s = 0.06) => [[x1, y, z, x2, y, z], [x2 - s, y, z - s * 0.7, x2, y, z], [x2 - s, y, z + s * 0.7, x2, y, z]];
  const wBase = (y, up = 0) => [...box(0, y + up, 0, 2.8, 0.08, 1.9), ...pageFrame([], y + up + 0.05, -1.25, -0.78, 1.25, 0.78)];
  const wCross = (y, l, t, r, b) => [[l, y, t, r, y, b], [r, y, t, l, y, b]];

  const webLayer1 = [
    ...wBase(Y1),
    ...wbx(-0.85, Y1, 0, 0.34, 0.12, 0.34),
    ...circ(-0.85, Y1 + wTop + 0.125, 0, 0.09, 14),
    ...wbx(0, Y1, -0.5, 0.3, 0.09, 0.24),
    ...wbx(0, Y1, 0, 0.3, 0.16, 0.24),
    ...wbx(0, Y1, 0.5, 0.3, 0.09, 0.24),
    ...wElbow(Y1 + 0.05, -0.68, 0, -0.15, -0.5),
    ...wElbow(Y1 + 0.05, -0.68, 0, -0.15, 0.5),
    ...wElbow(Y1 + 0.05, 0.15, -0.5, 0.62, 0),
    ...wElbow(Y1 + 0.05, 0.15, 0.5, 0.62, 0),
    ...circ(0.98, Y1 + 0.05, 0, 0.36, 30),
    ...circ(0.98, Y1 + 0.05, 0, 0.24, 22),
    [0.54, Y1 + 0.05, 0, 1.42, Y1 + 0.05, 0],
    [0.98, Y1 + 0.05, -0.44, 0.98, Y1 + 0.05, 0.44]
  ];
  const webAcc1 = [
    [-0.68, Y1 + 0.05, 0, -0.15, Y1 + 0.05, 0],
    [0.15, Y1 + 0.05, 0, 0.62, Y1 + 0.05, 0],
    ...circ(0.98, Y1 + 0.05, 0, 0.12, 16),
    ...circ(0.98, Y1 + 0.05, 0, 0.05, 10)
  ];

  const wPage = (x, y, n = 3) => {
    const o = [];
    for (let k = 0; k < n; k++) o.push(...box(x - k * 0.03, y + wTop + 0.015 + k * 0.035, -0.05 - k * 0.03, 0.62, 0.015, 0.84));
    return o;
  };
  const wTx = x => x - 0.06, wTz = -0.11, wYt = Y2 + wTop + 0.015 + 2 * 0.035 + 0.01;
  const webLayer2 = [
    ...wBase(Y2),
    ...wPage(-0.9, Y2), ...wPage(0, Y2), ...wPage(0.9, Y2),
    [wTx(-0.9) - 0.24, wYt, wTz - 0.32, wTx(-0.9) + 0.1, wYt, wTz - 0.32],
    [wTx(-0.9) - 0.24, wYt, wTz - 0.22, wTx(-0.9) + 0.2, wYt, wTz - 0.22],
    [wTx(-0.9) - 0.24, wYt, wTz - 0.14, wTx(-0.9) + 0.14, wYt, wTz - 0.14],
    ...pageFrame([], wYt, wTx(-0.9) - 0.24, wTz - 0.04, wTx(-0.9) + 0.24, wTz + 0.32),
    ...wCross(wYt, wTx(-0.9) - 0.24, wTz - 0.04, wTx(-0.9) + 0.24, wTz + 0.32),
    ...pageFrame([], wYt, wTx(0) - 0.25, wTz - 0.3, wTx(0) - 0.03, wTz - 0.04),
    ...pageFrame([], wYt, wTx(0) + 0.03, wTz - 0.3, wTx(0) + 0.25, wTz - 0.04),
    ...pageFrame([], wYt, wTx(0) - 0.25, wTz + 0.04, wTx(0) - 0.03, wTz + 0.3),
    ...pageFrame([], wYt, wTx(0) + 0.03, wTz + 0.04, wTx(0) + 0.25, wTz + 0.3),
    ...pageFrame([], wYt, wTx(0.9) - 0.24, wTz - 0.28, wTx(0.9) + 0.24, wTz - 0.14),
    ...pageFrame([], wYt, wTx(0.9) - 0.24, wTz - 0.08, wTx(0.9) + 0.24, wTz + 0.06)
  ];
  const webAcc2 = [
    ...wArrow(Y2 + 0.1, -0.62, -0.05, -0.4),
    ...wArrow(Y2 + 0.1, 0.28, -0.05, 0.5),
    ...pageFrame([], wYt, wTx(0.9) - 0.24, wTz + 0.16, wTx(0.9) + 0.02, wTz + 0.3)
  ];

  const wSwatchH = [0.08, 0.14, 0.2, 0.26, 0.32];
  const webLayer3 = [
    ...wBase(Y3),
    ...wSwatchH.flatMap((h, i) => i === 3 ? [] : wbx(-1.0 + i * 0.2, Y3, -0.52, 0.14, h, 0.14)),
    [-0.75, Y3 + 0.05, 0.05, -0.95, Y3 + 0.05, 0.5],
    [-0.75, Y3 + 0.05, 0.05, -0.55, Y3 + 0.05, 0.5],
    [-0.87, Y3 + 0.05, 0.32, -0.63, Y3 + 0.05, 0.32],
    ...circ(-0.3, Y3 + 0.05, 0.38, 0.13, 18),
    [-0.17, Y3 + 0.05, 0.25, -0.17, Y3 + 0.05, 0.52],
    ...[0.1, 0.2, 0.35, 0.55].flatMap((len, i) => wbx(0.05 + len / 2, Y3, 0.05 + i * 0.12, len, 0.02, 0.06)),
    ...circ(0.95, Y3 + 0.05, 0.15, 0.3, 30)
  ];
  const webAcc3 = [
    ...wbx(-1.0 + 3 * 0.2, Y3, -0.52, 0.14, wSwatchH[3], 0.14),
    ...circ(0.95, Y3 + 0.05, 0.15, 0.18, 20)
  ];

  const wDev = (x, z, w, d, h) => [...box(x, Y4 + 0.11 + h / 2, z, w, h, d), ...pageFrame([], Y4 + 0.11 + h + 0.005, x - w / 2 + 0.05, z - d / 2 + 0.05, x + w / 2 - 0.05, z + d / 2 - 0.05)];
  const wyS = Y4 + 0.11 + 0.05 + 0.005;
  const webLayer4 = [
    ...box(0, Y4 + 0.08, 0, 2.8, 0.06, 1.9),
    ...box(0, Y4 + 0.13, 0, 2.62, 0.02, 1.72),
    ...pageFrame([], Y4 + 0.15, -1.22, -0.76, 1.22, 0.76),
    ...wDev(-0.35, -0.15, 1.3, 0.8, 0.05),
    [-0.95, wyS, -0.43, 0.25, wyS, -0.43],
    [-0.88, wyS, -0.3, -0.35, wyS, -0.3],
    [-0.88, wyS, -0.2, -0.5, wyS, -0.2],
    [-0.88, wyS, -0.1, -0.6, wyS, -0.1],
    ...pageFrame([], wyS, -0.25, -0.34, 0.18, 0.12),
    ...wCross(wyS, -0.25, -0.34, 0.18, 0.12),
    ...wDev(0.75, -0.3, 0.5, 0.62, 0.04),
    [0.56, Y4 + 0.11 + 0.04 + 0.005, -0.5, 0.94, Y4 + 0.11 + 0.04 + 0.005, -0.5],
    ...pageFrame([], Y4 + 0.16, 0.56, -0.42, 0.94, -0.2),
    ...wDev(0.75, 0.45, 0.26, 0.46, 0.035),
    [-1.0, Y4 + 0.15, 0.32, 0.3, Y4 + 0.15, 0.32],
    [-1.0, Y4 + 0.15, 0.28, -1.0, Y4 + 0.15, 0.36],
    [0.3, Y4 + 0.15, 0.28, 0.3, Y4 + 0.15, 0.36]
  ];
  const webAcc4 = [
    ...pageFrame([], Y4 + 0.11 + 0.035 + 0.005 + 0.002, 0.66, 0.5, 0.84, 0.6),
    [-0.8, Y4 + 0.15, 0.4, -0.9, Y4 + 0.15, 0.5],
    [-0.9, Y4 + 0.15, 0.5, -0.8, Y4 + 0.15, 0.6],
    [-0.62, Y4 + 0.15, 0.62, -0.52, Y4 + 0.15, 0.38],
    [-0.34, Y4 + 0.15, 0.4, -0.24, Y4 + 0.15, 0.5],
    [-0.24, Y4 + 0.15, 0.5, -0.34, Y4 + 0.15, 0.6],
    ...pageFrame([], wyS, -0.88, 0.0, -0.5, 0.1)
  ];
  const webAccents = [webAcc1, webAcc2, webAcc3, webAcc4];
  const WEBSITE_LAYERS = [
    { id: 0, name: '01 SITE MAP & GOALS', lines: webLayer1, y: Y1, anchor: [-1.4, Y1, 0.7], s: 0.0 },
    { id: 1, name: '02 CONTENT & PAGE FLOW', lines: webLayer2, y: Y2, anchor: [1.4, Y2, 0.45], s: 0.2 },
    { id: 2, name: '03 VISUAL SYSTEM & TRUST', lines: webLayer3, y: Y3, anchor: [-1.4, Y3, 0.35], s: 0.4 },
    { id: 3, name: '04 RESPONSIVE BUILD', lines: webLayer4, y: Y4, anchor: [1.35, Y4, 0.3], s: 0.6 }
  ];
  const websiteConduits = [
    [[-0.85, Y1, 0], [-0.9, Y2, -0.05], [-0.75, Y3, 0.3], [-0.35, Y4, -0.15]],
    [[0, Y1, 0], [0, Y2, -0.05], [0.95, Y3, 0.15], [0.75, Y4, -0.3]],
    [[0.98, Y1, 0], [0.9, Y2, -0.05], [0.3, Y3, 0.2], [0.75, Y4, 0.45]]
  ];

  const STAGES = [
    { title: '01 / Sense & Edge', part: 'ESP32 + PROBES', layer: 'map signals and operating limits', stack: 'ESP32 · SIM7600X · RS485', quality: 'Sensor readings are timestamped and checked', nodes: ['Scope', 'Probe', 'Calibrate', 'Timestamp', 'Baseline'], positions: [[18, 50], [50, 20], [50, 80], [82, 20], [82, 80]], edges: [[0, 1, 'curve'], [0, 2, 'curve'], [1, 3], [2, 4], [3, 4, 'curve']] },
    { title: '02 / Collect & Graph', part: 'SSH + CALL GRAPH', layer: 'map service boundaries and request paths', stack: 'Node.js · Docker · Compose', quality: 'Zero-agent discovery', nodes: ['Connect', 'Discover', 'Map', 'Correlate', 'Trace'], positions: [[18, 20], [50, 20], [82, 20], [50, 50], [50, 80]], edges: [[0, 1], [1, 2], [1, 3, 'curve'], [2, 3, 'curve'], [3, 4]] },
    { title: '03 / Detect & Rank', part: 'RCA + ML ENGINE', layer: 'separate symptoms from likely cause', stack: 'Python · scikit-learn · Ollama', quality: '345 automated tests', nodes: ['Observe', 'Detect', 'Rank', 'Model', 'Predict', 'Explain'], positions: [[18, 50], [50, 20], [82, 20], [18, 80], [50, 80], [82, 80]], edges: [[0, 1, 'curve'], [1, 2], [1, 3, 'curve'], [2, 4, 'curve'], [3, 4], [4, 5], [5, 0, 'loop-bottom']] },
    { title: '04 / Interface & UI', part: 'REACT + KOTLIN', layer: 'make system state legible and usable', stack: 'React 19 · TypeScript · Compose', quality: 'Web, Android & Flutter', nodes: ['Design', 'Schema', 'Interface', 'Integrate'], positions: [[18, 50], [50, 20], [50, 80], [82, 50]], edges: [[0, 1, 'curve'], [0, 2, 'curve'], [1, 3, 'curve'], [2, 3, 'curve']] },
    { title: '05 / Ship & Verify', part: '4-LAYER CAD STACK', layer: 'harden the full path end to end', stack: 'ESP32 · Docker · React', quality: '15/15 security checks', nodes: ['Package', 'Harden', 'Test', 'Deploy', 'Monitor', 'Iterate'], positions: [[18, 20], [50, 20], [82, 20], [82, 80], [50, 80], [18, 80]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2, 'loop-top']] }
  ];
  const WEBSITE_STAGES = [
    { title: '01 / Research & Requirements', part: 'AUDIENCE + REQUIREMENTS', layer: 'audience, needs, constraints and success measures', stack: 'Features · Quality · Constraints', quality: 'Needs trace to requirements', nodes: ['Listen', 'Research', 'Map needs', 'Set scope', 'Prioritize'], positions: [[18, 50], [50, 20], [82, 20], [50, 80], [82, 80]], edges: [[0, 1, 'curve'], [1, 2], [1, 3, 'curve'], [2, 3, 'curve'], [3, 4]] },
    { title: '02 / Plan & Architecture', part: 'CONTENT + SYSTEM DESIGN', layer: 'content, journeys, data and integration contracts', stack: 'Journeys · Data · APIs', quality: 'Architecture fits the brief', nodes: ['Journey', 'Content', 'Data model', 'API map', 'Architecture', 'Prototype'], positions: [[18, 50], [50, 20], [50, 80], [82, 80], [82, 20], [82, 50]], edges: [[0, 1, 'curve'], [0, 2, 'curve'], [1, 4], [2, 3], [3, 5, 'curve'], [4, 5, 'curve']] },
    { title: '03 / Design for Conversion', part: 'VISUAL DIRECTION + TRUST', layer: 'trust, clarity, and action', stack: 'Position · Art direction · CTA', quality: 'Clear audience-led action', nodes: ['Position', 'Art direct', 'Wireframe', 'Prototype', 'Test flow'], positions: [[18, 50], [50, 20], [82, 20], [50, 80], [82, 80]], edges: [[0, 1, 'curve'], [1, 2], [0, 3, 'curve'], [2, 3, 'curve'], [3, 4], [4, 0, 'loop-bottom']] },
    { title: '04 / Build Front + Backend', part: 'RESPONSIVE PRODUCT', layer: 'interface and application logic', stack: 'Frontend · APIs · Data', quality: 'UI, logic, and data connect', nodes: ['Layout', 'Components', 'API', 'State', 'Integrate', 'Responsive QA'], positions: [[18, 20], [50, 20], [82, 20], [18, 80], [50, 80], [82, 80]], edges: [[0, 1], [1, 3, 'curve'], [2, 3, 'curve'], [1, 4], [3, 4], [2, 4, 'curve'], [4, 5], [5, 1, 'loop-top']] },
    { title: '05 / Test & Launch', part: 'QUALITY + RELEASE', layer: 'verify against requirements', stack: 'QA · Performance · Launch', quality: 'Accessible, secure, performant', nodes: ['A11y', 'Speed', 'Security', 'Mobile', 'Release', 'Monitor'], positions: [[18, 20], [50, 20], [82, 20], [18, 80], [50, 80], [82, 80]], edges: [[0, 4, 'curve'], [1, 4], [2, 4, 'curve'], [3, 4], [4, 5], [5, 0, 'loop-bottom']] }
  ];

  const EXPLODE_DISTANCE = 0.38;
  let W = 1, H = 1, dpr = 1, pv = 0, dyaw = 0, dp = 0, drag = false, lx = 0, ly = 0, mx = 0, my = 0;
  let last = -1, cx = 0, cy = 0, U = 100, yaw = 0.62, pit = 0.46, manualStage = null, mode = 'systems';

  const rs = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    const b = cv.getBoundingClientRect();
    W = b.width || 1;
    H = b.height || 1;
    cv.width = W * dpr;
    cv.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  rs();
  addEventListener('resize', rs);

  cv.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; ly = e.clientY; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (drag) {
      dyaw += (e.clientX - lx) * 0.007;
      dp = cl(dp + (e.clientY - ly) * 0.004, -0.45, 0.45);
      lx = e.clientX;
      ly = e.clientY;
    } else {
      mx = e.clientX / W - 0.5;
      my = e.clientY / H - 0.5;
    }
  });
  cv.addEventListener('pointerup', () => (drag = false));

  const renderFlow = stage => {
    if (!flowList || !flowEdgeGroup) return;
    const currentIndex = Math.floor(stage.nodes.length / 2);
    flowList.replaceChildren(...stage.nodes.map((label, index) => {
      const node = document.createElement('li');
      node.className = 'rs-flow-node';
      node.textContent = label;
      node.style.setProperty('--flow-x', `${stage.positions[index][0]}%`);
      node.style.setProperty('--flow-y', `${stage.positions[index][1]}%`);
      if (index === currentIndex) node.classList.add('is-current');
      return node;
    }));
    flowEdgeGroup.replaceChildren(...stage.edges.map(([from, to, kind]) => {
      const [x1, y1] = stage.positions[from];
      const [x2, y2] = stage.positions[to];
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      if (kind?.startsWith('loop-')) {
        const startX = x1 < 30 ? 2 : x1 > 70 ? 98 : x1;
        const endX = x2 < 30 ? 2 : x2 > 70 ? 98 : x2;
        const routeY = kind === 'loop-bottom' ? 98 : 2;
        const entryY = x2 < 30 || x2 > 70 ? y2 : y2 + (kind === 'loop-bottom' ? 14 : -14);
        const entryX = x2 < 30 ? x2 - 14 : x2 > 70 ? x2 + 14 : x2;
        path.setAttribute('d', `M${x1} ${y1}L${startX} ${y1}L${startX} ${routeY}L${endX} ${routeY}L${endX} ${entryY}L${entryX} ${entryY}`);
        path.setAttribute('marker-end', 'url(#rs-flow-arrow-feedback)');
        path.classList.add('feedback');
        return path;
      }
      const controlX = (x1 + x2) / 2;
      const controlY = (y1 + y2) / 2 + (kind === 'curve' ? 8 : 0);
      const startLength = Math.hypot(controlX - x1, controlY - y1) || 1;
      const endLength = Math.hypot(controlX - x2, controlY - y2) || 1;
      const trim = 10;
      path.setAttribute('d', `M${x1 + ((controlX - x1) / startLength) * trim} ${y1 + ((controlY - y1) / startLength) * trim} Q${controlX} ${controlY} ${x2 + ((controlX - x2) / endLength) * trim} ${y2 + ((controlY - y2) / endLength) * trim}`);
      path.setAttribute('marker-end', 'url(#rs-flow-arrow)');
      return path;
    }));
  };

  const setStage = k => {
    const stages = mode === 'websites' ? WEBSITE_STAGES : STAGES;
    const s = stages[k];
    buttons.forEach((b, i) => {
      b.classList.toggle('active', i === k);
      b.setAttribute('aria-selected', String(i === k));
      b.setAttribute('aria-label', stages[i].title.replace(/^\d+\s*\/\s*/, '') + (i === k ? ', current step' : ''));
    });
    if (stageHint) stageHint.textContent = mode === 'websites' ? 'Website process' : 'Intelligent systems';
    cv.setAttribute('aria-label', mode === 'websites'
      ? 'Interactive website build process. Scroll or drag to explore each stage.'
      : 'Interactive intelligent systems assembly. Scroll or drag to explore each stage.');
    stageName.textContent = s.title;
    if (partLabel) partLabel.textContent = s.part;
    if (layerVal) layerVal.textContent = s.layer;
    if (stackVal) stackVal.textContent = s.stack;
    if (logTitle) logTitle.textContent = mode === 'websites' ? 'Website playbook' : 'Engineering playbook';
    if (buildHint) buildHint.textContent = `Phase ${String(k + 1).padStart(2, '0')} / 05`;
    if (playbookIndex) playbookIndex.textContent = String(k + 1).padStart(2, '0');
    if (proofVal) proofVal.textContent = s.quality;
    renderFlow(s);
  };

  modeButtons.forEach(button => button.addEventListener('click', () => {
    mode = button.dataset.mode;
    modeButtons.forEach(option => {
      const active = option === button;
      option.classList.toggle('active', active);
      option.setAttribute('aria-selected', String(active));
    });
    setStage(Math.min(4, Math.floor(pv * 5)));
  }));

  buttons.forEach((button, index) => button.addEventListener('click', () => {
    const rect = scene.getBoundingClientRect(), distance = scene.offsetHeight - innerHeight;
    if (distance > 40 && innerWidth > 900) {
      scrollTo({ top: rect.top + scrollY + distance * (index / 4), behavior: 'smooth' });
    } else {
      manualStage = index / 4;
      setStage(index);
    }
  }));

  const pr = (x, y, z) => {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const x1 = x * c + z * s, z1 = -x * s + z * c;
    const cp = Math.cos(pit), sp = Math.sin(pit);
    const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    const k = 7.5 / (7.5 - z2);
    return [cx + x1 * U * k, cy - y2 * U * k, z2, k];
  };

  // 3-Pass X-Ray CAD Renderer (bloom + dimmed back + sharp front)
  const drawCAD = (segs, colorFn, alpha, width, explodeY = 0, fullLayer = false) => {
    const fp = new Path2D(), bp = new Path2D();
    for (let k = 0; k < segs.length; k++) {
      const s = segs[k];
      const A = pr(s[0], s[1] + explodeY, s[2]);
      const B = pr(s[3], s[4] + explodeY, s[5]);
      const pth = A[2] + B[2] > 0 ? fp : bp;
      pth.moveTo(A[0], A[1]);
      pth.lineTo(B[0], B[1]);
    }
    g.lineWidth = Math.max(0.75, width * 0.75);
    g.strokeStyle = colorFn(alpha * (fullLayer ? 1 : 0.24));
    g.stroke(bp);
    g.lineWidth = width + 3.2;
    g.strokeStyle = colorFn(alpha * 0.14);
    g.stroke(fp);
    g.lineWidth = width;
    g.strokeStyle = colorFn(alpha);
    g.stroke(fp);
  };

  const drawWebsiteUI = progress => {
    if (progress <= 0.001) return;

    const orange = '#ff5a36';
    const orangeBright = '#ff8b67';
    const orangeRgba = alpha => `rgba(255,90,54,${alpha})`;
    const panelW = Math.min(W * 0.94, H * 1.45);
    const panelH = Math.min(H * 0.86, panelW * 0.72);
    const scale = panelW / 520;
    const left = (W - panelW) / 2;
    const top = (H - panelH) / 2;
    const chromeH = 24 * scale;
    const pageLeft = left + 22 * scale;
    const pageTop = top + chromeH + 10 * scale;
    const pageW = panelW - 44 * scale;
    const pageHeaderH = 38 * scale;
    const heroTop = pageTop + pageHeaderH;
    const footerH = 34 * scale;
    const footerTop = top + panelH - footerH;
    const heroH = footerTop - heroTop;
    const copyW = pageW * 0.43;
    const visualX = pageLeft + copyW;
    const visualW = pageW - copyW;
    const unit = 0.94 + progress * 0.06;

    g.save();
    g.globalAlpha = progress;
    g.fillStyle = '#080909';
    g.fillRect(0, 0, W, H);
    g.translate(cx, cy);
    g.scale(unit, unit);
    g.translate(-cx, -cy);

    g.fillStyle = '#0b0c0b';
    g.fillRect(left, top, panelW, panelH);
    g.fillStyle = '#111312';
    g.fillRect(left, top, panelW, chromeH);
    [0, 1, 2].forEach(i => {
      g.fillStyle = i === 0 ? '#ef553e' : '#69716b';
      g.beginPath();
      g.arc(left + (10 + i * 10) * scale, top + chromeH / 2, 2.2 * scale, 0, T);
      g.fill();
    });
    g.fillStyle = '#242725';
    g.fillRect(left + 62 * scale, top + 7 * scale, panelW * 0.48, 10 * scale);
    g.fillStyle = '#8a908b';
    g.font = `${Math.max(8, 7.5 * scale)}px "Inter Tight", sans-serif`;
    g.fillText('ROYSON SALIS · WORK', left + panelW - 106 * scale, top + 17 * scale);

    g.fillStyle = '#0a0b0b';
    g.fillRect(pageLeft, pageTop, pageW, panelH - chromeH - 10 * scale);
    const text = (value, x, y, size, color, weight = 400, family = '"Inter Tight", sans-serif') => {
      g.font = `${weight} ${Math.max(8, size * scale)}px ${family}`;
      g.fillStyle = color;
      g.fillText(value, x, y);
    };

    text('RS', pageLeft, pageTop + 25 * scale, 15, '#f0eee7', 700);
    text('ENGINEERING', pageLeft + 42 * scale, pageTop + 23 * scale, 7, '#8a908b', 500);
    const navX = pageLeft + pageW - (panelW < 390 ? 40 : 156) * scale;
    text(panelW < 390 ? 'WORK' : 'SYSTEMS   PROCESS   CONTACT', navX, pageTop + 23 * scale, 7, '#c9cdc9', 500);
    g.strokeStyle = 'rgba(255,255,255,0.12)';
    g.beginPath();
    g.moveTo(pageLeft, pageTop + pageHeaderH);
    g.lineTo(pageLeft + pageW, pageTop + pageHeaderH);
    g.stroke();

    text('ENGINEERING · PRODUCT · DESIGN', pageLeft + 17 * scale, heroTop + 28 * scale, 7, orangeBright, 600);
    text('Products built,', pageLeft + 17 * scale, heroTop + 70 * scale, 29, '#f0eee7', 500, '"Instrument Serif", Georgia, serif');
    text('from the inside out.', pageLeft + 17 * scale, heroTop + 106 * scale, 29, '#f0eee7', 500, '"Instrument Serif", Georgia, serif');
    text('Hardware, software and interfaces,', pageLeft + 17 * scale, heroTop + 132 * scale, 8, '#9aa09b');
    text('shaped into one clear product.', pageLeft + 17 * scale, heroTop + 144 * scale, 8, '#9aa09b');

    const buttonY = heroTop + 165 * scale;
    g.fillStyle = orange;
    g.fillRect(pageLeft + 17 * scale, buttonY, 110 * scale, 27 * scale);
    text('EXPLORE SYSTEMS', pageLeft + 25 * scale, buttonY + 17 * scale, 7, '#080909', 600);
    text('HARDWARE · SOFTWARE · PRODUCT', pageLeft + 17 * scale, buttonY + 209 * scale, 8, '#9aa09b', 500);

    g.save();
    g.beginPath();
    g.rect(visualX, heroTop, visualW, heroH);
    g.clip();
    g.fillStyle = '#141615';
    g.fillRect(visualX, heroTop, visualW, heroH);
    text('FROM SIGNAL TO INTERFACE', visualX + 14 * scale, heroTop + 20 * scale, 7, '#8a908b', 500);
    const nodeW = Math.min(88 * scale, (visualW - 42 * scale) / 3);
    const nodeH = 54 * scale;
    const nodeX = [visualX + 12 * scale, visualX + (visualW - nodeW) / 2, visualX + visualW - nodeW - 12 * scale];
    const lowY = heroTop + heroH * .62 - nodeH / 2;
    const highY = heroTop + heroH * .31 - nodeH / 2;
    const nodeY = [lowY, highY, lowY];
    g.strokeStyle = 'rgba(255,255,255,.34)';
    g.lineWidth = 1 * scale;
    g.beginPath();
    g.moveTo(nodeX[0] + nodeW, nodeY[0] + nodeH / 2);
    g.bezierCurveTo(nodeX[0] + nodeW + 20 * scale, nodeY[0] + nodeH / 2, nodeX[1] - 18 * scale, nodeY[1] + nodeH / 2, nodeX[1], nodeY[1] + nodeH / 2);
    g.moveTo(nodeX[1] + nodeW, nodeY[1] + nodeH / 2);
    g.bezierCurveTo(nodeX[1] + nodeW + 18 * scale, nodeY[1] + nodeH / 2, nodeX[2] - 20 * scale, nodeY[2] + nodeH / 2, nodeX[2], nodeY[2] + nodeH / 2);
    g.stroke();
    g.setLineDash([3 * scale, 4 * scale]);
    g.strokeStyle = orangeRgba(.62);
    g.beginPath();
    g.moveTo(nodeX[2] + nodeW / 2, nodeY[2] + nodeH);
    g.bezierCurveTo(nodeX[2] + nodeW / 2, nodeY[2] + nodeH + 30 * scale, nodeX[0] + nodeW / 2, nodeY[0] + nodeH + 30 * scale, nodeX[0] + nodeW / 2, nodeY[0] + nodeH);
    g.stroke();
    g.setLineDash([]);
    [
      { title: 'FIELD', detail: 'SENSORS · EDGE', color: '#8a908b' },
      { title: 'SYSTEM', detail: 'SERVICES · DATA', color: orangeBright },
      { title: 'PRODUCT', detail: 'WEB · MOBILE', color: '#c9cdc9' }
    ].forEach((node, i) => {
      g.fillStyle = '#0b0c0b';
      g.fillRect(nodeX[i], nodeY[i], nodeW, nodeH);
      g.strokeStyle = 'rgba(255,255,255,.2)';
      g.strokeRect(nodeX[i] + .5, nodeY[i] + .5, nodeW - 1, nodeH - 1);
      g.fillStyle = node.color;
      g.fillRect(nodeX[i], nodeY[i], 3 * scale, nodeH);
      text(node.title, nodeX[i] + 8 * scale, nodeY[i] + 23 * scale, 9, '#f0eee7', 600);
      text(node.detail, nodeX[i] + 8 * scale, nodeY[i] + 39 * scale, 5.8, '#9aa09b', 500);
      g.fillStyle = node.color;
      g.beginPath();
      g.arc(nodeX[i] + nodeW - 8 * scale, nodeY[i] + 9 * scale, 2 * scale, 0, T);
      g.fill();
    });
    text('HARDWARE · SYSTEMS · INTERFACES', visualX + 14 * scale, heroTop + heroH - 15 * scale, 7, '#f0eee7', 500);
    g.restore();

    g.fillStyle = '#111312';
    g.fillRect(pageLeft, footerTop, pageW, footerH);
    text('EDGE', pageLeft + 17 * scale, footerTop + 21 * scale, 7, '#c9cdc9', 500);
    text('SYSTEMS', pageLeft + pageW * 0.36, footerTop + 21 * scale, 7, '#c9cdc9', 500);
    text('PRODUCT UI ↗', pageLeft + pageW * 0.68, footerTop + 21 * scale, 7, orangeBright, 500);
    g.restore();
  };

  const drawFinalUI = (progress, t) => {
    if (progress <= 0.001) return;
    const orange = '#ff5a36';
    const orangeBright = '#ff8b67';
    const orangeRgba = alpha => `rgba(255,90,54,${alpha})`;
    if (mode === 'websites') {
      drawWebsiteUI(progress);
      return;
    }

    const panelW = Math.min(W * 0.94, H * 1.45);
    const panelH = Math.min(H * 0.86, panelW * 0.72);
    const scale = panelW / 520;
    const left = (W - panelW) / 2;
    const top = (H - panelH) / 2;
    const headerH = 36 * scale;
    const sideW = 92 * scale;
    const pad = 17 * scale;
    const mainX = left + sideW + pad;
    const mainW = panelW - sideW - pad * 2;
    const bodyY = top + headerH + 14 * scale;
    const titleH = 31 * scale;
    const gap = 9 * scale;
    const statsY = bodyY + titleH + 8 * scale;
    const statsH = 57 * scale;
    const lowerY = statsY + statsH + gap;
    const lowerH = Math.max(90 * scale, top + panelH - lowerY - 28 * scale);
    const chartW = mainW * 0.63;
    const stackX = mainX + chartW + gap;
    const stackW = mainW - chartW - gap;
    const unit = 0.94 + progress * 0.06;

    g.save();
    g.globalAlpha = progress;
    g.fillStyle = '#080909';
    g.fillRect(0, 0, W, H);
    g.translate(cx, cy);
    g.scale(unit, unit);
    g.translate(-cx, -cy);

    g.fillStyle = '#0d100f';
    g.fillRect(left, top, panelW, panelH);
    g.strokeStyle = 'rgba(230,238,232,0.16)';
    g.lineWidth = 1;
    g.strokeRect(left + 0.5, top + 0.5, panelW - 1, panelH - 1);
    g.fillStyle = '#111513';
    g.fillRect(left, top, panelW, headerH);
    g.strokeStyle = 'rgba(230,238,232,0.1)';
    g.beginPath();
    g.moveTo(left, top + headerH);
    g.lineTo(left + panelW, top + headerH);
    g.stroke();

    const text = (value, x, y, size, color, weight = 400) => {
      g.font = `${weight} ${Math.max(8, size * scale)}px "Inter Tight", sans-serif`;
      g.fillStyle = color;
      g.fillText(value, x, y);
    };
    const card = (x, y, w, h) => {
      g.fillStyle = '#111513';
      g.fillRect(x, y, w, h);
      g.strokeStyle = 'rgba(230,238,232,0.09)';
      g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    };

    g.fillStyle = orange;
    g.fillRect(left + 13 * scale, top + 11 * scale, 14 * scale, 14 * scale);
    text('R', left + 17 * scale, top + 22 * scale, 10, '#080909', 600);
    text('INTELLIGENT SYSTEMS', left + 34 * scale, top + 22 * scale, 10, '#e9eee9', 500);
    text('SYSTEMS', left + panelW - 56 * scale, top + 22 * scale, 9, '#9da8a0', 400);

    g.fillStyle = '#101412';
    g.fillRect(left, top + headerH, sideW, panelH - headerH);
    g.strokeStyle = 'rgba(230,238,232,0.08)';
    g.beginPath();
    g.moveTo(left + sideW, top + headerH);
    g.lineTo(left + sideW, top + panelH);
    g.stroke();
    text('WORKSPACE', left + 12 * scale, top + headerH + 22 * scale, 8, '#77827b', 500);
    const navItems = ['Overview', 'Edge nodes', 'Service mesh', 'RCA / ML'];
    navItems.forEach((item, index) => {
      const y = top + headerH + (44 + index * 29) * scale;
      if (index === 0) {
        g.fillStyle = orangeRgba(0.12);
        g.fillRect(left + 7 * scale, y - 14 * scale, sideW - 14 * scale, 22 * scale);
        g.fillStyle = orange;
        g.fillRect(left + 7 * scale, y - 14 * scale, 2 * scale, 22 * scale);
      }
      text(item, left + 15 * scale, y, 9, index === 0 ? '#f0f3f0' : '#9da8a0', index === 0 ? 500 : 400);
    });

    text('Systems overview', mainX, bodyY + 17 * scale, 19, '#f0f3f0', 500);
    text('From field signals to verified interfaces', mainX, bodyY + 34 * scale, 9, '#9da8a0');
    const statusW = 116 * scale;
    const statusX = mainX + mainW - statusW;
    g.fillStyle = 'rgba(143,227,148,0.1)';
    g.fillRect(statusX, bodyY + 2 * scale, statusW, 21 * scale);
    g.fillStyle = '#8fe394';
    g.beginPath();
    g.arc(statusX + 9 * scale, bodyY + 12 * scale, 2.5 * scale, 0, T);
    g.fill();
    text('4 layers active', statusX + 17 * scale, bodyY + 15 * scale, 8, '#b8e4ba', 500);

    const stats = [
      ['09', 'SHIPPED SYSTEMS'],
      ['345', 'TESTS'],
      ['15/15', 'SECURITY']
    ];
    const statGap = 8 * scale;
    const statW = (mainW - statGap * 2) / 3;
    stats.forEach(([value, label], index) => {
      const x = mainX + index * (statW + statGap);
      card(x, statsY, statW, statsH);
      text(label, x + 10 * scale, statsY + 16 * scale, 7.5, '#8e9991', 500);
      text(value, x + 10 * scale, statsY + 42 * scale, 21, '#f0f3f0', 500);
      if (index === 1) {
        g.fillStyle = orange;
        g.fillRect(x + statW - 12 * scale, statsY + 11 * scale, 3 * scale, 3 * scale);
      }
    });

    card(mainX, lowerY, chartW, lowerH);
    card(stackX, lowerY, stackW, lowerH);
    text('Signal path', mainX + 11 * scale, lowerY + 17 * scale, 9, '#e9eee9', 500);
    text(
      chartW < 185 * scale ? 'Edge to interface' : 'EDGE  →  SERVICES  →  RCA  →  UI',
      mainX + 11 * scale,
      lowerY + 31 * scale,
      7.5,
      '#89948c',
      400
    );

    const graphLeft = mainX + 11 * scale;
    const graphRight = mainX + chartW - 11 * scale;
    const graphTop = lowerY + 40 * scale;
    const graphBottom = lowerY + lowerH - 11 * scale;
    g.strokeStyle = 'rgba(230,238,232,0.07)';
    g.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const y = graphTop + ((graphBottom - graphTop) * i) / 4;
      g.beginPath();
      g.moveTo(graphLeft, y);
      g.lineTo(graphRight, y);
      g.stroke();
    }
    g.strokeStyle = orange;
    g.lineWidth = 1.6 * scale;
    g.beginPath();
    const points = 36;
    for (let i = 0; i <= points; i++) {
      const x = graphLeft + ((graphRight - graphLeft) * i) / points;
      const pulse = RM ? 0 : t * 1.2;
      const wave = Math.sin(i * 0.42 - pulse) * 0.18 + Math.sin(i * 0.13 + pulse * 0.45) * 0.1;
      const y = graphTop + (graphBottom - graphTop) * (0.52 + wave);
      i === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();

    text('Verified stack', stackX + 10 * scale, lowerY + 17 * scale, 9, '#e9eee9', 500);
    const stackItems = ['ESP32', 'Docker', 'React 19'];
    stackItems.forEach((item, index) => {
      const y = lowerY + (39 + index * 23) * scale;
      g.fillStyle = index === 2 ? orange : '#8fe394';
      g.beginPath();
      g.arc(stackX + 12 * scale, y - 3 * scale, 2.3 * scale, 0, T);
      g.fill();
      text(item, stackX + 20 * scale, y, 8.5, '#c6cec8');
    });

    text('End-to-end telemetry verified', mainX, top + panelH - 10 * scale, 8, '#9da8a0');
    text('4 / 4 LAYERS', mainX + mainW - 68 * scale, top + panelH - 10 * scale, 8, orangeBright, 500);
    g.restore();
  };

  const iso = (x, y, w = 96, h = 48) => `M${x} ${y - h / 2}L${x + w / 2} ${y}L${x} ${y + h / 2}L${x - w / 2} ${y}Z`;
  const isoBox = (x, y, d = 12, hot = false) => `
  <path d="${iso(x, y + d)}" fill="${hot ? '#7a2a14' : '#1b1d1c'}"/>
  <path d="M${x - 48} ${y}V${y + d}L${x} ${y + 24 + d}V${y + 24}Z" fill="${hot ? '#a63a1c' : '#151716'}" stroke="rgba(255,255,255,.08)"/>
  <path d="M${x + 48} ${y}V${y + d}L${x} ${y + 24 + d}V${y + 24}Z" fill="${hot ? '#cf4a25' : '#101211'}" stroke="rgba(255,255,255,.08)"/>
  <path d="${iso(x, y)}" fill="${hot ? 'var(--orange)' : '#232625'}" stroke="${hot ? 'var(--orange-bright)' : 'rgba(255,255,255,.22)'}"/>
  <path d="${iso(x, y, 52, 26)}" fill="none" stroke="${hot ? 'rgba(8,9,9,.55)' : 'rgba(var(--orange-rgb),.5)'}"/>`;

  const FX_WEB = `<div class="fx pv pv-web">
<header class="fx-h fx-chrome"><span class="d"></span><span class="d"></span><span class="d"></span><em>royson-salis / engineering</em></header>
<div class="pv-page">
  <nav class="pv-nav"><b>RS<i></i></b><span>SYSTEMS &amp; FULL-STACK</span><div><a class="on">Home</a><a>Systems</a><a>Process</a><a>Contact</a></div></nav>
  <div class="pv-hero">
    <div class="pv-copy">
      <small>[ ENGINEERING · PRODUCT · DESIGN ]</small>
      <h3>PRODUCTS<br>BUILT,<em>from the inside out.</em></h3>
      <p>Hardware, software and interfaces, shaped into one clear product.</p>
      <div class="pv-cta"><a><u>→</u>Explore systems</a><span>01 / 04</span></div>
    </div>
    <div class="pv-art" role="img" aria-label="Layered stack from hardware to product interface">
      <span class="pv-corner tl"></span><span class="pv-corner br"></span>
      <svg viewBox="0 0 300 230" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs><linearGradient id="pvg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--orange)" stop-opacity=".35"/><stop offset="1" stop-color="var(--orange)" stop-opacity="0"/></linearGradient></defs>
        <path d="M150 20V215" stroke="rgba(var(--orange-rgb),.55)" stroke-dasharray="3 5" class="pv-flow"/>
        <path d="M150 20L150 215L150 215" fill="url(#pvg)" opacity="0"/>
        <g class="pv-stack">
          ${isoBox(150, 170)}
          ${isoBox(150, 128)}
          ${isoBox(150, 86)}
          ${isoBox(150, 44, 12, true)}
        </g>
        <g class="pv-tags" font-family="JetBrains Mono,monospace" font-size="7.5" fill="#8f9490">
          <path d="M200 52H236M200 94H236M200 136H236M200 178H236" stroke="rgba(255,255,255,.18)"/>
          <text x="240" y="50" fill="var(--orange-bright)">04 INTERFACE</text><text x="240" y="92">03 SYSTEMS</text><text x="240" y="134">02 EDGE</text><text x="240" y="176">01 HARDWARE</text>
        </g>
      </svg>
      <div class="pv-stats"><div><b>09</b><small>Shipped systems</small></div><div><b>345</b><small>Tests</small></div><div><b>33</b><small>Public repos</small></div></div>
    </div>
  </div>
  <div class="pv-tile"><span>LET'S BUILD<br>WHAT'S NEXT</span><u>↗</u></div>
</div>
<footer class="pv-f"><span><u></u>Hardware</span><span><u></u>Systems</span><span><u></u>Product design</span><i>EST. 2026</i></footer>
</div>`;

  const wv = (n, ph, amp = 1) => {
    let d = '';
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * 300;
      const y = 56 + (Math.sin(i * 0.5 + ph) * 16 + Math.sin(i * 0.17 + ph * 2) * 10) * amp;
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d;
  };

  const FX_SYS = `<div class="fx pv pv-sys">
<header class="fx-h"><i class="fx-logo">R</i><b>Intelligent systems</b><span class="fx-live"><u></u>4 layers active</span></header>
<div class="pv-body">
  <nav class="pv-side"><small>WORKSPACE</small><a class="on">Overview</a><a>Edge nodes</a><a>Service mesh</a><a>RCA / ML</a><div class="pv-ring"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="4"/><circle cx="20" cy="20" r="15" fill="none" stroke="var(--orange)" stroke-width="4" stroke-dasharray="94" stroke-dashoffset="0" transform="rotate(-90 20 20)"/></svg><b>100%</b><small>checks</small></div></nav>
  <div class="pv-main">
    <div class="pv-top"><div><small>[ SYSTEMS OVERVIEW ]</small><h4>FROM FIELD SIGNALS<br><em>TO VERIFIED INTERFACES</em></h4></div>
      <div class="pv-kpis"><div><b>09</b><small>Shipped</small></div><div><b>345</b><small>Tests</small><i></i></div><div><b>15/15</b><small>Security</small></div></div></div>
    <div class="pv-map">
      <svg viewBox="0 0 420 150" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs><pattern id="pvgrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(255,255,255,.05)"/></pattern><filter id="pvglow"><feGaussianBlur stdDeviation="3"/></filter></defs>
        <rect width="420" height="150" fill="url(#pvgrid)"/>
        <path id="pvpath" d="M60 95L150 55L250 95L350 55" fill="none" stroke="rgba(var(--orange-rgb),.35)" stroke-width="1.5" stroke-dasharray="4 5" class="pv-flow"/>
        <path d="M60 95L150 55L250 95L350 55" fill="none" stroke="var(--orange)" stroke-width="1.5" filter="url(#pvglow)" opacity=".5"/>
        <g transform="translate(60 95) scale(.5)">${isoBox(0, 0, 10)}</g>
        <g transform="translate(150 55) scale(.5)">${isoBox(0, 0, 10)}</g>
        <g transform="translate(250 95) scale(.5)">${isoBox(0, 0, 10)}</g>
        <g transform="translate(350 55) scale(.5)">${isoBox(0, 0, 14, true)}</g>
        <g font-family="JetBrains Mono,monospace" font-size="7" fill="#9aa09b" text-anchor="middle"><text x="60" y="135">01 EDGE · ESP32</text><text x="150" y="95">02 SERVICES</text><text x="250" y="135">03 RCA / ML</text><text x="350" y="95" fill="var(--orange-bright)">04 INTERFACE</text></g>
        <circle r="3" fill="#fff"><animateMotion dur="5s" repeatCount="indefinite" path="M60 95L150 55L250 95L350 55"/></circle>
      </svg>
    </div>
    <div class="pv-low">
      <div class="pv-card"><header><b>Signal path</b><small>latency · ms</small></header>
        <svg viewBox="0 0 300 100" preserveAspectRatio="none"><defs><linearGradient id="fxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--orange)" stop-opacity=".35"/><stop offset="1" stop-color="var(--orange)" stop-opacity="0"/></linearGradient></defs>
        <g stroke="rgba(255,255,255,.06)"><path d="M0 25H300M0 50H300M0 75H300"/></g>
        <path d="${wv(40, 1.2, .7)}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1" vector-effect="non-scaling-stroke"/>
        <path d="${wv(40, 0)} L300 100 L0 100Z" fill="url(#fxg)"/>
        <path class="fx-line" d="${wv(40, 0)}" fill="none" stroke="var(--orange)" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg></div>
      <div class="pv-card pv-stackcard"><header><b>Verified stack</b></header><ul><li><i class="g"></i>ESP32<em>OK</em></li><li><i class="g"></i>Docker<em>OK</em></li><li><i class="o"></i>React 19<em>LIVE</em></li></ul></div>
    </div>
  </div>
</div>
<footer class="fx-f"><span>End-to-end telemetry verified</span><b>4 / 4 layers</b></footer></div>`;
  const fin = document.getElementById('rs-final');
  let finMode = '', finOn = false;
  const syncFinal = p => {
    if (!fin) return;
    if (finMode !== mode) { finMode = mode; fin.innerHTML = mode === 'websites' ? FX_WEB : FX_SYS; }
    fin.style.opacity = String(p);
    fin.style.visibility = p > 0.01 ? 'visible' : 'hidden';
    const on = finOn ? p > 0.4 : p > 0.6;
    if (on !== finOn) { finOn = on; fin.classList.toggle('on', on); }
  };

  let heroVisible = true;
  new IntersectionObserver(es => { heroVisible = es[0].isIntersecting; }, { threshold: 0 }).observe(cv);

  const f = ms => {
    requestAnimationFrame(f);
    if (!heroVisible || window.heroPaused) return;
    const t = ms / 1000;
    const r = scene.getBoundingClientRect();
    const dist = Math.max(1, r.height - innerHeight);
    const p = innerWidth <= 900 ? (manualStage !== null ? manualStage : 1) : cl(-r.top / dist);
    pv = RM ? p : pv + (p - pv) * 0.06;

    const stg = Math.min(4, Math.floor(pv * 5));
    if (stg !== last) { last = stg; setStage(stg); }
    const stages = mode === 'websites' ? WEBSITE_STAGES : STAGES;
    const layers = mode === 'websites' ? WEBSITE_LAYERS : LAYERS;
    const activeConduits = mode === 'websites' ? websiteConduits : conduits;
    const explodeOffsets = layers.map((L, idx) => {
      const built = ez(cl((pv - L.s) / 0.17));
      return (1 - built) * (idx - 1.5) * EXPLODE_DISTANCE;
    });

    cx = W * 0.5;
    cy = H * 0.52;
    U = Math.min(H * 0.19, W * 0.14);

    if (!drag) dyaw *= 0.995;
    const turn = pv * pv * (3 - 2 * pv);
    yaw = 0.62 * (1 - turn) + (RM ? 0 : Math.sin(t * 0.35) * 0.14 * (1 - turn)) + dyaw + mx * 0.12 * (1 - turn);
    pit = 0.46 + (Math.PI / 2 - 0.46) * turn + dp + my * 0.08 * (1 - turn);
    const uiReveal = ez(cl((pv - 0.78) / 0.22));
    const finalView = uiReveal > 0.94;
    if (mainCard) mainCard.classList.toggle('is-final', finalView);
    if (stageName) stageName.textContent = finalView
      ? (mode === 'websites' ? 'Landing page preview' : 'Systems overview')
      : stages[stg].title;
    if (canvasHint) canvasHint.textContent = finalView ? 'Interface preview' : 'Drag to rotate';

    g.clearRect(0, 0, W, H);
    g.lineJoin = 'round';
    g.save();
    g.globalAlpha = 1 - uiReveal;
    { // ambient halo, sweeping scan plane, rotating tick ring, frame brackets
      const hh = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.62);
      hh.addColorStop(0, acc(0.12 + 0.03 * Math.sin(t * 1.2))); hh.addColorStop(0.6, acc(0.03)); hh.addColorStop(1, acc(0));
      g.fillStyle = hh; g.fillRect(0, 0, W, H);
      const sy = Y1 + (Y4 - Y1) * ((t * 0.14) % 1), sw = 1.7, sd = 1.3;
      const sq = [[-sw, -sd], [sw, -sd], [sw, sd], [-sw, sd]].map(([a, b]) => pr(a, sy, b));
      g.fillStyle = acc(0.035); g.strokeStyle = acc(0.32); g.lineWidth = 1; g.beginPath();
      sq.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = wh(0.2); g.beginPath();
      for (let i3 = 0; i3 < 72; i3++) { const a = i3 / 72 * T + t * 0.06, r1 = i3 % 6 ? 2.28 : 2.4, p0 = pr(Math.cos(a) * 2.2, Y1 - 0.18, Math.sin(a) * 2.2), p1 = pr(Math.cos(a) * r1, Y1 - 0.18, Math.sin(a) * r1); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); }
      g.stroke();
      const m = 14, k = 12; g.strokeStyle = wh(0.35); g.beginPath();
      [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([x, y, dx, dy]) => { g.moveTo(x + dx * k, y); g.lineTo(x, y); g.lineTo(x, y + dy * k); });
      g.stroke();
    }

    // Base CAD Datum Rings
    g.lineWidth = 1;
    [1.25, 1.92].forEach((rr, i) => {
      g.strokeStyle = wh(0.16 - i * 0.06);
      g.beginPath();
      for (let i2 = 0; i2 <= 48; i2++) {
        const a = (i2 / 48) * T, q = pr(Math.cos(a) * rr, Y1 - 0.18, Math.sin(a) * rr);
        i2 ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]);
      }
      g.closePath();
      g.stroke();
    });

    // Vertical Telemetry Bus Conduits
    g.setLineDash([3, 5]);
    const conduitAlpha = stg === 4 ? 0.45 : 0.16;
    activeConduits.forEach((pts, ci) => {
      g.strokeStyle = ci === 1 && stg >= 2 ? acc(conduitAlpha) : wh(conduitAlpha);
      g.beginPath();
      pts.forEach((pt, idx) => {
        const q = pr(pt[0], pt[1] + explodeOffsets[idx], pt[2]);
        idx ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]);
      });
      g.stroke();
    });
    g.setLineDash([]);

    // Highlight the active layer, with Layer 03 (idx === 2) always accented in orange.
    layers.forEach((L, idx) => {
      const isFocused = stg === idx;
      const completed = idx < stg;
      const isOrange = idx === 2;
      const alpha = isFocused ? 1 : isOrange ? 0.62 : completed ? 0.38 : 0.12;
      const explodeY = explodeOffsets[idx];
      drawCAD(L.lines, isOrange ? acc : wh, alpha, isFocused ? 1.15 : 0.85, explodeY, isFocused);

      if (mode === 'systems' && idx === 3 && stg >= 3) {
        drawCAD(layer4Accent, wh, isFocused ? 1 : 0.38, 1.15, explodeY, isFocused);
      }

      if (mode === 'systems' && idx === 2 && stg >= 2) {
        drawCAD(layer3Fault, acc, isFocused ? 1 : 0.62, 1.4, explodeY, isFocused);
      }

      // Live Telemetry Waveform on Layer 04 Dashboard
      if (mode === 'systems' && idx === 3 && stg >= 3) {
        g.strokeStyle = wh(isFocused ? 0.95 : 0.38);
        g.lineWidth = 1.5;
        g.beginPath();
        for (let k = 0; k <= 28; k++) {
          const u = -0.72 + (k / 28) * 1.44;
          const v = Math.sin(k * 0.55 - t * 4.5) * 0.16 + Math.cos(k * 1.1 + t * 2) * 0.08;
          const q = pr(-0.3 + u, Y4 + 0.15 + explodeY, v);
          k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]);
        }
        g.stroke();
      }
    });

    layers.forEach((L, idx) => {
      if (stg !== idx || RM) return;
      const u = (t * 0.55 + idx * 0.2) % 1;
      const s = 0.35 + u * 0.75;
      const y = L.y + explodeOffsets[idx] + 0.05;
      const corners = [[-1.4 * s, -0.95 * s], [1.4 * s, -0.95 * s], [1.4 * s, 0.95 * s], [-1.4 * s, 0.95 * s]].map(([x, z]) => pr(x, y, z));
      g.strokeStyle = acc((1 - u) * 0.38);
      g.lineWidth = 1;
      g.beginPath();
      corners.forEach((point, index) => index ? g.lineTo(point[0], point[1]) : g.moveTo(point[0], point[1]));
      g.closePath();
      g.stroke();
    });

    if (mode === 'websites') {
      layers.forEach((L, idx) => {
        const built = ez(cl((pv - L.s) / 0.17));
        const alpha = stg === 4 ? 0.95 : idx < stg ? 0.85 : stg === idx ? 0.3 + built * 0.7 : 0.1;
        const layerAlpha = idx === stg ? 1 : idx < stg ? 0.38 : alpha * (0.78 + 0.22 * Math.sin(t * 3 + idx));
        const isOrange = idx === 2;
        drawCAD(webAccents[idx], isOrange ? acc : wh, isOrange ? Math.max(layerAlpha, 0.62) : layerAlpha, 1.25, explodeOffsets[idx], idx === stg);
      });

      const lit = index => stg === index ? 1 : index < stg ? 0.38 : 0.12;
      {
        const points = [[-0.85, 0], [-0.4, 0], [0.15, 0], [0.62, 0], [0.98, 0]];
        const progress = (t * 0.3) % 1;
        const segment = Math.min(3, Math.floor(progress * 4));
        const fraction = progress * 4 - segment;
        const point = pr(
          points[segment][0] + (points[segment + 1][0] - points[segment][0]) * fraction,
          Y1 + 0.05 + explodeOffsets[0],
          0
        );
        g.fillStyle = wh(0.95 * lit(0));
        g.beginPath();
        g.arc(point[0], point[1], 2.6, 0, T);
        g.fill();
      }

      {
        const xs = [-0.9, 0, 0.9];
        const progress = (t * 0.22) % 1;
        const segment = Math.min(1, Math.floor(progress * 2));
        const fraction = progress * 2 - segment;
        const point = pr(
          xs[segment] + (xs[segment + 1] - xs[segment]) * fraction,
          Y2 + 0.1 + explodeOffsets[1] + Math.sin(fraction * Math.PI) * 0.08,
          -0.05
        );
        g.fillStyle = wh(0.95 * lit(1));
        g.beginPath();
        g.arc(point[0], point[1], 2.4, 0, T);
        g.fill();
      }

      for (let ring = 0; ring < 3; ring++) {
        const rotation = t * 0.9 + ring * T / 3;
        const cosine = Math.cos(rotation), sine = Math.sin(rotation), points = [];
        for (let i = 0; i <= 36; i++) {
          const angle = i / 36 * T;
          points.push(pr(
            0.95 + 0.2 * Math.cos(angle) * cosine,
            Y3 + 0.3 + explodeOffsets[2] + 0.2 * Math.sin(angle),
            0.15 + 0.2 * Math.cos(angle) * sine
          ));
        }
        g.strokeStyle = wh((ring ? 0.5 : 0.9) * lit(2));
        g.lineWidth = 1;
        g.beginPath();
        points.forEach((point, index) => index ? g.lineTo(point[0], point[1]) : g.moveTo(point[0], point[1]));
        g.stroke();
      }
      {
        const point = pr(0.95, Y3 + 0.3 + explodeOffsets[2], 0.15);
        g.fillStyle = wh(0.95 * lit(2));
        g.beginPath();
        g.arc(point[0], point[1], 2.8, 0, T);
        g.fill();
      }

      {
        const y = Y4 + 0.16 + explodeOffsets[3];
        if (RM || Math.floor(t * 2) % 2 === 0) {
          const start = pr(-0.5, y, -0.1), end = pr(-0.5, y, 0.02);
          g.strokeStyle = wh(lit(3));
          g.lineWidth = 1.6;
          g.beginPath();
          g.moveTo(start[0], start[1]);
          g.lineTo(end[0], end[1]);
          g.stroke();
        }
        const x = -1.0 + ((t * 0.35) % 1) * 2.0;
        const start = pr(x, y, -0.62), end = pr(x, y, 0.7);
        g.strokeStyle = wh(0.28 * lit(3));
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(start[0], start[1]);
        g.lineTo(end[0], end[1]);
        g.stroke();
      }
    }

    // Animated Request Packets on Service Mesh
    if (mode === 'systems' && (stg === 1 || stg === 4)) {
      svcEdges.forEach(([a, b], i) => {
        const u = (t * 0.7 + i * 0.23) % 1;
        const pA = svcPos[a], pB = svcPos[b];
        const q = pr(pA[0] + (pB[0] - pA[0]) * u, Y2 + 0.12, pA[2] + (pB[2] - pA[2]) * u);
        g.fillStyle = i % 2 === 0 ? acc(0.95) : wh(0.95);
        g.beginPath();
        g.arc(q[0], q[1], 2.4, 0, T);
        g.fill();
      });
    }

    // Animated Vertical Telemetry Pulses (Edge -> Services -> RCA -> UI)
    activeConduits.forEach((pts, ci) => {
      const speed = stg === 4 ? 0.45 : 0.22;
      const u = (t * speed + ci * 0.33) % 1;
      const seg = Math.min(2, Math.floor(u * 3));
      const f0 = u * 3 - seg;
      const A = pts[seg], B = pts[seg + 1];
      const q = pr(A[0] + (B[0] - A[0]) * f0, A[1] + (B[1] - A[1]) * f0, A[2] + (B[2] - A[2]) * f0);
      g.fillStyle = ci === 1 ? acc(stg === 4 ? 1 : 0.6) : wh(stg === 4 ? 0.95 : 0.5);
      g.beginPath();
      g.arc(q[0], q[1], stg === 4 ? 2.8 : 2, 0, T);
      g.fill();
    });

    // CAD Leader Callouts
    const callouts = layers.map((L, idx) => {
      const q = pr(L.anchor[0], L.anchor[1] + explodeOffsets[idx], L.anchor[2]);
      return { L, idx, q, sx: q[0] >= cx ? 1 : -1, y: q[1] };
    });

    [-1, 1].forEach((side) => {
      const group = callouts
        .filter((callout) => callout.sx === side && (W >= 620 || stg === callout.idx || stg === 4))
        .sort((a, b) => a.q[1] - b.q[1]);
      const gap = group.length > 1 ? Math.min(16, (H - 28) / (group.length - 1)) : 0;
      group.forEach((callout, index) => {
        callout.y = Math.max(14, callout.q[1], index ? group[index - 1].y + gap : 14);
      });
      if (group.length && group[group.length - 1].y > H - 14) {
        group[group.length - 1].y = H - 14;
        for (let index = group.length - 2; index >= 0; index--) {
          group[index].y = Math.min(group[index].y, group[index + 1].y - gap);
        }
      }

      group.forEach(({ L, idx, q, sx, y }) => {
        const laneX = q[0] + sx * (W < 620 ? 10 : 20);
        const ex = q[0] + sx * (W < 620 ? 18 : 34);
        const active = stg === idx || stg === 4;
        g.strokeStyle = active ? acc(0.85) : wh(0.24);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(q[0], q[1]);
        g.lineTo(laneX, q[1]);
        g.lineTo(laneX, y);
        g.lineTo(ex, y);
        g.stroke();

        g.fillStyle = active ? '#ffffff' : 'rgba(235,235,231,0.38)';
        g.font = `${active ? 600 : 400} 9px "JetBrains Mono",monospace`;
        g.textAlign = sx > 0 ? 'left' : 'right';
        g.fillText(L.name, ex + sx * 6, y + 3);
      });
    });
    g.textAlign = 'left';
    g.restore();
    syncFinal(uiReveal);
  };

  requestAnimationFrame(f);
})();
