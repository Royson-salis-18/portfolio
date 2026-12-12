/* dom & geometry helpers */
const dec=(a,q)=>a.map(l=>{const o=[];let X=l[0],Y=l[1];o.push([X/q,Y/q]);for(let i=2;i<l.length;i+=2){X+=l[i];Y+=l[i+1];o.push([X/q,Y/q])}return o});
const NS='http://www.w3.org/2000/svg',$=(s,r=document)=>[...r.querySelectorAll(s)],clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const el=(p,t,a={},tx)=>{const n=document.createElementNS(NS,t);for(const k in a)n.setAttribute(k,a[k]);if(tx!=null)n.textContent=tx;if(p)p.appendChild(n);return n};

/* isometric helpers */
let OX=0,OY=0,N=0;
const X=(x,y,z=0)=>[OX+(x-y)*.866,OY+(x+y)*.5-z];
const D=(pts,cl)=>'M'+pts.map(q=>X(...q).map(v=>v.toFixed(1)).join(' ')).join('L')+(cl?'Z':'');
const pa=(p,pts,c='',cl=1)=>{const d=/\bd\b/.test(c);return el(p,'path',Object.assign({d:D(pts,cl),class:c+(d?'':' w')},d?{}:{pathLength:1,style:'animation-delay:'+((N++%14)*.07)+'s'}))};
const ln=(p,a,b,c='s')=>pa(p,[a,b],c,0);
const box=(p,x,y,z,w,d,h,c='')=>{pa(p,[[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],'f '+c);pa(p,[[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],'f '+c);pa(p,[[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],'f '+c)};
const ell=(p,x,y,z,r,c='')=>{const[a,b]=X(x,y,z);return el(p,'ellipse',{cx:a,cy:b,rx:r*1.2247,ry:r*.7071,class:c})};

/* utilities */
const scr=e=>{const t=e.dataset.t||(e.dataset.t=e.textContent),ch='01/\\|+·#';let i=0;const f=()=>{e.textContent=t.split('').map((c,k)=>k<i||c==' '?c:ch[Math.random()*ch.length|0]).join('');if(i++<=t.length)setTimeout(f,24)};f()};
const D2=(g,a,b,dur,o=0)=>{const c=el(g,'circle',{r:2.4,class:'af'});el(c,'animateMotion',{dur:dur+'s',begin:o+'s',repeatCount:'indefinite',path:D([a,b])})};
const dim=(g,a,b,t,o=[0,14,0])=>{const a2=a.map((v,i)=>v+o[i]),b2=b.map((v,i)=>v+o[i]);ln(g,a,a2,'s d');ln(g,b,b2,'s d');ln(g,a2,b2,'s');const[mx,my]=X((a2[0]+b2[0])/2,(a2[1]+b2[1])/2,a2[2]);el(g,'text',{x:mx,y:my+14,'text-anchor':'middle',class:'dm'},t)};

