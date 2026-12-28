/* The scrolling route map. Page: build.py (Layout: Scrolling route map); data: routemap/story.py. */
(function(){
const D=window.RSD,host=document.getElementById('rs');if(!D||!host)return;
if(!host.shadowRoot){const t=host.querySelector('template');host.attachShadow({mode:'open'}).appendChild(t.content);t.remove()}   // browsers from before 2023
const RT=host.shadowRoot,$=(q,e)=>(e||RT).querySelector(q),$$=(q,e)=>[].slice.call((e||RT).querySelectorAll(q)),box0=$('.rs');
const cv=$('#map'),g=cv.getContext('2d'),pc=$('#prof'),pg=pc.getContext('2d'),spot=$('#spot'),strip=$('#strip'),veil=$('#veil');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,B=D.beats,ST=D.stages,SE=D.secs;
RT.addEventListener('load',e=>{const i=e.target;if(i.tagName==='IMG'&&i.closest('.pic,#spot')){const a=i.naturalWidth/i.naturalHeight;i.classList.toggle('tall',a<1.2||a>2.2)}},true);
/* no Street View picture after all: the plain button, under the text */
RT.addEventListener('error',e=>{const i=e.target,b=i.tagName==='IMG'&&i.closest('.look');if(!b)return;const c=b.closest('.sc'),p=b.closest('.pic');i.remove();b.classList.remove('th');if(p&&c){$('.tx',c).append(b);p.remove()}},true);
/* pictures are fetched a few screens before they are needed */
const want=u=>{if(u&&!want[u]){want[u]=1;new Image().src=u}},fetchStep=s=>{$$('img[data-img]',s).forEach(i=>{if(!i.getAttribute('src'))i.src=D.shots[i.dataset.img]});
  (s.dataset.b!=null?[s]:$$('.s',s)).forEach(e=>{[e.dataset.pic,e.dataset.spot].forEach(n=>n&&want(D.shots[n]));const b=B[+e.dataset.b];(b.p||[]).concat(b.stop||[]).forEach(i=>{[D.pois[i].photo,D.pois[i].gs].forEach(n=>n&&want(D.shots[n]))})})};
if('IntersectionObserver'in window){const io=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){io.unobserve(x.target);fetchStep(x.target)}}),{rootMargin:'250% 0px'});requestAnimationFrame(()=>$$('.step').forEach(s=>io.observe(s)))}else requestAnimationFrame(()=>$$('.step').forEach(fetchStep));
/* ---- roads, in map units (the world is 256 wide) ---- */
const wx=l=>(l+180)/360*256,wy=l=>{const s=Math.sin(l*Math.PI/180);return(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*256};
function dec(s){const o=[];let i=0,a=0,n=0;const v=()=>{let b,h=0,r=0;do{b=s.charCodeAt(i++)-63;r|=(b&31)<<h;h+=5}while(b>=32);return r&1?~(r>>1):r>>1};while(i<s.length){a+=v();n+=v();o.push([wx(n/1e5),wy(a/1e5)])}return o}
ST.forEach(s=>{s.p=dec(s.pts);s.box=box(s.p)});
const OX=ST[0].p[0][0],OY=ST[0].p[0][1],K=4096;                     // paths are kept near zero so deep zooms stay exact
const line=p=>{const q=new Path2D();p.forEach((c,i)=>q[i?'lineTo':'moveTo']((c[0]-OX)*K,(c[1]-OY)*K));return q};
ST.forEach(s=>{s.path=line(s.p);let a=0;s.L=s.p.map((c,i)=>i?a+=Math.hypot(c[0]-s.p[i-1][0],c[1]-s.p[i-1][1])*K:0)});SE.forEach(k=>{const p=ST[k.s].p.slice(k.i0,k.i1+1);k.p=p;k.path=line(p);k.box=box(p)});
D.pois.forEach(p=>{p.x=wx(p.ll[1]);p.y=wy(p.ll[0])});
const NS=ST.length,MK=(D.marks||[]).map(m=>Object.assign(m,{p:m.ends.map(e=>[wx(e[2]),wy(e[1])])}));MK.forEach(m=>m.box=box(m.p));   // stages without a map: the villages they run between
function box(p){let a=1e9,b=1e9,c=-1e9,d=-1e9;p.forEach(q=>{a=Math.min(a,q[0]);b=Math.min(b,q[1]);c=Math.max(c,q[0]);d=Math.max(d,q[1])});return[a,b,c,d]}
const join=l=>box([].concat.apply([],l.map(b=>[[b[0],b[1]],[b[2],b[3]]]))),ALL=join(ST.concat(MK).map(s=>s.box));
function at(s,km){const c=s.cum;let a=1,b=c.length-1;while(a<b){const m=a+b>>1;c[m]<km?a=m+1:b=m}const f=Math.max(0,Math.min(1,(km-c[a-1])/((c[a]-c[a-1])||1)));return[s.p[a-1][0]+(s.p[a][0]-s.p[a-1][0])*f,s.p[a-1][1]+(s.p[a][1]-s.p[a-1][1])*f]}
const KM=256/40075/Math.cos(2*Math.atan(Math.exp(Math.PI*(1-2*OY/256)))-Math.PI/2);  // one kilometre in map units here
const mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),clamp=t=>Math.max(0,Math.min(1,t));
const mixv=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),z:mix(a.z,b.z,t)});
/* ---- camera ---- */
let W,H,R,phone;const PR=122;                               // PR: the strip on the right that belongs to the stage pills
function frame(y,ct){   // the part of the screen the text leaves free
  if(phone)return[24,y==='over'?58:30,W-24,Math.max(H*.26,(ct||H*.47)-14)];
  const l=y==='sec'?Math.min(W*.36,H<=740?420:480)+W*.045+40:Math.min(W*.42,560)+W*.03;return[l,86,W-PR-14,H-(y==='over'||y==='day'||y==='place'?60:128)];
}
let cardTop=0;
function fit(b,y,max,pad){const f=frame(y,cardTop),w=f[2]-f[0],h=f[3]-f[1];pad=pad||1;
  const z=Math.min(max||14.6,Math.log2(Math.min(w/((b[2]-b[0])*pad||1e-9),h/((b[3]-b[1])*pad||1e-9)))),s=Math.pow(2,z);
  return{x:(b[0]+b[2])/2+(W/2-(f[0]+f[2])/2)/s,y:(b[1]+b[3])/2+(H/2-(f[1]+f[3])/2)/s,z}}
const around=(q,km)=>[q[0]-km*KM,q[1]-km*KM,q[0]+km*KM,q[1]+km*KM];
let keys=[];
const STOP=1.2;                                        // how long a spot holds, against 1 for a sentence
/* One run per stage. The text may tell a stretch first and then go back to a corner on it; the route must not. So every stage gets
   one distance that only grows: a stretch stops where the next sentence takes over, and a sentence that looks back leaves the route where it is. */
(function(){
  const named={};B.forEach(b=>{b.stop=[];b.ka=b.kb=0;b.w=1;if(!b.p)return;const p=b.p.length>1?b.p.filter(i=>!named[i]):b.p;b.p=p.length?p:b.p.slice(-1);b.p.forEach(i=>named[i]=1)});   // a spot named twice is shown once
  ST.forEach((st,s)=>{
    const all=B.filter(b=>b.s===s),one=all.findIndex(b=>b.y==='sec'),run=all.slice(one>-1?one:Math.min(1,all.length-1)),cap=k=>Math.min(k,st.km),pk=i=>cap(D.pois[i].km),same={};if(!run.length)return;
    run.forEach(b=>{b.live=1;if(b.y!=='sec')return;
      if(b.p){const k=b.p.map(pk);b.lo=Math.min.apply(0,k);b.hi=Math.max.apply(0,k)}else if(b.km!=null)b.lo=b.hi=cap(b.km);else(same[b.k]=same[b.k]||[]).push(b)});
    Object.keys(same).forEach(k=>same[k].forEach((b,j,l)=>{b.soft=1;b.lo=mix(SE[k].a,SE[k].b,j/l.length);b.hi=mix(SE[k].a,SE[k].b,(j+1)/l.length)}));   // one stretch told over several cards: go on along it
    /* the most sentences that can be told in order without turning round */
    let ways=[{m:0,w:0,l:[]}];run.forEach(b=>{if(b.lo==null)return;const more=ways.filter(q=>q.m<=b.hi+1e-6).map(q=>({m:Math.max(q.m,b.lo),w:q.w+(b.p?1.5:1),l:q.l.concat(b)})),best={};
      ways.concat(more).forEach(q=>{const o=best[q.m];if(!o||q.w>o.w)best[q.m]=q});ways=Object.keys(best).map(k=>best[k])});
    const keep=ways.sort((a,b)=>b.w-a.w||a.m-b.m)[0].l;
    let end=run.length;while(end>0&&run[end-1].y!=='sec')end--;const tail=run.slice(end);tail.forEach(b=>b.tail=1);   // general words after the last stretch: drive on to the finish
    let pos=0;run.forEach((b,i)=>{
      if(b.tail){b.ka=pos;pos=b.kb=mix(pos,st.km,1/(run.length-i));return}
      if(keep.indexOf(b)<0){b.ka=b.kb=pos;return}
      b.ka=Math.max(pos,b.lo);let to=b.hi;if(b.soft)keep.slice(keep.indexOf(b)+1).forEach(n=>to=Math.min(to,n.lo>=b.ka?n.lo:n.soft?(b.ka+n.hi)/2:b.ka));pos=b.kb=Math.max(b.ka,to)});
    /* spots no sentence names get a stop where the route passes them */
    const mine=[];D.pois.forEach((p,i)=>{if(p.s===s&&!named[i])mine.push(i)});mine.sort((a,b)=>pk(a)-pk(b)).forEach(i=>{
      const x=pk(i),can=run.filter(b=>b.y==='sec'||b.tail||run.length===1),on=can.find(b=>x>=b.ka&&x<=b.kb&&b.kb>b.ka),pre=can.filter(b=>b.kb<=x).pop(),post=can.find(b=>b.ka>=x),b=on||(post&&post.soft&&x>=post.lo?post:pre||post);if(!b)return;
      (b.p||b.stop).push(i);b.ka=Math.min(b.ka,x);b.kb=Math.max(b.kb,x);
      let at=0;run.forEach(q=>{if(q.kb<at||q.ka<at){q.ka=Math.max(q.ka,at);q.kb=Math.max(q.kb,q.ka)}at=q.kb})});
    /* a card with stops on it goes from one to the next */
    run.forEach(b=>{const l=b.p?b.p.length>1?b.p:[]:b.stop;if(!l.length)return;l.sort((x,y)=>D.pois[x].km-D.pois[y].km);const km=i=>Math.max(b.ka,Math.min(b.kb,pk(i)));let at=b.ka;b.legs=[];
      l.forEach((i,j)=>{const to=km(i);if(!b.p||j)b.legs.push({ka:at,kb:to,w:b.p?.35:.22+.78*(to-at)/((b.kb-b.ka)||1)});b.legs.push({ka:to,kb:to,w:STOP,p:i});at=to});
      if(!b.p)b.legs.push({ka:at,kb:b.kb,w:.22+.78*(b.kb-at)/((b.kb-b.ka)||1)});b.w=b.legs.reduce((a,l)=>a+l.w,0)});
  });
})();
/* where a beat has got to: the view, the distance, and the spot being shown */
function walk(b,t){
  if(!b.legs)return{v:mixv(b.v0,b.v1,t),km:b.k0==null?null:mix(b.k0,b.k1,t),sp:b.p?b.p[0]:null,sa:b.p?1:0};
  let u=t*b.w,i=0;while(i<b.legs.length-1&&u>b.legs[i].w)u-=b.legs[i++].w;const l=b.legs[i],e=clamp(u/l.w);
  if(l.p!=null)return{v:mixv(l.va,l.vb,e),km:l.kb,sp:l.p,sa:clamp(e/.14)*clamp((1-e)/.14)};
  return{v:glide(l.va,l.vb,ease(e)),km:mix(l.ka,l.kb,ease(e)),sp:null,sa:0};
}
const legT=(b,f)=>{let u=0;for(const l of b.legs){const r=f(l);if(r!=null)return(u+r*l.w)/b.w;u+=l.w}return .5};
const kmT=(b,km)=>b.legs?legT(b,l=>l.p==null&&km<=l.kb+1e-6?clamp((km-l.ka)/((l.kb-l.ka)||1)):null):b.k1>b.k0?clamp((km-b.k0)/(b.k1-b.k0)):.3;
const spotY=i=>{for(const k of keys){const b=B[k.b];if(b.p&&!b.legs&&b.p.indexOf(i)>-1)return(k.a+k.z)/2;if((b.stop&&b.stop.indexOf(i)>-1)||(b.p&&b.p.indexOf(i)>-1))return k.a+(k.z-k.a)*legT(b,l=>l.p===i?.5:null)}return null};
/* close up on each spot in turn, and the way between them */
function spots(b,st){const f=i=>{const q=D.pois[i];return fit(around([q.x,q.y],Math.min(1.3,st.km/4)),'sec',16)};b.legs.forEach(l=>{if(l.p!=null){l.va=f(l.p);l.vb=Object.assign({},l.va,{z:l.va.z+.12})}});
  b.legs.forEach((l,j)=>{if(l.p!=null)return;l.va=j?b.legs[j-1].vb:b.v0;l.vb=b.legs[j+1]?b.legs[j+1].va:b.v1})}
const drift=(v,n)=>n?{x:v.x+Math.cos(n*2.1)*W*.035/Math.pow(2,v.z),y:v.y+Math.sin(n*2.1)*W*.03/Math.pow(2,v.z),z:v.z+.05*(n%3)}:v;
/* a spot far to the right on a narrow screen: move the map so that its photo card fits between it and the pills */
function clear(v,i){if(phone||!v)return v;const q=D.pois[i],s=Math.pow(2,v.z),x=(q.x-v.x)*s+W/2,w=$('.sc',spot).offsetWidth,to=W-PR-w-30;if(x<=to||x-74-w>=frame('sec')[0]-26)return v;return Object.assign({},v,{x:v.x+(x-to)/s})}
function plan(){
  let was='',rep=0;const again=b=>{const k=b.y+(b.y==='day'?b.d.join()+'/'+b.m:b.y==='place'?b.m:b.s);rep=k===was?rep+1:0;was=k;return rep};
  B.forEach((b,i)=>{const kk=keys.find(k=>k.b===i);cardTop=!kk?0:kk.step.classList.contains('hero')?H-kk.step.firstElementChild.offsetHeight-H*.12:parseFloat(kk.step.style.getPropertyValue('--top'))||0;
    const st=b.s!=null?ST[b.s]:null,k=b.k!=null?SE[b.k]:null;
    b.on=ST.map((_,n)=>b.y==='over'?1:b.y==='day'?(b.d.indexOf(n)>-1?1:.16):n===b.s?1:.16).concat(MK.map((_,n)=>b.y==='over'||(b.m||[]).indexOf(n)>-1?1:0));
    b.k0=b.k1=null;
    if(b.y==='over'){b.v0=drift(fit(ALL,'over',14,1.12),again(b));b.v1=Object.assign({},b.v0,{z:b.v0.z+.12});return}
    if(b.y==='day'){b.v0=drift(fit(join(b.d.map(n=>ST[n].box).concat((b.m||[]).map(n=>MK[n].box))),'day',12.6,1.25),again(b));b.v1=Object.assign({},b.v0,{z:b.v0.z+.1});return}
    if(b.y==='place'){b.v0=drift(fit(MK[b.m[0]].box,'place',12.6,1.5),again(b));b.v1=Object.assign({},b.v0,{z:b.v0.z+.1});return}
    if(b.y==='stage'&&!b.p&&b.km==null){const intro=!kk||kk.step.dataset.n==null;b.v0=drift(fit(st.box,'stage',st.km<4?(intro?16.4:16.9):14.4,1.12),again(b));b.v1=Object.assign({},b.v0,{z:b.v0.z+.08});b.k0=b.ka;b.k1=b.kb;
      if(b.live&&!b.tail&&!b.legs&&i&&B[i-1].v1){const o=B[i-1].v1;b.v0=Object.assign({},o,{z:o.z-.22});b.v1=Object.assign({},o,{z:o.z-.3})}   // a general remark halfway: lean back a little, don't leave
      if(b.legs){spots(b,st);b.legs[0].va=b.v0}return}
    was='';
    if(b.p&&b.legs){b.k0=b.ka;b.k1=b.kb;spots(b,st);b.v0=b.legs[0].va;b.v1=b.legs[b.legs.length-1].vb;return}
    if(b.p){const q=D.pois[b.p[0]];b.k0=b.ka;b.k1=b.kb;b.v0=fit(around([q.x,q.y],Math.min(1.15,st.km/4)),'sec',16.4);b.v1=Object.assign({},b.v0,{z:b.v0.z+.15});return}
    if(b.km!=null&&b.legs){const f=q=>fit(around(q,Math.min(1.3,st.km/4)),'sec',16);b.k0=b.ka;b.k1=b.kb;b.v0=f(at(st,b.ka));b.v1=Object.assign({},f(at(st,b.kb)));let last=b.v0;
      b.legs.forEach(l=>{if(l.p==null){l.va=last;return}const q=D.pois[l.p];l.va=f([q.x,q.y]);l.vb=Object.assign({},l.va,{z:l.va.z+.12});last=l.vb});b.legs.forEach((l,j)=>{if(l.p==null)l.vb=b.legs[j+1]?b.legs[j+1].va:b.v1});return}
    if(b.km!=null){b.k0=b.ka;b.k1=b.kb;b.v0=fit(around(at(st,Math.min(b.km,st.km)),Math.min(1.3,st.km/4)),'sec',16.4);b.v1=Object.assign({},b.v0,{z:b.v0.z+.15});return}
    b.k0=b.ka;b.k1=b.kb;const v=fit(k.box,'sec',st.km<4?16.4:14.6,1.2),m=[(k.box[0]+k.box[2])/2,(k.box[1]+k.box[3])/2],a=at(st,b.k0),e=at(st,b.k1),L=.22;
    b.v0={x:v.x+(a[0]-m[0])*L,y:v.y+(a[1]-m[1])*L,z:v.z};b.v1={x:v.x+(e[0]-m[0])*L,y:v.y+(e[1]-m[1])*L,z:v.z};
    if(b.legs){let last=b.v0;b.legs.forEach(l=>{if(l.p==null){l.va=last;return}const q=D.pois[l.p],pv=fit(around([q.x,q.y],Math.min(1.5,st.km/4)),'sec',16),z=Math.max(pv.z,v.z);if(phone){const f=Math.pow(2,pv.z-z);pv.x=q.x+(pv.x-q.x)*f;pv.y=q.y+(pv.y-q.y)*f}   // closer in than the fit: keep the spot clear of the card
        
        l.va=mixv(v,Object.assign({},pv,{z}),.78);l.vb=mixv(v,Object.assign({},pv,{z}),.9);last=l.vb});
      b.legs.forEach((l,j)=>{if(l.p==null)l.vb=b.legs[j+1]?b.legs[j+1].va:b.v1})}
  });
  B.forEach(b=>{if(b.p&&!b.legs){b.v0=clear(b.v0,b.p[0]);b.v1=clear(b.v1,b.p[0])}if(!b.legs)return;const l=b.legs;l.forEach(q=>{if(q.p!=null){q.va=clear(q.va,q.p);q.vb=clear(q.vb,q.p)}});
    l.forEach((q,j)=>{if(q.p!=null)return;if(j)q.va=l[j-1].vb;if(l[j+1])q.vb=l[j+1].va});if(l[0].p!=null)b.v0=l[0].va;if(l[l.length-1].p!=null)b.v1=l[l.length-1].vb});
}
/* where each stop sits on the page (phones: more page for the same road, as one swipe goes far there). A long way to the next sentence's place gets a longer scroll, so the route never races */
const far2=(b,c,per,max)=>b&&c&&b.s!=null&&b.s===c.s?Math.min(max,Math.max(0,c.ka-b.kb-1.5)*per):0;
const beatsOf=s=>(s.dataset.b!=null?[s]:$$('.s',s)).map(e=>B[+e.dataset.b]),weigh=l=>l.reduce((a,b,j)=>a+b.w+(j?far2(l[j-1],b,.09,.9):0),0);
function measure(){
  stop();me.v=me.an=null;
  W=innerWidth;H=innerHeight;phone=W<=820;R=Math.min(devicePixelRatio||1,2);
  cv.width=W*R;cv.height=H*R;const pr=pc.getBoundingClientRect();pc.width=pc.clientWidth*R;pc.height=pc.clientHeight*R;
  keys=[];
  $$('.step').forEach((s,i,l)=>{const c=s.firstElementChild,n=+s.dataset.n||1,h=c.offsetHeight,hero=s.classList.contains('hero');
    const top=hero?0:phone?H-h-72:Math.min(Math.max(70,(H-h)/2-(s.classList.contains('day')?0:24)),H-h-(s.classList.contains('day')?24:104));   // text taller than the screen is read on its way up, then holds
    const mine=beatsOf(s),w=weigh(mine),next=l[i+1]&&beatsOf(l[i+1])[0],add=far2(mine[mine.length-1],next,.075,.65);s.style.marginBottom=add?((phone?.5+add*1.35:.36+add))*H+'px':'';const hold=hero?0:(w>1.01?w*H*(phone?.54:.36):H*(phone?.3:.22));
    if(!hero){s.style.setProperty('--top',top+'px');s.style.height=h+hold+'px'}});
  const sy=scrollY;                                   // read after the heights are set: the browser may have shifted the page
  $$('.step').forEach(s=>{const c=s.firstElementChild,ids=s.dataset.b!=null?[s]:$$('.s',s),h=c.offsetHeight,hero=s.classList.contains('hero'),top=parseFloat(s.style.getPropertyValue('--top'))||0;
    const a=s.getBoundingClientRect().top+sy-top,len=hero?H*.12:s.offsetHeight-h;
    const bs=beatsOf(s),all=weigh(bs);let cu=0;ids.forEach((e,j)=>{const g=ids.length>1?.16:0,w=bs[j].w;if(j)cu+=far2(bs[j-1],bs[j],.09,.9);keys.push({b:+e.dataset.b,el:e,step:s,a:a+len*(cu+(j?g:-.12))/all,z:a+len*(cu+w-(j<ids.length-1?g:-.12))/all});cu+=w})});
  plan();byStage=ST.map((_,s)=>keys.filter(k=>B[k.b].s===s));dirty=true;
}
/* the smooth zoom-out-and-in between two views (van Wijk) */
function glide(a,b,t){const w0=W/Math.pow(2,a.z),w1=W/Math.pow(2,b.z),dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy,r=1.2,r2=r*r,r4=r2*r2;let S,u,w;
  if(d2<1e-14||Math.sqrt(d2)<w0*1e-3){S=Math.log(w1/w0)/r;u=t;w=w0*Math.exp(r*t*S)}
  else{const d1=Math.sqrt(d2),b0=(w1*w1-w0*w0+r4*d2)/(2*w0*r2*d1),b1=(w1*w1-w0*w0-r4*d2)/(2*w1*r2*d1),r0=Math.log(Math.sqrt(b0*b0+1)-b0),r1=Math.log(Math.sqrt(b1*b1+1)-b1);S=(r1-r0)/r;const s=t*S,c=Math.cosh(r0);
    u=w0/(r2*d1)*(c*Math.tanh(r*s+r0)-Math.sinh(r0));w=w0*c/Math.cosh(r*s+r0)}
  return{x:a.x+u*dx,y:a.y+u*dy,z:Math.log2(W/w)}}
let byStage=[];
function rawAt(y){
  let i=0;while(i<keys.length-1&&y>=keys[i+1].a)i++;const k=keys[i],b=B[k.b],n=keys[i+1];
  if(y<=k.z||!n){const t=clamp((y-k.a)/((k.z-k.a)||1));return Object.assign(walk(b,t),{on:b.on,b,c:b,t:0,near:k,s:b.s,op:1})}
  const c=B[n.b],r=clamp((y-k.z)/((n.a-k.z)||1)),t=ease(r),same=b.s!=null&&b.s===c.s,near=t<.5?k:n,q=B[near.b],op=Math.abs(t*2-1);
  return{sp:q.p&&!q.legs?q.p[0]:null,sa:q.p&&!q.legs?clamp((op-.35)/.6):0,v:glide(b.v1,c.v0,t),on:b.on.map((o,j)=>mix(o,c.on[j],t)),b,c,t,near,s:q.s,op:Math.abs(t*2-1),km:same&&b.k1!=null&&c.k0!=null?mix(b.k1,c.k0,t):q.k0==null?null:t<.5?b.k1:c.k0}
}
/* how far along stage s the route has got */
function runAt(s,y){const l=byStage[s];if(!l||!l.length)return 0;let i=0;while(i<l.length-1&&y>=l[i+1].a)i++;const k=l[i],b=B[k.b],n=l[i+1];
  if(y<=k.z||!n)return walk(b,clamp((y-k.a)/((k.z-k.a)||1))).km||0;return mix(b.k1||0,B[n.b].k0||0,ease(clamp((y-k.z)/((n.a-k.z)||1))))}
/* The camera and the route are averaged over a short piece of scroll, so neither ever starts, stops or turns with a jerk (the average of a distance that only grows only grows). */
const TAPS=[-1,-.75,-.5,-.25,0,.25,.5,.75,1].map(o=>[o,(1+Math.cos(o*Math.PI*.9))/2]),TW=TAPS.reduce((a,q)=>a+q[1],0);
function stateAt(y){const S=rawAt(y),r=H*.14,v={x:0,y:0,z:0};S.run={};const who=[S.b.s,S.c.s,S.s].filter((s,i,a)=>s!=null&&a.indexOf(s)===i);who.forEach(s=>S.run[s]=0);
  TAPS.forEach(q=>{const w=q[1]/TW,at=y+q[0]*r,u=rawAt(at).v;v.x+=(u.x-OX)*w;v.y+=(u.y-OY)*w;v.z+=u.z*w;who.forEach(s=>S.run[s]+=runAt(s,at)*w)});
  S.v={x:v.x+OX,y:v.y+OY,z:v.z};S.km=S.s!=null?S.run[S.s]:null;return S}
/* ---- ground ---- */
const imgs=D.ground.map(t=>({z:t.z,x:t.x/Math.pow(2,t.z),y:t.y/Math.pow(2,t.z),w:512/Math.pow(2,t.z),u:t.u,im:null}));
const live=new Map();let liveOK=navigator.onLine!==false,fails=0,moving=0,busy=0;   // busy: tiles on their way, at most 40 so that fast scrolling does not queue up hundreds
/* the same two Esri sheets, mixed the same way, as the WRC 4 background of the Studio export; sea stays see-through */
function liveTile(z,x,y,ask){const id=z+'/'+x+'/'+y;let t=live.get(id);if(t){live.delete(id);live.set(id,t);return t}
  if(!ask||!liveOK||busy>=40)return null;busy++;t={cv:null,a:0,z,x,y};live.set(id,t);if(live.size>280)live.delete(live.keys().next().value);
  const get=p=>new Promise(ok=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src='https://server.arcgisonline.com/ArcGIS/rest/services/'+p+'/MapServer/tile/'+z+'/'+y+'/'+x});
  Promise.all([get('Canvas/World_Dark_Gray_Base'),get('World_Imagery')]).then(im=>{busy--;dirty=true;
    if(!im[0]){live.delete(id);if(++fails>3&&liveOK){liveOK=false;setTimeout(()=>{liveOK=true;fails=0;dirty=true},15000)}return}
    const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d',{willReadFrequently:true});let sat=null;
    try{if(im[1]){q.drawImage(im[1],0,0);sat=q.getImageData(0,0,256,256).data}q.clearRect(0,0,256,256);q.drawImage(im[0],0,0);const px=q.getImageData(0,0,256,256),d=px.data;
      for(let i=0;i<d.length;i+=4){const v0=d[i],land=v0<=40?0:v0>=60?1:(v0-40)/20,road=v0>74?Math.min(1,(v0-74)/46)*118:0,l=sat?Math.max(0,((sat[i]*.3+sat[i+1]*.59+sat[i+2]*.11)-55)*.36+8):8,v=Math.max(road,l);d[i]=v;d[i+1]=v;d[i+2]=v+3;d[i+3]=land*255}
      q.putImageData(px,0,0);fails=0;$('#credit span').textContent=' \u00b7 Tiles \u00a9 Esri';const set=v=>{t.cv=v;dirty=true};
      if(window.createImageBitmap)createImageBitmap(c).then(set,()=>set(c));else set(c)}catch(e){liveOK=false}});   // a bitmap stays on the graphics card; a canvas that is read from is sent there again every frame
  return t}
const level=v=>Math.max(7,Math.min(16,Math.round(v.z+(R>1?.5:0))));
function tilesOf(v,fn){const z=level(v),n=Math.pow(2,z)/256,s=Math.pow(2,v.z);
  for(let x=Math.floor((v.x-W/2/s)*n);x<=(v.x+W/2/s)*n;x++)for(let y=Math.floor((v.y-H/2/s)*n);y<=(v.y+H/2/s)*n;y++)fn(z,x,y)}
function ahead(S){                                   // fetch the next stop while the reader is still on this one
  if(!liveOK||moving>.4)return;const i=keys.indexOf(S.near),n=keys[i+1];if(n&&!n.got){let all=true;tilesOf(B[n.b].v0,(z,x,y)=>{if(!liveTile(z,x,y,true))all=false});if(all)n.got=1}}
const lc=document.createElement('canvas'),lg=lc.getContext('2d');
function ground(v){
  const s=Math.pow(2,v.z),l=v.x-W/2/s,t=v.y-H/2/s,r=v.x+W/2/s,b=v.y+H/2/s;
  const q=g.createRadialGradient(W/2,H*.46,0,W/2,H*.46,Math.hypot(W/2,H*.54));q.addColorStop(0,'#1b8197');q.addColorStop(.34,'#136a7d');q.addColorStop(.66,'#0a4552');q.addColorStop(1,'#04242c');
  g.fillStyle=q;g.fillRect(0,0,W,H);g.imageSmoothingQuality='high';
  const w=Math.round(W*R),h=Math.round(H*R);if(lc.width!==w||lc.height!==h){lc.width=w;lc.height=h}lg.clearRect(0,0,w,h);lg.imageSmoothingQuality='high';
  const lay=(im,x0,y0,x1,y1,a)=>{const X=Math.round((x0-l)*s*R),Y=Math.round((y0-t)*s*R),q=Math.round((x1-l)*s*R)-X,u=Math.round((y1-t)*s*R)-Y;if(X+q<0||Y+u<0||X>w||Y>h)return;
    if(a>=1){lg.clearRect(X,Y,q,u);lg.drawImage(im,X,Y,q,u);return}
    lg.globalAlpha=a;lg.globalCompositeOperation='destination-out';lg.fillRect(X,Y,q,u);lg.globalCompositeOperation='lighter';lg.drawImage(im,X,Y,q,u);lg.globalCompositeOperation='source-over';lg.globalAlpha=1};
  /* baked-in ground first: what shows before, or without, the map server */
  const now=[];tilesOf(v,(z,x,y)=>now.push(liveTile(z,x,y,moving<2.2)));const full=now.every(q=>q&&q.cv&&q.a>=1);   // the sharp tiles cover everything: nothing under them can be seen
  if(!full){const seen=LV.filter(z=>z<=v.z+1.6).map(z=>{let area=0;const on=imgs.filter(i=>{if(i.z!==z||i.x>r||i.y>b||i.x+i.w<l||i.y+i.w<t)return false;
      if(!i.im){i.im=new Image();i.im.onload=()=>{i.ok=1;dirty=true};i.im.src=i.u}if(!i.ok)return false;area+=(Math.min(r,i.x+i.w)-Math.max(l,i.x))*(Math.min(b,i.y+i.w)-Math.max(t,i.y));return true});return{on,all:area>=(r-l)*(b-t)*.9999}});
    let from=0;seen.forEach((q,i)=>{if(q.all)from=i});seen.slice(from).forEach(q=>q.on.forEach(i=>lay(i.im,i.x,i.y,i.x+i.w,i.y+i.w,1)))}
  const z0=level(v),put=(q,a)=>{const n=Math.pow(2,q.z)/256;lay(q.cv,q.x/n,q.y/n,(q.x+1)/n,(q.y+1)/n,a)};
  if(!full)[z0-2,z0-1].forEach(z=>live.forEach(q=>{if(q.cv&&q.z===z)put(q,1)}));
  now.forEach(q=>{if(q&&q.cv){q.a=Math.min(1,q.a+.09);if(q.a<1)dirty=true;put(q,q.a)}});
  g.drawImage(lc,0,0,W,H);
}
const LV=imgs.map(i=>i.z).filter((z,i,a)=>a.indexOf(z)===i).sort((a,b)=>a-b);
/* ---- the grid sheet of the WRC 4 map: squares the route runs through are lit, the orange one is where you are ---- */
function sheet(list,div,cut,mk){const pts=[].concat.apply([],list.map(i=>ST[i].p).concat((mk||[]).map(i=>{const p=MK[i].p,q=around(p[0],5);return p.length>1?p:[[q[0],q[1]],[q[2],q[3]]]}))),b=box(pts),s=Math.max(b[2]-b[0],b[3]-b[1])*1.12/div,nx=Math.ceil((b[2]-b[0])*1.06/s)||1,ny=Math.ceil((b[3]-b[1])*1.06/s)||1,
  o={s,nx,ny,x:(b[0]+b[2])/2-nx*s/2,y:(b[1]+b[3])/2-ny*s/2,lit:{},heat:{}};if(cut){const m=Math.pow(2,cut);o.s/=m;o.nx*=m;o.ny*=m}
  list.forEach(i=>ST[i].p.forEach((p,j,a)=>{o.lit[cell(o,p)]=1;const n=a[j+1];if(n)for(let f=.1;f<.99;f+=.1)o.lit[cell(o,[p[0]+(n[0]-p[0])*f,p[1]+(n[1]-p[1])*f])]=1}));(mk||[]).forEach(i=>MK[i].p.forEach(p=>o.lit[cell(o,p)]=1));o.home=list.length===1?cell(o,ST[list[0]].p[0]):null;return o}
const cell=(o,p)=>Math.floor((p[0]-o.x)/o.s)+','+Math.floor((p[1]-o.y)/o.s);
const SH={over:sheet(ST.map((_,i)=>i),8,0,MK.map((_,i)=>i))};const sheetOf=b=>{if(b.y==='over')return SH.over;const day=b.y==='day'||b.y==='place',list=day?b.d||[]:[b.s],k0=(day?'d':'s')+list.join()+(day?'/'+(b.m||[]):''),o=SH[k0]||(SH[k0]=sheet(list,day?7:6,0,day?b.m:null));if(day)return o;
  let u=o.s*Math.pow(2,b.v0.z),cut=0;while(u>Math.max(120,Math.min(W,H*1.7)*.15)&&cut<4){u/=2;cut++}return cut?SH[k0+'/'+cut]||(SH[k0+'/'+cut]=sheet(list,6,cut)):o};
function drawSheet(o,a,spotAt){
  if(a<.02)return;const s=Math.pow(2,view.z),u=o.s*s,X=(o.x-view.x)*s+W/2,Y=(o.y-view.y)*s+H/2,now=spotAt?cell(o,spotAt):o.home;
  if(now)o.heat[now]=o.heat[now]||0;
  g.save();
  Object.keys(o.lit).forEach(k=>{const c=k.split(','),h=o.heat[k]||0;g.globalAlpha=a*.24*(1-h);g.fillStyle='#4cc0d8';g.fillRect(X+c[0]*u,Y+c[1]*u,u,u)});
  Object.keys(o.heat).forEach(k=>{const c=k.split(','),h=o.heat[k],to=k===now?1:0,n=calm?to:h+(to-h)*.16;if(Math.abs(n-to)>.01){o.heat[k]=n;dirty=true}else if(to)o.heat[k]=1;else delete o.heat[k];g.globalAlpha=a*.5*n;g.fillStyle='#ff8a1e';g.fillRect(X+c[0]*u,Y+c[1]*u,u,u)});
  g.globalAlpha=a*.55;g.strokeStyle='#ffc48a';g.lineWidth=1;g.beginPath();
  for(let i=0;i<=o.nx;i++){const x=Math.round(X+i*u)+.5;g.moveTo(x,Y);g.lineTo(x,Y+o.ny*u)}for(let j=0;j<=o.ny;j++){const y=Math.round(Y+j*u)+.5;g.moveTo(X,y);g.lineTo(X+o.nx*u,y)}g.stroke();g.restore();
}
/* ---- roads, spots, labels ---- */
const pin={};Object.keys(D.icons).forEach(k=>{const i=D.icons[k],im=new Image();im.onload=()=>{pin[k]=im;dirty=true};
  im.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" color="'+i.color+'" stroke="'+i.color+'" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">'+i.path+'</svg>')});
let view,hot=null,hits=[];
const scr=(x,y)=>{const s=Math.pow(2,view.z);return[(x-view.x)*s+W/2,(y-view.y)*s+H/2]};
function road(p,w,c,a){const s=Math.pow(2,view.z)/K;g.save();g.globalAlpha=a;g.translate((OX-view.x)*s*K+W/2,(OY-view.y)*s*K+H/2);g.scale(s,s);g.lineWidth=w/s;g.strokeStyle=c;g.stroke(p);g.restore()}
function driven(s,km,w,c,a){const q=s.cum;let i=1,b=q.length-1;while(i<b){const m=i+b>>1;q[m]<km?i=m+1:b=m}const d=s.L[i-1]+(s.L[i]-s.L[i-1])*clamp((km-q[i-1])/((q[i]-q[i-1])||1));
  g.save();g.setLineDash([d,s.L[s.L.length-1]*3+1]);road(s.path,w,c,a);g.restore()}   // the road from the start to here
function tag(x,y,txt,a,f){g.save();g.globalAlpha=a;g.font=f+'px WB';const w=g.measureText(txt).width+17,h=f+12;
  g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=5;g.shadowOffsetY=2;g.fillStyle='rgba(10,10,10,.92)';g.fillRect(x,y-h/2,w,h);g.shadowColor='transparent';g.fillStyle='#fc4d03';g.fillRect(x,y-h/2,3,h);g.fillStyle='#fff';g.textBaseline='middle';g.fillText(txt,x+10,y+1);g.restore();return[x,y-h/2,x+w,y+h/2]}
function disc(x,y,r,f,st,a){g.globalAlpha=a;g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=f;g.fill();g.lineWidth=2;g.strokeStyle=st;g.stroke();g.globalAlpha=1}
const secAt=(s,km)=>{const l=ST[s].secs,f=l.find(i=>km<SE[i].b-1e-6);return f==null?l[l.length-1]:f};let mkA=0;const creep=(v,to,f)=>calm||Math.abs(to-v)<.01?to:(dirty=true,v+(to-v)*f);
const here0=S=>{const b=B[S.near.b];if(S.sp!=null){const p=D.pois[S.sp];return[p.x,p.y]}return b.live&&S.km!=null?at(ST[S.s],S.km):null};
function draw(S){
  view=S.v;g.setTransform(R,0,0,R,0,0);g.lineJoin=g.lineCap='round';hits=[];ground(view);
  const far=clamp((view.z-9)/2.5),w=mix(2.4,3.2,far),mk=S.s==null?null:here0(S);
  if(S.free&&me.v)freeSheet();else if(S.fly){const o=sheetOf(S.fly.b),n=sheetOf(B[S.near.b]);if(o!==n)drawSheet(o,1-S.fly.e,null);drawSheet(n,o===n?1:S.fly.e,mk)}else if(sheetOf(S.b)===sheetOf(S.c))drawSheet(sheetOf(S.b),1,mk);else{drawSheet(sheetOf(S.b),1-S.t,S.t<.5?mk:null);drawSheet(sheetOf(S.c),S.t,S.t<.5?null:mk)}ahead(S);
  ST.forEach((s,i)=>{const o=S.on[i];if(o<.7){road(s.path,3.6,'#000',o*2.2);road(s.path,1.7,'#ffa23c',o*2.6)}});
  ST.forEach((s,i)=>{const o=S.on[i];if(o<.2)return;const a=clamp((o-.16)/.84);road(s.path,w+2.6,'#000',a*.9);road(s.path,w,'#ffa23c',a)});
  /* the stretch the route is on stands out a little; what is behind you is the highlighted route */
  const now=S.s!=null&&B[S.near.b].live&&ST[S.s].secs.length>1?secAt(S.s,S.km):null;
  SE.forEach((k,i)=>{k.h=creep(k.h||0,i===now?1:0,.12);const a=k.h*clamp((S.on[k.s]-.16)/.84);if(a<.02)return;road(k.path,w+4.6,'#000',a*.8);road(k.path,w+1.6,'#ffc98c',a)});
  ST.forEach((s,i)=>{const km=S.run[i],a=clamp((S.on[i]-.16)/.84);if(!(km>.004)||a<.02)return;driven(s,km,w+5.4,'#000',a*.95);driven(s,km,w+2.4,'#ff4a00',a)});
  if(S.free&&lit!=null){road(ST[lit].path,w+5.4,'#000',.95);road(ST[lit].path,w+2.4,'#ff4a00',1)}
  const towns=[];D.places.forEach(p=>{const a=1-clamp((view.z-10.6)/1.2);if(!a)return;const q=scr(wx(p[2]),wy(p[1]));if(towns.some(t=>Math.abs(t[1]-q[1])<16&&Math.abs(t[0]-q[0])<60))return;towns.push(q);g.globalAlpha=a*.85;g.fillStyle='#fff';g.fillRect(q[0]-2.5,q[1]-2.5,5,5);g.font='13px WR';g.textBaseline='middle';g.shadowColor='#000';g.shadowBlur=6;g.fillText(p[0],q[0]+9,q[1]+1);g.shadowBlur=0;g.globalAlpha=1});
  const act=S.s;
  ST.forEach((s,i)=>{const a=clamp((S.on[i]-.3)/.7);if(!a)return;const p=scr(s.p[0][0],s.p[0][1]),q=scr(s.p[s.p.length-1][0],s.p[s.p.length-1][1]),r=mix(4,9,far);
    if((act===i||S.free)&&view.z>10.5)s.secs.slice(1).forEach(k=>{const c=SE[k],P=c.p,m=scr(P[0][0],P[0][1]),n=scr(P[Math.min(2,P.length-1)][0],P[Math.min(2,P.length-1)][1]);g.save();g.globalAlpha=a;g.translate(m[0],m[1]);g.rotate(Math.atan2(n[1]-m[1],n[0]-m[0]));g.fillStyle='#fff';g.fillRect(-2.5,-8,5,16);g.fillStyle='#111';g.fillRect(-1,-6.5,2,13);g.restore()});
    disc(q[0],q[1],r,'#f4f4f4','#111',a);if(r>7){g.save();g.globalAlpha=a;g.beginPath();g.arc(q[0],q[1],r-1.5,0,7);g.clip();g.fillStyle='#111';for(let u=-3;u<3;u++)for(let v=-3;v<3;v++)if((u+v)&1)g.fillRect(q[0]+u*3.4,q[1]+v*3.4,3.4,3.4);g.restore()}
    disc(p[0],p[1],r,'#1d9a4b','#fff',a);if(r>7){g.globalAlpha=a;g.fillStyle='#fff';g.font='11px WB';g.textAlign='center';g.textBaseline='middle';g.fillText('S',p[0],p[1]+1);g.textAlign='left';g.globalAlpha=1}});
  /* names, on the rally and day views */
  MK.forEach((m,i)=>{const a=S.on[NS+i];if(a<.05)return;const names=B[S.near.b].y==='place';if(m.p[1]){const u=scr(m.p[0][0],m.p[0][1]),v=scr(m.p[1][0],m.p[1][1]);g.save();g.globalAlpha=a*.75;g.strokeStyle='#ffa23c';g.lineWidth=mix(1.2,2,far);g.setLineDash([2,mix(5,8,far)]);g.beginPath();g.moveTo(u[0],u[1]);g.lineTo(v[0],v[1]);g.stroke();g.restore()}m.p.forEach((c,j)=>{const q=scr(c[0],c[1]),r=mix(3,8,far);disc(q[0],q[1],r,j?'#f4f4f4':'#1d9a4b',j?'#111':'#fff',a);if(!names)return;
    g.font='14px WB';const n=m.ends[j][0],wd=g.measureText(n).width+17;tag(q[0]+r+8+wd<W-10?q[0]+r+8:q[0]-r-8-wd,q[1],n,S.op*a,14)})});
  const nm=(B[S.near.b].y==='over'||B[S.near.b].y==='day')?S.op:0;
  if(nm){const put=[],near=[],every=ST.concat(MK);every.forEach((s,i)=>{if(S.on[i]>.6)s.p.forEach((c,j)=>{if(j%4===0||j===s.p.length-1)near.push(scr(c[0],c[1]))})});every.forEach((s,i)=>{if(S.on[i]<.6)return;const m=i<NS?s.p[s.p.length>>1]:[(s.box[0]+s.box[2])/2,(s.box[1]+s.box[3])/2],q=scr(m[0],m[1]),day=B[S.near.b].y==='day',b0=s.box,r=scr(b0[2],b0[1]),l=scr(b0[0],b0[3]);
      const f=day?14:phone?11:12,txt=(day||(S.free&&view.z>11))&&!phone?s.no+' \u00b7 '+s.name:phone&&s.no==='Shakedown'?'SD':s.no;g.font=f+'px WB';const wd=g.measureText(txt).width+17,h=f+12;
      const spots=[[r[0]+10,q[1]],[q[0]-wd/2,r[1]-h/2-8],[q[0]-wd/2,l[1]+h/2+8],[l[0]-wd-10,q[1]],[r[0]+10,r[1]-h],[r[0]+10,l[1]+h],[l[0]-wd-10,r[1]-h],[l[0]-wd-10,l[1]+h]];
      const free=c=>{const e=[c[0]-3,c[1]-h/2-2,c[0]+wd+3,c[1]+h/2+2];return e[0]>(S.free&&!phone?frame('day')[0]-W*.03:4)&&e[2]<W-(phone?14:PR)&&e[1]>(phone&&scrollY>H*.25?8:50)&&!(S.free&&phone&&me.v&&e[1]<60&&e[2]>W-60)&&!put.some(p=>e[0]<p[2]&&e[2]>p[0]&&e[1]<p[3]&&e[3]>p[1])};
      const c=spots.filter(free).map(c=>[c,near.filter(p=>p[0]>c[0]-6&&p[0]<c[0]+wd+6&&Math.abs(p[1]-c[1])<h/2+6).length]).sort((a,b)=>a[1]-(S.free&&me.v&&s.lab===spots.indexOf(a[0])?4:0)-b[1]+(S.free&&me.v&&s.lab===spots.indexOf(b[0])?4:0)).map(c=>c[0])[0];if(!c)return;s.lab=spots.indexOf(c);const e=tag(c[0],c[1],txt,nm,f);put.push(e);hits.push({r:e,s:i,b:i<NS?null:s.b})})}
  /* spots */
  const here=S.sp!=null?[S.sp]:[];
  if(act!=null&&view.z>10.6)D.pois.forEach((p,i)=>{if(p.s!==act)return;const a=clamp((S.on[act]-.3)/.7),q=scr(p.x,p.y),on=here.indexOf(i)>-1||hot===i,r=on?mix(11,17,hot===i?1:S.sa):11;if(on){const c=D.icons[p.i]?D.icons[p.i].color:'#fc0';disc(q[0],q[1],r+7,'rgba(0,0,0,0)',c,a*.45*(hot===i?1:S.sa))}disc(q[0],q[1],r,'#0c0c0c',D.icons[p.i]?D.icons[p.i].color:'#fc0',a);if(pin[p.i]){g.globalAlpha=a;g.drawImage(pin[p.i],q[0]-r*.68,q[1]-r*.68,r*1.36,r*1.36);g.globalAlpha=1}hits.push({c:q,r2:20,p:i})});
  if(S.free){const near=clamp((view.z-9.9)/1.7),list=phone&&view.z<10.4?[]:D.pois.map((p,i)=>i);if(hot!=null)list.push(list.splice(hot,1)[0]);const at0=spread(near);list.forEach(i=>{const p=D.pois[i],q=at0[i],o=scr(p.x,p.y);if(q[0]<-20||q[1]<-20||q[0]>W+20||q[1]>H+20)return;const on=hot===i,r=on?mix(8,16,near):mix(2.8,11,near),c=D.icons[p.i]?D.icons[p.i].color:'#fc0';
    if(Math.hypot(q[0]-o[0],q[1]-o[1])>5){g.strokeStyle='#000';g.lineWidth=4;g.beginPath();g.moveTo(o[0],o[1]);g.lineTo(q[0],q[1]);g.stroke();g.strokeStyle=c;g.lineWidth=1.6;g.stroke();disc(o[0],o[1],2.5,c,'#000',1)}
    if(on)disc(q[0],q[1],r+6,'rgba(0,0,0,0)',c,.45);if(r<7)disc(q[0],q[1],r,c,'#0c0c0c',1);else{disc(q[0],q[1],r,'#0c0c0c',c,1);if(pin[p.i])g.drawImage(pin[p.i],q[0]-r*.68,q[1]-r*.68,r*1.36,r*1.36)}hits.push({c:q,r2:Math.max(8,r+4),p:i})});
    if(look&&look.km!=null&&hot==null){const s=ST[look.s],m=at(s,look.km),q=scr(m[0],m[1]),e=9/Math.pow(2,view.z)/KM,t=look.km<e?'Start':look.km>s.km-e?'Finish':look.km.toFixed(1)+' km';bubble(q,s.no+'  '+t,1)}}
  /* where you are on the road */
  mkA=creep(mkA,act!=null&&B[S.near.b].live&&(S.sp==null||S.sa<.5)?1:0,.2);
  if(mkA>.02&&act!=null){const m=at(ST[act],S.km),q=scr(m[0],m[1]),t=(Math.round(S.km*10)/10).toFixed(1)+' km';
    bubble(q,t,mkA,'00.0 km')}
  callout(S,here);profile(S.free?free2(S):S);
}
/* the point on the road, with its distance above it */
function bubble(q,t,a,room){disc(q[0],q[1],8,'#ff4a00','#fff',a);g.save();g.globalAlpha=a;g.font='14px WB';const tw=g.measureText(room||t).width+16;g.fillStyle='rgba(12,12,14,.94)';g.fillRect(q[0]-tw/2,q[1]-43,tw,25);g.fillStyle='#ff8a1e';g.fillRect(q[0]-1,q[1]-18,2,9);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(t,q[0],q[1]-30);g.restore()}
/* spots on the same corner stand side by side, each tied to its place on the road */
let laid=[];function spread(near){const q=D.pois.map(p=>scr(p.x,p.y)),gap=25*near;if(gap>4)for(let n=0;n<24;n++){let any=false;for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++){let x=q[j][0]-q[i][0],y=q[j][1]-q[i][1],d=Math.hypot(x,y);if(d>=gap-.3)continue;any=true;if(d<.5){x=Math.cos(j);y=Math.sin(j);d=1}
  const m=(gap-Math.min(d,gap))/2/d;q[i][0]-=x*m;q[i][1]-=y*m;q[j][0]+=x*m;q[j][1]+=y*m}if(!any)break}return laid=q}
const free2=S=>{const p=hot!=null?D.pois[hot]:null,km=p?p.km:look&&look.km!=null?look.km:null;return{near:S.near,s:lit,km:km==null?0:Math.min(km,ST[lit].km),cur:km!=null,sp:hot,free:1}};
/* ---- a video plays where its picture was, on a wider card, and stops when the reader moves on ---- */
let film=null;
function stop(){if(!film)return;const f=film;film=null;$$('.yt,.shut',f.pic).forEach(e=>e.remove());if(f.own)f.pic.remove();f.card.classList.remove('film');if(f.step)f.step.style.setProperty('--top',f.top);dirty=true}
function start(t){stop();const card=t.closest('.card,.sc'),step=t.closest('.step'),look=t.dataset.g;let pic=$('.pic',card);const own=!pic;if(own){card.insertAdjacentHTML('afterbegin','<div class="pic"></div>');pic=card.firstElementChild}film={pic,card,step,own,top:step&&step.style.getPropertyValue('--top')};
  pic.insertAdjacentHTML('beforeend','<div class="yt"><iframe allow="autoplay;encrypted-media;fullscreen;picture-in-picture;gyroscope;accelerometer" allowfullscreen></iframe></div><button class="shut">Close '+(look?t.dataset.n:'video')+'</button>');const fr=$('iframe',pic);fr.title=look?t.dataset.n:'Video';fr.src=look||'https://www.youtube.com/embed/'+t.dataset.v+'?autoplay=1&rel=0&playsinline=1'+(t.dataset.t?'&start='+t.dataset.t:'');
  card.classList.add('film');if(step){const h=card.offsetHeight;step.style.setProperty('--top',(phone?H-h-72:Math.min(Math.max(64,(H-h)/2-24),H-h-104))+'px')}dirty=true}
const from0=u=>{const m=u.match(/[?&#](?:t|start)=(?:(\d+)h)?(?:(\d+)m)?(\d+)?/);return m?(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0):0};   // a link's start time, in seconds
const thumb=(v,src,t)=>'<div class="pic"><img src="'+src+'" alt="">'+(v?'<button class="play" data-v="'+v+'"'+(t?' data-t="'+t+'"':'')+' aria-label="Play the video"><i></i></button>':'')+'</div>';
/* ---- the photo card on a crash, jump or watersplash ---- */
const pinSvg=k=>{const i=D.icons[k]||D.icons.spot;return'<svg viewBox="0 0 24 24" fill="none" stroke="'+i.color+'" color="'+i.color+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+i.path+'</svg>'};
let shown=null,hid=null;
const under=(c,a)=>{if(hid&&hid!==c)hid.style.filter='';hid=c;if(c)c.style.filter=a>.01?'opacity('+(1-a).toFixed(2)+')':''};
function callout(S,here){
  const sc=S.free?stageCard():null,i=sc!=null?1000+sc:hot!=null?hot:here.length?here[0]:null,p=sc!=null?TOLD[sc]:i!=null&&D.pois[i],a=!p?0:hot!=null||sc!=null?1:S.sa,own=phone&&B[S.near.b].p&&!B[S.near.b].legs;
  if(!p||own||(phone&&hot!=null&&!S.free)){if(film&&!film.step)stop();under(null,0);spot.style.opacity=0;spot.classList.remove('live');return}
  if(shown!==i){if(film&&!film.step)stop();shown=i;const v=(p.video.match(/(?:embed\/|v=|youtu\.be\/)([\w-]{11})/)||[])[1];$('.sc',spot).innerHTML='<div class="tx"><b class="t"></b><span class="d"></span><div class="row"><span><i class="pi">'+(pinSvg(p.i))+'</i>'+((D.icons[p.i]||{}).label||'Spot')+'</span><b>'+p.km.toFixed(1)+' km</b></div></div>';$('.t',spot).textContent=p.t;$('.d',spot).textContent=p.d;if(sc!=null)$('.row',spot).innerHTML='<span>Click to zoom in</span><b>'+(ST[sc].akm||p.km.toFixed(2))+' km</b>';
    if(p.photo||v)$('.sc',spot).insertAdjacentHTML('afterbegin',thumb(v,p.photo?D.shots[p.photo]:'https://i.ytimg.com/vi/'+v+'/hqdefault.jpg',from0(p.video)));
    if(p.g){const b=document.createElement('button'),n=/svembed|!6m\d/.test(p.g)?'Street View':'Google Maps';b.className='look';b.dataset.g=p.g;b.dataset.n=n;b.innerHTML='<b>'+n+'</b>';
      if(p.gs){b.classList.add('th');b.insertAdjacentHTML('afterbegin','<img alt="" src="'+D.shots[p.gs]+'">')}
      if(p.gs&&!p.photo&&!v){$('.sc',spot).insertAdjacentHTML('afterbegin','<div class="pic"></div>');$('.pic',spot).append(b)}else $('.tx',spot).append(b)}}
  spot.classList.toggle('over',phone);
  if(phone){const c=S.near.step.firstElementChild.getBoundingClientRect(),bx=$('.sc',spot),pad=S.free?20:0;bx.style.width=c.width-pad*2+'px';const y=Math.min(c.bottom,strip.getBoundingClientRect().top-10)-bx.offsetHeight;under(S.near.step.firstElementChild,a);
    bx.style.transform='translate(0,'+((1-a)*26)+'px)';spot.style.transform='translate('+(c.left+pad)+'px,'+Math.max(56,y)+'px)';spot.style.opacity=a;spot.classList.toggle('live',a>.8);return}
  { const bx=$('.sc',spot);if(bx.style.width)bx.style.width='';under(null,0)}
  const q=sc!=null&&from||S.free&&laid[i]||scr(p.x,p.y),bx=$('.sc',spot),h=bx.offsetHeight,w=bx.offsetWidth,col=(S.free&&$('ul',END)||S.near.step.firstElementChild).getBoundingClientRect().right+14,room=W-PR-q[0]-w,right=room>24||q[0]-70-w<col,playing=film&&!film.step,dx=playing?Math.min(right?24:-24-w,W-PR-w-q[0]):right?Math.min(70,Math.max(24,room)):-70-w,dy=Math.max(66-q[1],Math.min(-h*.55,H-108-h-q[1]));
  bx.style.transform='translate('+dx+'px,'+dy+'px)';const ex=right?dx:dx+w,ey=dy+h/2,l=$('.lead',spot),n=playing?0:Math.hypot(ex,ey);l.style.width=n+'px';l.style.transform='rotate('+Math.atan2(ey,ex)+'rad)';
  spot.style.transform='translate('+q[0]+'px,'+q[1]+'px)';spot.style.opacity=a;spot.classList.toggle('live',a>.8&&sc==null);
}
/* ---- the climb and fall of the stage, along the bottom ---- */
function profile(S){
  const on=S.s!=null&&S.near.step&&true;strip.classList.toggle('on',!!on);if(!on)return;strip.style.left=S.free&&!phone?frame('stage')[0]+'px':'';const s=ST[S.s],b=B[S.near.b],w=pc.clientWidth,h=pc.clientHeight;if(pc.width!==Math.round(w*R)){pc.width=Math.round(w*R);pc.height=Math.round(h*R)}
  $('.who b').textContent=s.no;$('.who span').textContent=s.name;const km=S.km||0,cur=S.free?S.cur:!!b.live;
  $('.kms b').textContent=cur?km.toFixed(1)+' km':(s.akm||s.km.toFixed(2))+' km';$('.kms span').textContent=cur?'of '+(s.akm||s.km.toFixed(2)):'total';
  pg.setTransform(R,0,0,R,0,0);pg.clearRect(0,0,w,h);const lo=Math.min.apply(0,s.h),hi=Math.max.apply(0,s.h),rg=Math.max(120,hi-lo),X=k=>6+k/s.km*(w-12),Y=m=>h-8-(m-lo)/rg*(h-26),n=s.h.length-1;
  const shape=()=>{pg.beginPath();pg.moveTo(X(0),h);s.h.forEach((m,i)=>pg.lineTo(X(s.km*i/n),Y(m)));pg.lineTo(X(s.km),h);pg.closePath()};
  shape();pg.fillStyle='#4d4d52';pg.fill();
  if(cur){const k=SE[secAt(S.s,km)],part=(a,z,c)=>{pg.save();pg.beginPath();pg.rect(a,0,z-a,h);pg.clip();shape();pg.fillStyle=c;pg.fill();pg.restore()};if(s.secs.length>1)part(X(k.a),X(k.b),'#85858c');part(0,X(km),'#f2500b')}
  pg.fillStyle='#0c0c0e';s.secs.slice(1).forEach(k=>pg.fillRect(X(SE[k].a)-1,0,2,h));
  D.pois.forEach((p,i)=>{if(p.s!==S.s)return;pg.beginPath();pg.arc(X(Math.min(p.km,s.km)),Y(s.h[Math.round(Math.min(1,p.km/s.km)*n)])-5,i===S.sp?5.5:3.2,0,7);pg.fillStyle=(D.icons[p.i]||{color:'#fc0'}).color;pg.fill();if(i===S.sp){pg.lineWidth=2;pg.strokeStyle='#fff';pg.stroke()}});
  if(cur){pg.fillStyle='#fff';pg.fillRect(X(km)-1,4,2,h-4)}
}
/* ---- the last part, All the stages: here the map is the reader's own. Zoom, drag, and point at any stage or spot ----
   me.v: their view (null: the page's own). me.an: how it is moving: towards a zoom level around one point, or a flight. */
const FY=()=>phone?'over':'stage';const END=$('.step.end'),me={v:null,an:null};let open=false,look=null,sel=null,kept=false,mouse=null,grip=null,moved=false,quiet=0,leave=0;
const TOP=16.4,coarse=matchMedia('(pointer:coarse)').matches;
const mid=()=>{const f=frame(FY(),cardTop);return[(f[0]+f[2])/2,(f[1]+f[3])/2]},base=()=>drawn?drawn.home:view;
function bound(v){const m=mid(),s=Math.pow(2,v.z),px=(ALL[2]-ALL[0])*.2+4*KM,py=(ALL[3]-ALL[1])*.2+4*KM,x=v.x+(m[0]-W/2)/s,y=v.y+(m[1]-H/2)/s;   // the rally cannot be dragged out of sight
  return{x:v.x+Math.max(ALL[0]-px,Math.min(ALL[2]+px,x))-x,y:v.y+Math.max(ALL[1]-py,Math.min(ALL[3]+py,y))-y,z:v.z}}
function zoomBy(dz,x,y){const from=me.v||view,a=me.an&&me.an.tz!=null?me.an.tz:from.z,tz=Math.min(TOP,a+dz);if(tz<=base().z+.03){home();return}
  const s=Math.pow(2,from.z);me.v=from;me.an={tz,cx:x,cy:y,wx:from.x+(x-W/2)/s,wy:from.y+(y-H/2)/s};dirty=true}
function flyTo(v){me.v=me.v||view;me.an={a:me.v,to:v,t0:performance.now()};dirty=true}
function home(){sel=null;letGo();deal();if(me.v&&!(me.an&&me.an.home))me.an={a:me.v,home:1,t0:performance.now()};dirty=true}
function letGo(){clearTimeout(leave);leave=0;kept=false;if(hot!=null){if(film&&!film.step)stop();hot=null}dirty=true}
const showStage=i=>{sel=i;deal();flyTo(fit(ST[i].box,FY(),14.6,1.2))},showSpot=i=>{const p=D.pois[i];hot=i;kept=true;sel=p.s;deal();if(view.z<12)flyTo(fit(around([p.x,p.y],1.6),FY(),14))};
/* what is under the pointer: a spot, a name, or a place on a road */
function under2(x,y){let b=null;hits.forEach(h=>{if(h.p==null)return;const d=Math.hypot(x-h.c[0],y-h.c[1]);if(d<h.r2+(coarse?8:0)&&(!b||d<b.d))b={d,p:h.p}});if(b)return b;
  const n=hits.find(h=>h.r&&x>h.r[0]&&x<h.r[2]&&y>h.r[1]&&y<h.r[3]);if(n)return n.s<NS?{s:n.s}:{m:n.s-NS};
  const s=Math.pow(2,view.z),X=view.x+(x-W/2)/s,Y=view.y+(y-H/2)/s,r=(coarse?22:13)/s;
  ST.forEach((t,i)=>{if(X<t.box[0]-r||X>t.box[2]+r||Y<t.box[1]-r||Y>t.box[3]+r)return;for(let j=1;j<t.p.length;j++){const p=t.p[j-1],q=t.p[j],dx=q[0]-p[0],dy=q[1]-p[1],f=clamp(((X-p[0])*dx+(Y-p[1])*dy)/((dx*dx+dy*dy)||1)),d=Math.hypot(X-p[0]-dx*f,Y-p[1]-dy*f);
    if(d<r&&(!b||d<b.d))b={d,s:i,km:mix(t.cum[j-1],t.cum[j],f)}}});return b}
function point(){if(!mouse||grip)return;const h=under2(mouse[0],mouse[1]),p=h&&h.p!=null?h.p:null;cv.style.cursor=h?'pointer':'grab';
  const n=h&&h.s!=null?h:null;if((n&&n.s)!==(look&&look.s))from=n?mouse.slice():null;if((n&&n.s)!==(look&&look.s)||(n&&n.km)!==(look&&look.km)){look=n;dirty=true}
  if(kept||(film&&!film.step))return;if(p!=null){clearTimeout(leave);leave=0;if(hot!==p){hot=p;dirty=true}}else if(hot!=null&&!leave)leave=setTimeout(()=>{leave=0;if(!kept){hot=null;dirty=true}},380)}   // time enough to reach the card
const rows=END?$$('[data-go]',END):[],rowOf=b=>+b.dataset.go.slice(1);let lit=null;
/* what the article says about each stage, short: on the card when pointing at it, and on the phone's cards */
const TOLD=ST.map((s,i)=>{const own=$$('.step').filter(e=>e!==END&&beatsOf(e).some(q=>q.s===i)),im=own.map(e=>{const p=$('.s[data-pic]:not([data-pic=""])',e),h=$('.shot',e);return p?p.dataset.pic:h&&h.dataset.img}).find(n=>n&&D.shots[n]),all=own.map(e=>$$('.card p',e).map(p=>p.textContent).join(' ')).join(' ').replace(/\s+/g,' ').trim();
  let t='';for(const q of all.match(/.+?[.!?](?=\s+[A-Z]|$)|.+$/g)||[]){if(t&&(t+q).length>210)break;t+=(t?' ':'')+q.trim();if(t.length>110)break}
  if(t.length>260)t=t.slice(0,t.lastIndexOf(' ',250))+'\u2026';return{x:(s.box[0]+s.box[2])/2,y:(s.box[1]+s.box[3])/2,t:s.no+' '+s.name,d:t,photo:im||'',video:'',km:s.km,s:i}});
const stageCard=()=>open&&!phone&&hot==null&&look&&view.z<11.2&&!(me.an&&!me.an.home)?look.s:null;let from=null;   // from: where the pointer came onto the stage
/* phones: the list is a row of cards to swipe through, and the map goes along */
const deck=END&&$('ul',END),cardsOf=[];let settle=0,due=0;   // due: the page itself is sliding the cards until then
if(deck){$$('li',deck).forEach(li=>{const go=$('[data-go]',li),s=go?rowOf(go):null,h=li.firstElementChild;cardsOf.push(s);h.classList.add('hd');if(s==null)return;
    if(TOLD[s].photo)h.insertAdjacentHTML('beforebegin','<img class="ph" alt="">');h.insertAdjacentHTML('afterend','<p class="ds"></p><button class="more" data-go="s'+s+'">Read about this stage</button><i class="len">'+(ST[s].akm||ST[s].km.toFixed(2))+' km</i>');$('.ds',li).textContent=TOLD[s].d;li.classList.toggle('np',!TOLD[s].photo)});
  deck.insertAdjacentHTML('afterbegin','<li class="first"><h2>All the stages</h2><p>Swipe through them, or tap and pinch the map.</p></li>');cardsOf.unshift(null);
  deck.addEventListener('pointerdown',()=>{due=0},{passive:true});deck.addEventListener('scroll',()=>{clearTimeout(settle);settle=setTimeout(()=>{if(!phone||!open)return;const s=cardsOf[deckAt()];if(s===sel)return;if(performance.now()<due)return;if(s==null)home();else{letGo();showStage(s)}},110)},{passive:true})}
function deckAt(){const m=deck.scrollLeft+deck.clientWidth/2;let b=0,d=1e9;[].forEach.call(deck.children,(l,i)=>{const q=Math.abs(l.offsetLeft-deck.offsetLeft+l.offsetWidth/2-m);if(q<d){d=q;b=i}});return b}
function deal(){if(!deck||!phone)return;const i=sel==null?0:cardsOf.indexOf(sel);if(i<0)return;const n=Math.abs(deckAt()-i);if(!n)return;const l=deck.children[i];due=performance.now()+900;deck.scrollTo({left:l.offsetLeft-deck.offsetLeft-(deck.clientWidth-l.offsetWidth)/2,behavior:calm||n>2?'instant':'smooth'})}
/* once a frame, before drawing: puts the reader's view in place of the page's */
function roam(S,now,dt){S.home=S.v;const is=!!END&&S.near.step===END&&S.op>.5&&!fly;
  if(is!==open){open=is;box0.classList.toggle('roam',is);if(is&&phone)$$('.ph',END).forEach(m=>{if(!m.getAttribute('src'))m.src=D.shots[TOLD[rowOf($('[data-go]',m.parentNode))].photo]});cv.style.cursor='';if(!is){look=null;grip=null;letGo();home()}}
  if(fly){me.v=me.an=null}
  if(me.v&&me.an){const n=me.an;dirty=true;
    if(n.tz!=null){const d=n.tz-me.v.z,z=calm||Math.abs(d)<.004?n.tz:me.v.z+d*(1-Math.exp(-13*dt)),s=Math.pow(2,z);me.v=bound({x:n.wx-(n.cx-W/2)/s,y:n.wy-(n.cy-H/2)/s,z});if(z===n.tz)me.an=null}
    else{const t=calm?1:clamp((now-n.t0)/(n.home?650:1000));me.v=glide(n.a,n.home?S.v:n.to,ease(t));if(t<.7)moving=Math.max(moving,1);if(t>=1){me.an=null;if(n.home)me.v=null}}}
  if(me.v)S.v=me.v;S.free=open;box0.classList.toggle('mine',!!me.v&&!(me.an&&me.an.home));cv.style.touchAction=open?me.v?'none':'pan-y':'';
  if(open&&hot!=null&&view){const q=scr(D.pois[hot].x,D.pois[hot].y);if(!me.an&&(q[0]<0||q[1]<0||q[0]>W||q[1]>H))letGo()}
  const l=!open?null:hot!=null?D.pois[hot].s:look?look.s:sel;if(l!==lit){lit=l;rows.forEach(b=>b.classList.toggle('lit',rowOf(b)===l))}}
/* pointer, wheel and fingers */
const fingers=new Map(),pair=()=>{const p=Array.from(fingers.values());return{x:(p[0][0]+p[1][0])/2,y:(p[0][1]+p[1][1])/2,d:Math.max(20,Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]))}};
cv.addEventListener('mousedown',e=>{if(open)e.preventDefault()});
cv.addEventListener('pointerdown',e=>{if(!open||(e.pointerType==='mouse'&&e.button))return;if(!fingers.size)moved=false;fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(fingers.size===2){moved=true;grip=Object.assign(pair(),{v:me.v||view})}else if(fingers.size===1&&(e.pointerType==='mouse'||me.v))grip={x:e.clientX,y:e.clientY,v:null,id:e.pointerId}});
addEventListener('pointermove',e=>{if(!fingers.has(e.pointerId))return;fingers.set(e.pointerId,[e.clientX,e.clientY]);if(!open||!grip)return;
  if(fingers.size===2){const p=pair(),v=grip.v,s=Math.pow(2,v.z),z=Math.max(base().z-.3,Math.min(TOP,v.z+Math.log2(p.d/grip.d))),k=Math.pow(2,z);me.an=null;me.v=bound({x:v.x+(grip.x-W/2)/s-(p.x-W/2)/k,y:v.y+(grip.y-H/2)/s-(p.y-H/2)/k,z});dirty=true;return}
  const dx=e.clientX-grip.x,dy=e.clientY-grip.y;if(!grip.v){if(Math.hypot(dx,dy)<5)return;moved=true;grip.v=me.v||view;grip.x=e.clientX;grip.y=e.clientY;look=null;try{cv.setPointerCapture(e.pointerId)}catch(x){}cv.style.cursor='grabbing';return}
  const s=Math.pow(2,grip.v.z);me.an=null;me.v=bound({x:grip.v.x-dx/s,y:grip.v.y-dy/s,z:grip.v.z});dirty=true});
const up=e=>{if(!fingers.delete(e.pointerId))return;grip=null;if(open&&fingers.size===1&&me.v){const p=Array.from(fingers.values())[0];grip={x:p[0],y:p[1],v:me.v}}
  if(open&&!fingers.size&&me.v&&!me.an&&me.v.z<base().z)home();if(!fingers.size)cv.style.cursor=open&&e.pointerType==='mouse'?'grab':''};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
cv.addEventListener('touchmove',e=>{if(open&&e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false});
/* The wheel belongs to the page until the reader has zoomed in or holds Ctrl; zooming all the way out hands it back. */
cv.addEventListener('wheel',e=>{if(!open)return;const held=e.ctrlKey||e.metaKey,now=performance.now(),mine=me.v&&!(me.an&&me.an.home);
  if(!held&&!mine){if(now-quiet<220){quiet=now;e.preventDefault()}return}
  e.preventDefault();const d=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?H:1);if(!d)return;zoomBy(Math.max(-1,Math.min(1,-d*(e.ctrlKey&&Math.abs(d)<40?.012:.0045))),e.clientX,e.clientY);if(me.an&&me.an.home)quiet=now},{passive:false});
cv.addEventListener('dblclick',e=>{if(open&&!under2(e.clientX,e.clientY))zoomBy(1.2,e.clientX,e.clientY)});
cv.addEventListener('mousemove',e=>{if(open&&!coarse&&!phone){mouse=[e.clientX,e.clientY];point()}});
cv.addEventListener('mouseleave',()=>{mouse=null;if(look){look=null;dirty=true}if(open&&hot!=null&&!kept&&!leave)leave=setTimeout(()=>{leave=0;if(!kept){hot=null;dirty=true}},380)});
spot.addEventListener('mouseenter',()=>{clearTimeout(leave);leave=0},true);spot.addEventListener('mouseleave',()=>{if(open&&!kept&&!(film&&!film.step))letGo()});
rows.forEach(b=>{b.addEventListener('mouseenter',()=>{if(open&&!coarse&&!phone){from=null;look={s:rowOf(b)};dirty=true}});b.addEventListener('mouseleave',()=>{look=null;dirty=true})});
$('#zoom').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!open)return;const m=mid();b.dataset.z==='0'?home():zoomBy(+b.dataset.z,m[0],m[1])});
addEventListener('keydown',e=>{if(open&&!out&&e.key==='Escape'){if(hot!=null)letGo();else home()}});
function tap(e){if(moved){moved=false;return}const h=under2(e.clientX,e.clientY);if(!h){letGo();if(!phone)sel=null;look=null;return}
  if(h.p!=null){if(film&&!film.step&&hot!==h.p)stop();showSpot(h.p)}else{letGo();if(h.s!=null)showStage(h.s);else flyTo(fit(MK[h.m].box,FY(),12.6,1.5))}}
/* the grid gets finer as they zoom in */
function freeSheet(){const o=SH.over,l=Math.max(0,Math.min(4,Math.log2(o.s*Math.pow(2,view.z)/230))),c=Math.floor(l),f=clamp((l-c-.6)/.4),get=n=>n?SH['over/'+n]||(SH['over/'+n]=sheet(ST.map((_,i)=>i),8,n,MK.map((_,i)=>i))):o;drawSheet(get(c),1-f,null);if(f&&c<4)drawSheet(get(c+1),f,null)}
/* ---- scrolling ---- */
let pos=null,dirty=true,last=null;
function text(S){if(S.near===last)return;last=S.near;if(film&&film.step&&film.step!==S.near.step)stop();$$('.s.on').forEach(e=>e.classList.remove('on'));const el=S.near.el;if(el.classList.contains('s')){el.classList.add('on');$('.row b',S.near.step).textContent=el.dataset.tag;$('.row span',S.near.step).textContent=el.dataset.name;const im=$('.shot',S.near.step),u=D.shots[phone&&el.dataset.spot||el.dataset.pic];if(im&&u&&im.getAttribute('src')!==u)im.src=u}
  const y=B[S.near.b].y;veil.style.transition='opacity .5s';veil.style.opacity=S.near.step.classList.contains('hero')?.55:S.near.step.firstElementChild.classList.contains('big')?1:.25;
  const nb=B[S.near.b],s=nb.s,pm=y==='place'?''+nb.m:null;let on=null;$$('#pills button').forEach(e=>{const b=B[e.dataset.goto],is=b.y==='day'?y==='day'&&''+b.d+b.m===''+nb.d+nb.m:s!=null?b.s===s&&b.y==='stage':pm!=null&&b.y==='place'&&''+b.m===pm;e.classList.toggle('on',is);if(is){e.setAttribute('aria-current','true');on=e}else e.removeAttribute('aria-current')});
  const l=$('#pills');if(on)l.scrollTo({left:on.offsetLeft-(l.clientWidth-on.offsetWidth)/2,top:on.offsetTop-(l.clientHeight-on.offsetHeight)/2,behavior:calm?'auto':'smooth'})}
/* the map follows the scroll on a damped spring: the same on every screen, 60 Hz or 144 */
let vel=0,then=0,fly=null,drawn=null;
function tick(){const now=performance.now(),dt=Math.min(.05,(now-then)/1000);then=now;const y=scrollY;if(pos==null||calm){pos=y;vel=0}
  if(drawn&&!calm&&Math.abs(y-pos)>H*2.2){fly={v:view,on:drawn.on,run:drawn.run,b:B[drawn.near.b],t0:now};pos=y;vel=0;dirty=true}   // far away: fly straight there instead of racing through every stage between
  const d=y-pos;if(Math.abs(d)>.05||Math.abs(vel)>1){const w=15,x=pos-y,q=(vel+w*x)*dt,e=Math.exp(-w*dt);pos=y+(x+q)*e;vel=(vel-w*q)*e;dirty=true}else if(d){pos=y;vel=0;dirty=true}
  moving=Math.abs(vel)/600;
  if((dirty||fly)&&host.getBoundingClientRect().bottom>0){dirty=false;const S=stateAt(pos);
    if(fly){const t=clamp((now-fly.t0)/1200),e=ease(t);if(t>=1){fly=null;dirty=true}else{if(t<.75)moving=3;S.v=glide(fly.v,S.v,e);S.on=S.on.map((o,j)=>mix(fly.on[j],o,e));S.run=Object.assign({},fly.run,S.run);S.sa*=clamp(t*4-3);S.op*=clamp(t*4-3);S.fly={b:fly.b,e}}}
    roam(S,now,dt);drawn=S;text(S);draw(S);fade();if(open&&me.v)point()}}
/* what the stage list is for: shown once, for a few seconds or until it is used */
let told=0,tipT=0;function tip(on){told=1;clearTimeout(tipT);box0.classList.toggle('tip',!!on);if(on)tipT=setTimeout(tip,5000)}
/* text dissolves as it leaves at the top, clear of the logo and the Stages button */
const kids=$$('.step').map(s=>s.firstElementChild);
function fade(){box0.classList.toggle('in',scrollY>H*.25);if(told===0&&scrollY>H*.25)tip(1);kids.forEach(c=>{const r=c.getBoundingClientRect();if(r.bottom<-50||r.top>H+50)return;const o=r.top>(phone?40:20)?1:clamp((r.bottom-(phone?130:70))/(phone?110:150));if(c._o!==o){c._o=o;c.style.opacity=o}})}
let beatT=0;addEventListener('scroll',()=>{hot=null;kept=false;clearTimeout(beatT);beatT=setTimeout(()=>{dirty=true},60)},{passive:true});
let lw=0;addEventListener('resize',()=>{if(document.fullscreenElement)return;if(matchMedia('(pointer:coarse)').matches&&innerWidth===lw&&Math.abs(innerHeight-H)<130)return;lw=innerWidth;measure()});   // a phone's address bar sliding away is not a resize
/* ---- phones: the stages in a panel off the right edge, pulled in by its handle ---- */
const edge=$('#edge'),shade=$('#shade'),list0=$('#pills');let out=0,pull=null,pulled=0;
function slide(e){box0.style.setProperty('--e',e);box0.classList.toggle('out',e>0)}
function panel(o){if(o)tip(0);out=o?1:0;box0.classList.remove('pull');box0.style.setProperty('--e',out);box0.classList.toggle('out',!!out);edge.setAttribute('aria-expanded',!!out);edge.setAttribute('aria-label',out?'Close the stages':'Stages')}
const hold=(el,e)=>{try{el.setPointerCapture(e.pointerId)}catch(x){}};
[edge,shade,list0].forEach(el=>{el.addEventListener('dragstart',e=>e.preventDefault());
  el.addEventListener('pointerdown',e=>{if(!phone||pull||(e.pointerType==='mouse'&&e.button))return;pull={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,lx:e.clientX,v:0,on:false};if(el!==list0)hold(el,e)});   // the list only later: held from the start, its buttons would get no click
  el.addEventListener('pointermove',e=>{if(!pull||e.pointerId!==pull.id)return;const dx=e.clientX-pull.x;
    if(!pull.on){if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(e.clientY-pull.y))return;pull.on=true;pull.x+=Math.sign(dx)*7;hold(el,e);box0.classList.add('pull')}
    const dt=Math.max(1,e.timeStamp-pull.t);pull.v=pull.v*.6+(e.clientX-pull.lx)/dt*.4;pull.t=e.timeStamp;pull.lx=e.clientX;slide(clamp(out-(e.clientX-pull.x)/list0.offsetWidth))});
  const end=e=>{if(!pull||e.pointerId!==pull.id)return;const p=pull;pull=null;if(!p.on)return;pulled=performance.now();const at=clamp(out-(p.lx-p.x)/list0.offsetWidth);panel(e.type==='pointercancel'?out:Math.abs(p.v)>.35?p.v<0:at>.4)};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end)});
list0.addEventListener('click',e=>{if(!phone)return;if(performance.now()-pulled<350){e.stopPropagation();return}if(e.target.closest('button'))panel(false)},true);
edge.addEventListener('click',()=>{if(performance.now()-pulled>350)panel(!out)});shade.addEventListener('click',()=>{if(performance.now()-pulled>350)panel(false)});
addEventListener('keydown',e=>{if(out&&e.key==='Escape')panel(false)});addEventListener('resize',()=>{if(out&&innerWidth>820)panel(false)});
/* ---- clicks ---- */
function goto(b){const k=keys.find(k=>k.b===b);if(k)scrollTo({top:k.a+(k.z-k.a)*.2,behavior:calm||Math.abs(k.a-scrollY)>H*2.2?'instant':'smooth'})}
RT.addEventListener('click',e=>{const t=e.target.closest('[data-goto],[data-go],.play,.shut,.look,.cue,#tip');if(!t)return;
  if(t.classList.contains('cue')){const k=keys[1];if(k)scrollTo({top:k.a+(k.z-k.a)*.2,behavior:calm?'instant':'smooth'});return}
  if(t.id==='tip'){tip(0);if(phone)panel(true);return}if(t.closest('#pills'))tip(0);
  if(t.dataset.goto)goto(+t.dataset.goto);else if(t.dataset.go){const i=+t.dataset.go.slice(1);goto(B.findIndex(b=>b.s===i&&b.y==='stage'))}
  else if(t.classList.contains('shut'))stop();else if(t.classList.contains('look'))start(t);else if(!/^https?:$/.test(location.protocol))open('https://www.youtube.com/watch?v='+t.dataset.v+(t.dataset.t?'&t='+t.dataset.t:''),'_blank','noopener');   // YouTube refuses to play inside a page opened from disk
  else start(t)});
const hit=e=>hits.slice().reverse().find(h=>h.c?Math.hypot(e.clientX-h.c[0],e.clientY-h.c[1])<h.r2:e.clientX>h.r[0]&&e.clientX<h.r[2]&&e.clientY>h.r[1]&&e.clientY<h.r[3]);
RT.addEventListener('mousemove',e=>{if(open)return;const over=e.target===cv||e.target===box0||e.target.classList.contains('pin')||e.target.classList.contains('step'),h=over?hit(e):null;cv.style.cursor=h?'pointer':'';const n=h&&h.p!=null?h.p:null;if(n!==hot&&!(film&&!film.step)&&!(n==null&&e.target.closest&&e.target.closest('#spot'))){hot=n;dirty=true}});
RT.addEventListener('click',e=>{if(e.target.closest('button,a,.card,#strip,#pills,#shade,header,#spot,#zoom'))return;if(open){tap(e);return}const h=hit(e);if(!h)return;if(h.p!=null){const y=spotY(h.p);if(y!=null)scrollTo({top:y,behavior:calm?'instant':'smooth'});else if(!phone){hot=h.p;dirty=true}}else if(h.b!=null)goto(h.b);else if(h.s<NS)goto(B.findIndex(b=>b.s===h.s&&b.y==='stage'))});
pc.addEventListener('click',e=>{const s=last&&B[last.b].s;if(s==null)return;const r=pc.getBoundingClientRect(),km=(e.clientX-r.left-6)/(r.width-12)*ST[s].km;
  let best=null;keys.forEach(k=>{const b=B[k.b];if(b.s!==s||b.y!=='sec')return;const a=b.k0,z=b.k1,d=km<a?a-km:km>z?km-z:0,c=d-(z-a>0?.01:0);if(!best||c<best.c)best={c,k,t:kmT(b,km)}});if(best)scrollTo({top:best.k.a+(best.k.z-best.k.a)*best.t,behavior:calm?'instant':'smooth'})});
$$('.step[data-n]').forEach(s=>{$('.row b',s).textContent=$('.s',s).dataset.tag;$('.row span',s).textContent=$('.s',s).dataset.name});measure();lw=innerWidth;(function loop(){tick();requestAnimationFrame(loop)})();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(measure);addEventListener('load',measure);
window.__rmroot=RT;window.__story={D,spotY,W:()=>[W,H],keys:()=>keys,state:()=>stateAt(scrollY),jump:y=>{scrollTo({top:y,behavior:'instant'});pos=scrollY;vel=0;fly=null;dirty=true;tick()},frame:tick,B,view:()=>view,free:()=>({open,v:me.v,an:me.an,look,sel,hot,kept,hits})};
})();
