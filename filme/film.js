import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import FALAS from './falas.json';
const W=720,H=1280,PI=Math.PI,{sin,cos,abs,min,max}=Math;
const cl=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const kf=(t,...k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lerp(k[i-1][1],k[i][1],ss(k[i-1][0],k[i][0],t));return k.at(-1)[1]};
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.75,...o});
const E=(c)=>new T.MeshBasicMaterial({color:c});
const mesh=(g,m,p=[0,0,0],s=[1,1,1],r=[0,0,0],par)=>{const x=new T.Mesh(g,m);x.position.set(...p);x.scale.set(...(Array.isArray(s)?s:[s,s,s]));x.rotation.set(...r);x.castShadow=x.receiveShadow=true;par&&par.add(x);return x};
const SP=new T.SphereGeometry(1,28,20),SPl=new T.SphereGeometry(1,12,9),CY=new T.CylinderGeometry(1,1,1,16),BX=new T.BoxGeometry(1,1,1),CO=new T.ConeGeometry(1,1,14);
const RB=(w,h,d,r=.06)=>new RoundedBoxGeometry(w,h,d,3,r);
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f&&f(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.x=x;return t};
const grad=(...s)=>cv(8,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);s.forEach((c,i)=>g.addColorStop(i/(s.length-1),c));x.fillStyle=g;x.fillRect(0,0,w,h)});

class Limb{constructor(par,r,L,m1,m2){this.L=L;this.a=mesh(CY,m1,[0,0,0],1,[0,0,0],par);this.b=mesh(CY,m2,[0,0,0],1,[0,0,0],par);this.j=mesh(SPl,m1,[0,0,0],r*1.0,[0,0,0],par);this.s=mesh(SPl,m1,[0,0,0],r*1.12,[0,0,0],par);this.r=r}
 seg(m,p,q,r){const d=q.clone().sub(p),l=d.length()||.001;m.position.copy(p).addScaledVector(d,.5);m.scale.set(r,l,r);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.divideScalar(l))}
 set(a,b,hint){const d=b.clone().sub(a),l=d.length(),h=this.L/2;const off=l<this.L?Math.sqrt(h*h-l*l/4):0;const n=d.clone().normalize(),p=hint.clone().addScaledVector(n,-hint.dot(n)).normalize();
  const e=a.clone().add(b).multiplyScalar(.5).addScaledVector(p,off);this.seg(this.a,a,e,this.r);this.seg(this.b,e,b,this.r*.92);this.j.position.copy(e);this.s.position.copy(a)}}
const V=a=>new T.Vector3(...a);
const DEF={pos:[0,0,0],ry:0,hip:.66,lean:0,tilt:0,yaw:0,pitch:0,roll:0,hL:[-.4,.05,.1],hR:[.4,.05,.1],fL:[-.14,0,.02],fR:[.14,0,.02],lid:.12,low:0,brow:0,browY:0,smile:.5,open:0,w:.5,look:[0,0],blush:.35,spark:0,suor:0,sq:1};
class Boneco{
 constructor(k){this.k=k;const g=this.g=new T.Group(),pele=M(k.pele,{roughness:.6}),cam=M(k.cam),cal=M(k.cal),cab=M(k.cab,{roughness:.55}),sap=M(k.sap||'#f4f4f4');
  const t=this.t=new T.Group();g.add(t);
  mesh(new T.LatheGeometry([[0,-.04],[.2,-.03],[.265,.05],[.285,.2],[.275,.42],[.23,.58],[.12,.68],[0,.7]].map(p=>new T.Vector2(...p)),28),cam,[0,0,0],[1,1,.82],[0,0,0],t);
  mesh(SP,cal,[0,0,0],[.255,.14,.21],[0,0,0],t);mesh(CY,pele,[0,.68,0],[.1,.16,.1],[0,0,0],t);
  if(k.capuz){mesh(new T.TorusGeometry(.17,.07,10,24),cam,[0,.64,-.02],[1,1,1],[PI/2+.15,0,0],t);for(const s of[-1,1])mesh(CY,M('#fff'),[s*.05,.47,.225],[.009,.2,.009],[.12,0,0],t)}
  if(k.num){for(const b of[0,PI]){const tx=cv(256,256,x=>{x.fillStyle=k.numc||'#0b6b3a';x.textAlign='center';x.font='bold 50px Arial';if(b)x.fillText(k.nome,128,60);x.font='bold 150px Arial';x.fillText(k.num,128,205)});
   mesh(new T.CylinderGeometry(.286,.292,.42,20,1,true,-.62,1.24),new T.MeshStandardMaterial({map:tx,transparent:true,roughness:.8}),[0,.28,0],[1.01,1,.84],[0,b,0],t).castShadow=false}}
  const sl=k.manga?cam:pele;this.aL=new Limb(t,.075,.62,cam,sl);this.aR=new Limb(t,.075,.62,cam,sl);
  this.mL=mesh(SP,pele,[0,0,0],[.095,.1,.09],[0,0,0],t);this.mR=mesh(SP,pele,[0,0,0],[.095,.1,.09],[0,0,0],t);
  const pc=k.calcoes?pele:cal;this.lL=new Limb(g,.105,.66,cal,pc);this.lR=new Limb(g,.105,.66,cal,pc);
  this.sL=mesh(SP,sap,[0,0,0],[.11,.085,.18],[0,0,0],g);this.sR=mesh(SP,sap,[0,0,0],[.11,.085,.18],[0,0,0],g);
  const h=this.h=new T.Group();h.position.y=1.17;t.add(h);
  mesh(SP,pele,[0,0,0],[.5,.53,.48],[0,0,0],h);
  for(const s of[-1,1])mesh(SP,pele,[s*.49,-.05,0],[.07,.12,.09],[0,0,0],h);
  mesh(SP,M(k.nariz||k.pele,{roughness:.5}),[0,-.1,.5],[.065,.055,.06],[0,0,0],h);
  this.ol=[-1,1].map(s=>{const o=new T.Group();o.position.set(s*.185,.03,.405);o.rotation.y=s*.28;o.scale.set(.98,1.16,.44);h.add(o);
   mesh(SP,M('#ffffff',{roughness:.25}),[0,0,0],.145,[0,0,0],o).castShadow=false;
   const i=new T.Group();o.add(i);mesh(SP,M(k.iris||'#5a3420',{roughness:.2}),[0,0,.075],[.092,.092,.078],[0,0,0],i).castShadow=false;mesh(SP,E('#140a08'),[0,0,.09],[.055,.055,.072],[0,0,0],i);
   const b=mesh(SPl,E('#ffffff'),[.03,.04,.158],.021,[0,0,0],i),b2=mesh(SPl,E('#ffffff'),[-.028,-.03,.156],.012,[0,0,0],i);
   const hm=new T.SphereGeometry(.163,24,10,0,2*PI,0,PI/2),up=new T.Group(),lo=new T.Group();o.add(up,lo);
   const pl=new T.MeshStandardMaterial({color:k.palp||k.pele,roughness:.6,side:2});mesh(hm,pl,[0,0,0],1,[0,0,0],up).castShadow=false;const l2=mesh(hm,pl,[0,0,0],1,[PI,0,0],lo);l2.castShadow=false;
   mesh(new T.TorusGeometry(.164,k.ela?.017:.009,6,24,PI),E('#1c0f12'),[0,0,0],1,[PI/2,0,0],up);
   if(k.ela)mesh(CO,E('#1c0f12'),[s*.16,.01,.04],[.016,.09,.016],[.3,0,-s*1.1],up);
   return{i,up,lo,b,b2}});
  this.br=[-1,1].map(s=>mesh(new T.CapsuleGeometry(k.ela?.021:.03,.17,4,10),cab,[s*.19,.26,.45],1,[0,0,PI/2],h));
  const tx=this.tx=cv(512,320);const fp=mesh(new T.SphereGeometry(1,32,20,PI/2-1,2,1.35,1.05),new T.MeshStandardMaterial({map:tx,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}),[0,0,0],[.506,.536,.487],[0,0,0],h);fp.castShadow=false;
  // a face desenhada segue também o queixo
  this.cabelo(k,h,cab);
  this.su=mesh(SP,M('#8fd6ff',{roughness:.1,transparent:true,opacity:.85}),[.36,.25,.42],[.035,.055,.035],[0,0,0],h);
  this.set({})}
 cabelo(k,h,c){
  if(k.ela){mesh(SP,c,[0,.075,-.085],[.555,.545,.52],[0,0,0],h);
   mesh(SP,c,[0,-.42,-.27],[.5,.78,.24],[0,0,0],h);
   for(const s of[-1,1]){mesh(SP,c,[s*.27,.33,.2],[.33,.17,.28],[.35,s*.35,-s*.55],h);mesh(SP,c,[s*.47,-.3,-.02],[.125,.68,.2],[0,0,s*.05],h);mesh(SP,c,[s*.44,-.62,.07],[.12,.4,.14],[0,0,-s*.1],h)}
   mesh(SPl,M('#f2f2f2',{metalness:.8,roughness:.2}),[-.062,-.105,.522],.012,[0,0,0],h)}
  else if(k.ney){mesh(SP,c,[0,.09,-.075],[.527,.5,.485],[0,0,0],h);const l=M('#e8c46a');for(let i=0;i<26;i++){const a=i/25,z=.34-a*.75;for(const q of[-.1,0,.1])mesh(CO,l,[q+rnd()*.03,.53+.1*sin(a*PI)-abs(q)*.4,z],[.075,.24,.075],[-.5,0,-q*2.5],h)}}
  else{mesh(SP,c,[0,.07,-.085],[.53,.51,.485],[0,0,0],h);const c2=M('#4a2e20',{roughness:.6});
   for(let i=0;i<150;i++){const a=rnd()*2*PI,u=rnd(),y=.24+.33*(1-u*u),r=Math.sqrt(max(0,1-(y/.6)**2));const z=sin(a)*r*.53-.01;if(z<-.2&&y<.3)continue;mesh(SPl,i%4?c:c2,[cos(a)*r*.53,y+(z>.25?.07:.03),z],.075+rnd()*.035,[0,0,0],h)}
   mesh(SPl,M('#fff',{metalness:.7,roughness:.1}),[.545,-.13,.03],.018,[0,0,0],h)}}
 set(p){p={...DEF,...p};const{g,t,h}=this;g.position.set(...p.pos);g.rotation.y=p.ry;g.scale.set(1/Math.sqrt(p.sq),p.sq,1/Math.sqrt(p.sq));
  t.position.y=p.hip;t.rotation.set(p.lean,0,p.tilt);h.rotation.set(p.pitch,p.yaw,p.roll,'YXZ');
  const hl=V(p.hL),hr=V(p.hR);this.aL.set(V([-.24,.52,0]),hl,V([-1,-.6,-.5]));this.aR.set(V([.24,.52,0]),hr,V([1,-.6,-.5]));this.mL.position.copy(hl);this.mR.position.copy(hr);
  const fl=V(p.fL),fr=V(p.fR),q=a=>V([a[0],a[1]+.12,a[2]]);this.lL.set(V([-.13,p.hip,0]),q(p.fL),V([0,0,1]));this.lR.set(V([.13,p.hip,0]),q(p.fR),V([0,0,1]));
  this.sL.position.set(fl.x,fl.y+.075,fl.z+.06);this.sR.position.set(fr.x,fr.y+.075,fr.z+.06);
  this.ol.forEach((o,i)=>{o.up.rotation.x=lerp(-.95,1.45,p.lid);o.lo.rotation.x=lerp(1.1,-.3,p.low);o.lo.visible=p.low>.3;o.i.visible=p.lid<.6;o.i.rotation.set(-p.look[1]*.5,p.look[0]*.5,0);const s=1+p.spark*1.3;o.b.scale.setScalar(.021*s);o.b2.scale.setScalar(.012*s)});
  this.br.forEach((b,i)=>{const s=i?1:-1;b.position.y=.265+p.browY*.09;b.rotation.set(0,0,PI/2+s*p.brow*.45);b.position.z=.445-max(0,p.browY)*.03});
  this.su.visible=p.suor>0;this.su.position.y=.3-p.suor*.25;
  const x=this.tx.x;x.clearRect(0,0,512,320);
  if(this.k.ney){x.strokeStyle='#2a1a1499';x.lineWidth=9;x.beginPath();x.arc(256,175,62,.35,PI-.35);x.stroke()}
  if(p.blush){for(const s of[-1,1]){const r=x.createRadialGradient(256+s*150,110,4,256+s*150,110,52);r.addColorStop(0,`rgba(240,80,90,${p.blush})`);r.addColorStop(1,'rgba(240,80,90,0)');x.fillStyle=r;x.fillRect(0,0,512,320)}}
  const w=p.w*95,cy=178,s=p.smile*24;x.lineCap='round';x.lineWidth=7;x.strokeStyle='#7a2430';
  if(p.open>.04){const o=p.open*62;x.beginPath();x.moveTo(256-w,cy-s*.6);x.quadraticCurveTo(256,cy+s*.3-o*.25,256+w,cy-s*.6);x.quadraticCurveTo(256+w*.7,cy+s+o,256,cy+s+o);x.quadraticCurveTo(256-w*.7,cy+s+o,256-w,cy-s*.6);x.closePath();x.fillStyle='#5d1220';x.fill();x.save();x.clip();x.fillStyle='#fff';x.fillRect(256-w,cy-40,2*w,40+s*.15+o*.12);x.fillStyle='#e8606c';x.beginPath();x.ellipse(256,cy+s+o,w*.6,o*.45,0,0,7);x.fill();x.restore();x.lineWidth=5;x.stroke()}
  else{x.beginPath();x.moveTo(256-w,cy-s*.6);x.quadraticCurveTo(256,cy+s*1.5,256+w,cy-s*.6);x.stroke()}
  this.tx.needsUpdate=true;return this}}

const TOM={nome:'TOMÁS',pele:'#eab491',palp:'#dfa27f',nariz:'#e6a583',cab:'#2e1c15',cam:'#2f4f8f',cal:'#39404f',manga:1,capuz:1};
const MAR={nome:'MARIA',ela:1,pele:'#f3c3a3',palp:'#dd9d86',nariz:'#f0b294',cab:'#3a2018',cam:'#c93550',cal:'#4a6a9c',manga:1,iris:'#4a2a1a'};
const TBOLA={...TOM,cam:'#ffd829',cal:'#1f4fb8',manga:0,capuz:0,calcoes:1,num:'67',sap:'#ff5a36'};
const NEY={nome:'NEYMAR',ney:1,pele:'#c98e66',palp:'#b87d58',nariz:'#c08259',cab:'#231712',cam:'#ffd829',cal:'#1f4fb8',calcoes:1,num:'10',sap:'#3ad0c0'};

const ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setSize(W,H,false);ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.NeutralToneMapping;ren.toneMappingExposure=1.12;
const out=document.getElementById('o'),X=out.getContext('2d');out.width=W;out.height=H;
const cam=new T.PerspectiveCamera(36,W/H,.1,200);
const olhar=(p,a,f=36)=>{cam.fov=f;cam.position.set(...p);cam.lookAt(...a);cam.updateProjectionMatrix()};
function palco(bg,{sol='#fff',si=3,sp=[4,8,6],ceu='#bcd8ff',chao='#7a8a5a',hi=1.6,rim='#fff',ri=1.2,sh=7}){const s=new T.Scene();s.background=bg;s.add(s.hemi=new T.HemisphereLight(ceu,chao,hi));const d=s.sol=new T.DirectionalLight(sol,si);d.position.set(...sp);d.castShadow=true;d.shadow.mapSize.set(1024,1024);Object.assign(d.shadow.camera,{left:-sh,right:sh,top:sh,bottom:-sh,near:.5,far:40});d.shadow.bias=-.0006;d.shadow.normalBias=.03;d.shadow.radius=5;s.add(d,d.target);const r=s.rim=new T.DirectionalLight(rim,ri);r.position.set(-5,5,-6);s.add(r);return s}

// ── Tibães
const S1=palco(grad('#4f9fe0','#a9d8f5','#fdeccb'),{sol:'#ffe6bd',sp:[6,9,8],sh:9});
const T1=new Boneco(TOM),M1=new Boneco(MAR);{
 const s=S1,g=M('#86b04e'),br=M('#fbf4e6'),gr=M('#a89c8a'),te=M('#c9643c'),vi=M('#3c5872',{roughness:.2}),po=M('#5b3324'),ver=M('#4b8a3f'),ve2=M('#2f6a3c');
 mesh(new T.PlaneGeometry(90,90),g,[0,0,0],1,[-PI/2,0,0],s);mesh(new T.PlaneGeometry(3.6,40),M('#e6cfa3'),[0,.01,-4],1,[-PI/2,0,0],s);
 const f=new T.Group();f.position.set(0,0,-15);s.add(f);const b=(p,z,m)=>mesh(BX,m,p,z,[0,0,0],f);
 b([0,3.2,0],[7,6.4,2],br);for(const x of[-3.4,-1.35,1.35,3.4])b([x,3.2,.95],[.42,6.4,.4],gr);b([0,6.45,.2],[7.5,.35,2.3],gr);b([0,3.6,.98],[7,.2,.3],gr);
 const sh=new T.Shape();sh.moveTo(-3.6,0);sh.quadraticCurveTo(-2.3,.1,-2,1.3);sh.quadraticCurveTo(-1,1.5,0,2.7);sh.quadraticCurveTo(1,1.5,2,1.3);sh.quadraticCurveTo(2.3,.1,3.6,0);
 mesh(new T.ExtrudeGeometry(sh,{depth:.6,bevelEnabled:false}),gr,[0,6.6,.2],1,[0,0,0],f);mesh(new T.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:false}),br,[0,6.75,.75],[.84,.8,1],[0,0,0],f);
 b([0,9.9,.5],[.12,1.1,.12],gr);b([0,10.05,.5],[.6,.12,.12],gr);for(const x of[-3.4,3.4])mesh(CO,gr,[x,7.3,.6],[.24,1.2,.24],[0,0,0],f);
 b([0,1.35,1.05],[1.7,2.7,.2],gr);b([0,1.25,1.17],[1.25,2.4,.1],po);mesh(SP,gr,[0,2.7,1.05],[.85,.6,.12],[0,0,0],f);
 for(const x of[-2.4,0,2.4]){b([x,4.95,1.02],[1,1.7,.1],gr);b([x,4.95,1.08],[.7,1.4,.06],vi);b([x,4.95,1.12],[.05,1.4,.04],br);b([x,4.95,1.12],[.7,.05,.04],br)}
 mesh(CY,gr,[0,7.7,.9],[.5,.12,.5],[PI/2,0,0],f);mesh(CY,vi,[0,7.7,.95],[.36,.12,.36],[PI/2,0,0],f);
 for(const q of[-1,1]){b([q*5,4,-.6],[2.4,8,2.2],br);for(const x of[-1.1,1.1])b([q*5+x,4,.52],[.26,8,.2],gr);b([q*5,8.1,-.6],[2.8,.3,2.6],gr);b([q*5,9,-.6],[2,1.6,1.8],br);b([q*5,9,.32],[.8,1.1,.1],vi);b([q*5,9.9,-.6],[2.4,.22,2.2],gr);mesh(SP,te,[q*5,10,-.6],[1,1,.95],[0,0,0],f);mesh(CO,gr,[q*5,11.2,-.6],[.12,.7,.12],[0,0,0],f);mesh(SPl,M('#d8a63c',{metalness:.6,roughness:.3}),[q*5,8.85,.42],[.25,.3,.2],[0,0,0],f);
  b([q*12.2,2.6,-1],[12,5.2,2.4],br);b([q*12.2,5.3,-1],[12.3,.25,2.8],gr);mesh(new T.CylinderGeometry(1.9,1.9,12.2,3),te,[q*12.2,5.75,-1],[1,1,.55],[PI/2,0,PI/2],f).rotation.set(0,0,PI/2);
  for(let i=0;i<5;i++)for(const y of[1.4,3.7]){b([q*(7.6+i*2.1),y,.22],[.95,1.4,.1],gr);b([q*(7.6+i*2.1),y,.28],[.68,1.1,.06],vi)}}
 for(const q of[-1,1])for(let i=0;i<7;i++){mesh(RB(1.1,.6,1.7,.15),ver,[q*2.6,.3,2-i*2.2],1,[0,0,0],s);if(i%2)mesh(SP,ve2,[q*4.2,1.5,1-i*2.2],[.55,1.7,.55],[0,0,0],s);else for(let j=0;j<5;j++)mesh(SPl,M(['#ff7f9c','#ffd25a','#ffffff'][j%3]),[q*(2.25+rnd()*.6),.66,2.5-i*2.2-rnd()],.09,[0,0,0],s)}
 for(const[x,z,k]of[[-7,-6,1.6],[7.5,-7,1.8],[-10,-9,2],[10.5,-10,2.1]]){mesh(CY,po,[x,1,z],[.25,2,.25],[0,0,0],s);for(let i=0;i<6;i++)mesh(SP,i%2?ver:ve2,[x+(rnd()-.5)*2,2.6+rnd()*1.6,z+(rnd()-.5)],k*(.6+rnd()*.3),[0,0,0],s)}
 S1.nuv=[];for(let i=0;i<6;i++){const n=new T.Group();for(let j=0;j<5;j++)mesh(SP,new T.MeshStandardMaterial({color:'#fff',emissive:'#8a94a8',emissiveIntensity:.5}),[j*1.1-2,rnd()*.7,rnd()],[1.3,.8+rnd()*.4,.9],[0,0,0],n).castShadow=false;n.position.set(-14+i*6,14+rnd()*6,-30);s.add(n);S1.nuv.push(n)}
 s.add(T1.g,M1.g)}
const bulbo=(s)=>{const g=new T.Group();mesh(SP,new T.MeshStandardMaterial({color:'#fff3a8',emissive:'#ffd42e',emissiveIntensity:1.3}),[0,.08,0],[.13,.14,.13],[0,0,0],g);mesh(CY,M('#999'),[0,-.09,0],[.055,.1,.055],[0,0,0],g);s.add(g);g.visible=false;return g};
const L1=bulbo(S1);

// ── Estádio
const S2=palco(grad('#070d2c','#16296a','#3c5fb0'),{sol:'#f4f8ff',si:3.2,sp:[-5,10,7],ceu:'#f0ecff',chao:'#a89a80',hi:1.7,rim:'#8fc0ff',ri:2.5,sh:8});
const T2=new Boneco(TBOLA),N2=new Boneco(NEY);let bola,rede,conf=[];{const s=S2;
 const rl=cv(64,512,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#3f9c3e':'#4db04a';x.fillRect(0,i*h/8,w,h/8)}});rl.wrapS=rl.wrapT=T.RepeatWrapping;rl.repeat.set(1,4);mesh(new T.PlaneGeometry(60,80),new T.MeshStandardMaterial({map:rl,roughness:.9}),[0,0,-10],1,[-PI/2,0,0],s);
 for(const[p,z]of[[[0,.01,-13],[40,.01,.12]],[[-4.5,.01,-10.5],[.12,.01,5]],[[4.5,.01,-10.5],[.12,.01,5]],[[0,.01,-8],[9,.01,.12]]])mesh(BX,E('#fff'),p,z,[0,0,0],s);
 const go=M('#ffffff',{roughness:.3});rede=new T.Group();rede.position.z=-13;s.add(rede);for(const x of[-2.6,2.6])mesh(CY,go,[x,1.3,0],[.08,2.6,.08],[0,0,0],rede);mesh(CY,go,[0,2.6,0],[.08,5.3,.08],[0,0,PI/2],rede);
 const lm=new T.LineBasicMaterial({color:'#dfe8ff',transparent:true,opacity:.65}),pt=[];for(let i=0;i<=26;i++){const x=-2.6+i*.2;pt.push(V([x,2.6,0]),V([x,0,-1.4]))}for(let i=0;i<=13;i++){const k=i/13;pt.push(V([-2.6,2.6*(1-k),-1.4*k]),V([2.6,2.6*(1-k),-1.4*k]))}rede.net=new T.LineSegments(new T.BufferGeometry().setFromPoints(pt),lm);rede.add(rede.net);
 const im=new T.InstancedMesh(SPl,new T.MeshStandardMaterial({roughness:.9}),1500);s.pub=im;im.dat=[];const cr=['#ffd829','#ffd829','#2fae5a','#1f4fb8','#fff','#e8475a'];for(let i=0;i<1500;i++){const r=i%12,x=-21+rnd()*42;im.dat.push([x,1.6+r*.75,-19-r*.95,rnd()*7]);im.setColorAt(i,new T.Color(cr[rnd()*6|0]))}s.add(im);const i2=s.cab=new T.InstancedMesh(SPl,new T.MeshStandardMaterial({roughness:.8}),1500),pl=['#eab491','#c98e66','#8a5a3c','#f3c3a3'];for(let i=0;i<1500;i++)i2.setColorAt(i,new T.Color(pl[rnd()*4|0]));s.add(i2);
 for(let r=0;r<12;r++)mesh(BX,M('#2a3668'),[0,.6+r*.75,-19.5-r*.95],[44,.8,1],[0,0,0],s);mesh(BX,M('#e8475a'),[0,.45,-17.6],[44,.9,.1],[0,0,0],s);
 const at=cv(1024,64,x=>{x.fillStyle='#142a78';x.fillRect(0,0,1024,64);x.fillStyle='#ffd829';x.font='bold 42px Arial';x.fillText('FINAL DOS CAMPEÕES  ★  TOMÁS + NEYMAR  ★',20,47)});mesh(new T.PlaneGeometry(16,1),new T.MeshBasicMaterial({map:at}),[0,.5,-17.5],1,[0,0,0],s);
 const gl=cv(128,128,x=>{const g=x.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'#ffffffff');g.addColorStop(.25,'#dbe8ff99');g.addColorStop(1,'#dbe8ff00');x.fillStyle=g;x.fillRect(0,0,128,128)});S2.glow=gl;
 for(const x of[-8,-3,3,8]){const q=new T.Sprite(new T.SpriteMaterial({map:gl,depthWrite:false,blending:T.AdditiveBlending}));q.position.set(x,14+(8-abs(x))*.2,-29);q.scale.setScalar(6);s.add(q)}
 const bt=cv(512,256,x=>{x.fillStyle='#fff';x.fillRect(0,0,512,256);x.fillStyle='#1d2030';for(let j=0;j<4;j++)for(let i=0;i<6;i++){x.beginPath();for(let k=0;k<5;k++)x.lineTo(45+i*85+(j%2)*42+20*cos(k*1.2566),35+j*62+20*sin(k*1.2566));x.fill()}});
 bola=mesh(SP,new T.MeshStandardMaterial({map:bt,roughness:.4}),[0,.2,0],.19,[0,0,0],s);
 for(let i=0;i<120;i++){const c=mesh(new T.PlaneGeometry(.09,.14),new T.MeshBasicMaterial({color:cr[i%6],side:2}),[0,-9,0],1,[0,0,0],s);c.castShadow=false;c.d=[-4+rnd()*8,rnd()*7,-5+rnd()*8,rnd()*6];conf.push(c)}
 s.add(T2.g,N2.g)}

// ── Balneário
const S3=palco(grad('#33566b','#4b7788'),{sol:'#fff2dd',si:2.4,sp:[3,7,7],ceu:'#d5ecf5',chao:'#8a7a66',hi:1.5,sh:5});
const T3=new Boneco(TBOLA);let tel3,telT,telM;{const s=S3;mesh(new T.PlaneGeometry(20,20),M('#b9c4c4'),[0,0,0],1,[-PI/2,0,0],s);mesh(new T.PlaneGeometry(20,9),M('#dfe9e6'),[0,4,-2.2],1,[0,0,0],s);
 for(let i=0;i<9;i++){const x=-4+i;mesh(RB(.94,3.2,.7,.05),M(i%2?'#2d6f9e':'#3585b8'),[x,1.65,-1.8],1,[0,0,0],s);for(let j=0;j<4;j++)mesh(BX,M('#1d4a6c'),[x,2.7-j*.09,-1.44],[.5,.03,.02],[0,0,0],s);mesh(SPl,M('#eee',{metalness:.7,roughness:.3}),[x+.33,1.6,-1.43],.04,[0,0,0],s)}
 mesh(RB(6,.14,.8,.05),M('#c98d52'),[0,.62,-.75],1,[0,0,0],s);for(const x of[-2.2,2.2])mesh(BX,M('#555'),[x,.3,-.75],[.12,.6,.5],[0,0,0],s);
 mesh(RB(.75,.4,.45,.12),M('#e8475a'),[-1.25,.9,-.8],1,[0,.2,0],s);mesh(new T.TorusGeometry(.16,.025,8,20,PI),M('#fff'),[-1.25,1.08,-.8],1,[0,.2,0],s);mesh(SP,M('#fff'),[1.5,.72,-.7],[.3,.05,.2],[0,.5,0],s);
 telT=cv(400,800);tel3=new T.Group();const c=mesh(RB(.44,.88,.05,.05),M('#15161c',{roughness:.3}),[0,0,0],1,[0,0,0],tel3);mesh(new T.PlaneGeometry(.4,.82),new T.MeshBasicMaterial({map:telT,toneMapped:false}),[0,0,.027],1,[0,0,0],tel3).castShadow=false;s.add(tel3,T3.g)}
function ecra(n,modo,t){const x=telT.x;x.clearRect(0,0,400,800);const g=x.createLinearGradient(0,0,0,800);g.addColorStop(0,'#7a2f63');g.addColorStop(1,'#1d1838');x.fillStyle=g;x.beginPath();x.roundRect(0,0,400,800,34);x.fill();x.textAlign='center';x.fillStyle='#fff';
 x.font='bold 88px Arial';x.fillText(modo?'23:58':'22:'+String(10+min(49,n/1.4|0)),200,150);
 if(!modo){x.beginPath();x.arc(200,350,88+6*sin(t*20),0,7);x.fillStyle='#ffffff30';x.fill();x.beginPath();x.arc(200,350,76,0,7);x.fillStyle='#c93550';x.fill();x.fillStyle='#fff';x.font='bold 84px Arial';x.fillText('M',200,380);x.font='bold 56px Arial';x.fillText('Maria',200,500);x.font='32px Arial';x.fillText('a ligar…',200,548);x.fillStyle='#ff3b4e';x.beginPath();x.arc(105,680,48,0,7);x.fill();x.fillStyle='#38c75c';x.beginPath();x.arc(295,680,48,0,7);x.fill()}
 else for(let i=0;i<5;i++){x.fillStyle='#ffffffe8';x.beginPath();x.roundRect(20,200+i*112,360,98,24);x.fill();x.textAlign='left';x.fillStyle='#c93550';x.font='bold 32px Arial';x.fillText('Maria',92,242+i*112);x.fillStyle='#333';x.font='25px Arial';x.fillText(i?'Chamada perdida':n+' chamadas perdidas',92,277+i*112);x.fillStyle='#ff3b4e';x.beginPath();x.arc(56,249+i*112,22,0,7);x.fill()}
 telT.needsUpdate=true}
const S3b=palco(grad('#8d4a68','#e39a86'),{sol:'#ffe2c4',si:2.6,sp:[-3,6,7],ceu:'#ffd9d0',chao:'#8a4a5a',hi:1.5,sh:4});const M3=new Boneco(MAR);{const s=S3b;mesh(RB(3.4,1.5,.7,.25),M('#d8b4a0'),[0,.9,-.75],1,[0,0,0],s);mesh(RB(1.2,.9,.35,.18),M('#ffd27a'),[-1,1.35,-.3],1,[0,0,.2],s);mesh(new T.PlaneGeometry(1.3,1.7),M('#f6e6d2'),[1.15,2.9,-1.4],1,[0,0,0],s);mesh(SP,M('#e8475a'),[1.15,2.9,-1.38],[.3,.3,.02],[0,0,0],s);mesh(new T.PlaneGeometry(9,9),M('#b76a78'),[0,3,-1.5],1,[0,0,0],s);
 telM=mesh(RB(.17,.34,.04,.03),M('#f5f0ea'),[0,0,0],1,[0,0,0],s);s.add(M3.g)}
const telO=mesh(RB(.17,.34,.04,.03),M('#15161c'),[0,0,0],1,[0,0,0],S3);

// ── Cinema
const S4=palco(grad('#120a1c','#2a1328'),{sol:'#a8c4ff',si:2,sp:[0,5,8],ceu:'#7d7ab8',chao:'#4a1a2a',hi:1.1,rim:'#ff9f70',ri:2.2,sh:5});
const T4=new Boneco(TOM),M4=new Boneco(MAR);let L4,balde,ec4,tela;{const s=S4,v=M('#b3203a',{roughness:.9}),v2=M('#8a1730',{roughness:.9});const cad=new T.Group();s.cad=cad;s.add(cad);
 for(let r=0;r<4;r++)for(let i=-4;i<=4;i++){const x=i*1.16+.58,z=-r*1.7,y=r*.55;mesh(RB(1.02,1.35,.28,.12),r%2?v2:v,[x,y+.95,z-.42],1,[-.1,0,0],cad);mesh(RB(1.02,.24,.8,.1),v2,[x,y+.42,z],1,[0,0,0],cad);for(const q of[-.56,.56])mesh(RB(.14,.14,.8,.05),M('#3a1420'),[x+q,y+.74,z+.02],1,[0,0,0],cad)}
 for(let r=0;r<4;r++)mesh(BX,M('#33141f'),[0,r*.55-.29,-r*1.7],[14,.56,1.72],[0,0,0],cad);
 for(let i=0;i<9;i++){const x=(i%5-2)*1.16+(rnd()-.5)*.2+.58,r=1+(i/3|0);if(abs(x)<1.2&&r==1)continue;mesh(SP,M(['#5a3a4a','#4a3a5a','#6a4a3a'][i%3]),[x,r*.55+1.75,-r*1.7+.05],.36,[0,0,0],cad)}
 ec4=cv(1024,576);tela=mesh(new T.PlaneGeometry(9.4,5.3),new T.MeshBasicMaterial({map:ec4,toneMapped:false}),[0,3.9,12],1,[0,PI,0],s);
 balde=new T.Group();const lt=cv(256,64,x=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#fff':'#e23a4e';x.fillRect(i*32,0,32,64)}});mesh(new T.CylinderGeometry(.21,.15,.36,20),new T.MeshStandardMaterial({map:lt}),[0,0,0],1,[0,0,0],balde);for(let i=0;i<24;i++)mesh(SPl,M('#fff1c2'),[(rnd()-.5)*.32,.19+rnd()*.07,(rnd()-.5)*.32],.055,[0,0,0],balde);s.add(balde,T4.g,M4.g);L4=bulbo(s)}
const quente=grad('#ff7d6e','#ffab7a','#ffe0a3');const frio=S4.background;const boke=[],cor=[];{const hs=new T.Shape();hs.moveTo(0,-1);hs.bezierCurveTo(-1.7,.1,-.9,1.1,0,.4);hs.bezierCurveTo(.9,1.1,1.7,.1,0,-1);const hg=new T.ExtrudeGeometry(hs,{depth:.35,bevelSize:.12,bevelThickness:.12,bevelSegments:3,curveSegments:14});
 for(let i=0;i<30;i++){const q=new T.Sprite(new T.SpriteMaterial({map:S2.glow,color:['#fff0b8','#ffd0c8','#ffffff'][i%3],transparent:true,opacity:.5,depthWrite:false}));q.d=[(rnd()-.5)*9,rnd()*8-1,-5-rnd()*4,rnd()*7];q.scale.setScalar(.6+rnd()*1.7);S4.add(q);boke.push(q);
  const h=mesh(hg,M(['#ff4664','#ff7d92','#e02a4c'][i%3],{roughness:.35}),[0,-9,0],.07+rnd()*.09,[0,0,0],S4);h.castShadow=false;h.d=[(rnd()-.5)*4.4,rnd()*6,-1.6+rnd()*2.4,rnd()*7];cor.push(h)}}

// ── Representação
const fala=(t,q)=>{const f=FALAS.find(f=>f[2]===q&&t>=f[0]&&t<f[1]-.15);return f?.18+.45*abs(sin(t*13.1))*(.6+.4*sin(t*7.7)):0};
const pisca=(t,o=0)=>{const x=(t+o)%3.1;return x<.16?sin(x/.16*PI):0};
const lid=(b,t,o)=>max(b,pisca(t,o));
const pop=(t,a)=>t<a?0:t<a+.35?1+sin((t-a)/.35*PI)*.35-(1-ss(a,a+.18,t)):1;
function c1(t){S1.nuv.forEach((n,i)=>n.position.x=-15+i*6+t*.12);
 const and=1-ss(8.9,9.5,t),z=kf(t,[4,-3.6],[9.3,1]),f=t*7.2,pas=(o)=>[max(0,sin(f+o))*.16*and,cos(f+o)*.3*and],a=pas(0),b=pas(PI),bo=abs(sin(f))*.05*and;
 const sur=ss(9.5,9.7,t),eu=ss(9.8,10.2,t),jo=t>13.9&&t<16?abs(sin((t-13.9)*6))*.22:0;
 T1.set({pos:[-.56,jo,z],ry:lerp(.35,.45,sur),hip:.66+bo,yaw:t<9.3?.25:kf(t,[9.5,-.3],[10,.25]),roll:.05*sin(t*2),fL:[-.14,a[0],a[1]],fR:[.14,b[0],b[1]],
  hL:eu>0?[-.68,lerp(.05,1.0+.1*sin(t*14),eu),.25]:[-.36,.04,-a[1]*.9+.05],hR:eu>0?[.62,lerp(.05,.9+.1*cos(t*14),eu),.3]:[.42,.02,.12],
  smile:1,open:max(fala(t,'Tomás'),t>9.5&&t<9.8?.7:0,jo?.5:0),lid:lid(sur?0:.12,t),browY:sur*1.2,low:.25,spark:eu*.8,look:[t>9.8?.2:.3,0]});
 const cara=t>14.6;M1.set({pos:[.56,0,z],ry:-.35,hip:.66+bo,yaw:t<9.5?-.25:-.45,roll:t>12.3&&t<13.8?.16:0,fL:[-.14,b[0],b[1]],fR:[.14,a[0],a[1]],hL:[-.42,.02,.12],hR:[.36,.04,-b[1]*.9+.05],
  smile:cara?-.25:t>9.7?.1:.8,w:cara?.3:.45,open:fala(t,'Maria'),lid:lid(cara?.42:.15,t,1.3),browY:t>12.2&&t<14.5?.8:cara?-.2:.1,brow:cara?-.25:0,low:cara?.3:.2,look:cara?[0,0]:[-.35,0]});
 L1.visible=t>9.5&&t<12.3;L1.position.set(-.56,3.2+.05*sin(t*5),z);L1.scale.setScalar(pop(t,9.5)*1.4);
 if(t<4)olhar([kf(t,[0,-1.2],[4,.3]),kf(t,[0,5.8],[4,4.6]),kf(t,[0,13],[4,10])],[0,5.4,-15],42);
 else if(t<9.3)olhar([.4,1.9,z+7.4],[0,2.1,z],38);
 else if(t<14.6)olhar([-.1,2,kf(t,[9.3,8.8],[10.2,7.9])],[0,1.95,1],36);
 else olhar([.55,2,kf(t,[14.6,5.8],[17,4.9])],[.5,1.95,1],36);return S1}
const corre=(t,v=11)=>{const s=sin(t*v),c=cos(t*v);return{hip:.68+abs(s)*.08,lean:.22,fL:[-.13,max(0,s)*.38,c*.42],fR:[.13,max(0,-s)*.38,-c*.42],hL:[-.32,.3,-c*.32+.12],hR:[.32,.3,c*.32+.12]}};
function publ(t,e){const o=new T.Object3D(),p=S2.pub;p.dat.forEach((d,i)=>{o.position.set(d[0],d[1]+abs(sin(t*5+d[3]))*.28*e,d[2]);o.scale.setScalar(.33);o.updateMatrix();p.setMatrixAt(i,o.matrix);o.position.y+=.4;o.position.z+=.05;o.scale.setScalar(.22);o.updateMatrix();S2.cab.setMatrixAt(i,o.matrix)});S2.cab.instanceMatrix.needsUpdate=true;p.instanceMatrix.needsUpdate=true}
function c2(t){publ(t,t>25.4?1.6:.6);conf.forEach(c=>{if(t<25.5){c.position.y=-9;return}const d=c.d,y=d[1]-((t-25.5)*1.6)%7;c.position.set(d[0]+sin(t*2+d[3])*.3,(y+7)%7,d[2]);c.rotation.set(t*3+d[3],t*2,d[3])});rede.net.scale.z=1+(t>25.2?sin(min(1,(t-25.2)*2)*PI)*.7:0);
 const F={smile:1,low:.25,spark:.5};
 if(t<20){const u=t-17,k=u*.9,x=sin(u*2.1)*.5;T2.set({...corre(t),...F,pos:[-.62,0,-6+u*2.6],ry:.15,yaw:.1,open:.25,browY:.4});N2.set({...corre(t+.15),...F,pos:[.68,0,-6.3+u*2.6],ry:-.15,yaw:-.2,open:.2,browY:.3});
  bola.position.set(lerp(-.5,.55,ss(.8,1.4,u)-ss(2,2.6,u)),.19+abs(sin(u*6))*.1,-5.2+u*2.6);bola.rotation.x=u*12;olhar([.5,1.1,-6+u*2.6+5.6],[0,1.6,-6+u*2.6],42);return S2}
 if(t<28&&t>=22.5){const u=t-22.5;// passe, remate e golo, vistos de trás
  if(t<24.6){const ch=ss(1.55,1.75,u)-ss(1.9,2.1,u);N2.set({...F,...(u<.7?corre(t):{hR:[.5,.9,.2],hL:[-.5,.9,.2]}),pos:[1.0,0,-4.2+min(u,.7)*1],ry:PI-.9+PI*0,yaw:-.3});
   const dx=min(u,1.6);T2.set({...F,...(u<1.5?corre(t,12):{lean:-.2,fR:[.13,.15+ch*.4,-.3+ch*.95],fL:[-.13,0,0],hL:[-.6,.6,.3],hR:[.6,.5,-.3]}),pos:[lerp(-1,-.35,dx/1.6),0,lerp(-1,-3.4,dx/1.6)],ry:PI,yaw:-.3});
   const pz=ss(.5,1.65,u);bola.position.set(lerp(.9,-.2,pz),.19+sin(pz*PI)*.5,lerp(-4,-4.4,pz));if(u>1.72){const q=(u-1.72)*3.2;bola.position.set(-.2+q*.5,.19+q*.55,-4.2-q*3)}bola.rotation.x=-u*14;
   olhar([.3,2.3,3],[0,1.6,-6],44)}
  else{const q=cl((t-24.6)/.62);bola.position.set(lerp(-.1,1.5,q),lerp(.6,1.75,q)-(q>=1?min(1.5,((t-25.22)*1.6)**2):0),lerp(-6,-14,q));bola.rotation.x=-t*20;N2.set({pos:[9,0,0]});T2.set({pos:[-9,0,0]});
   olhar([lerp(-.6,.3,q),1.2,lerp(-7.5,-9,q)],[lerp(.1,.7,q),1.5,-14],48)}return S2}
 // festejo
 const j=o=>max(0,sin((t-28)*5.2+o)),a=j(0),b=j(.3),ab=t>30?1:0;
 T2.set({...F,pos:[-.56,a*.45,0],ry:.35,hL:[-.45,1.15,.15],hR:t>29.8?[.5,.75,.25]:[.42,1.2,.15],fL:[-.15,a*.12,-a*.2],fR:[.15,0,0],open:.75,browY:1,lid:lid(.05,t),yaw:.1});
 N2.set({...F,pos:[.56,b*.45,0],ry:-.35,hR:[.45,1.15,.15],hL:t>29.8?[-.5,.75,.25]:[-.42,1.2,.15],fR:[.15,b*.12,-b*.2],open:max(.4,fala(t,'Neymar')),browY:.7,lid:lid(.1,t,1),yaw:t>29.8?-.35:0});
 bola.position.set(0,.19,.9);olhar([.3*sin(t),1.5,kf(t,[28,7.6],[33,6.2])],[0,1.75,0],38);return S2}
function telefone(t,n){T3.g.visible=false;telO.visible=false;tel3.visible=true;ecra(n,0,t);const v=sin(t*70)*.03;tel3.position.set(.1+v,1.13,-.72);tel3.rotation.set(-.12,.12,.1+v);tel3.scale.setScalar(1);olhar([.35,1.5,kf(t%5,[0,1.7],[5,1.25])],[.08,1.12,-.8],38);return S3}
function c3(t){tel3.visible=t<38;T3.g.visible=true;
 if(t<36){const u=t-33,p=ss(.0,1.2,u),k=u<1.2?corre(t,8):{},pe=ss(1.4,1.9,u);ecra(67,1,t);T3.set({...k,lean:u<1.2?.05:pe*.1,pos:[lerp(-2.6,-.1,p),0,.35],ry:u<1.2?1.3:lerp(1.3,.25,ss(1.2,1.6,u)),hR:u<1.2?(k.hR||DEF.hR):[lerp(.4,.24,pe),lerp(.05,.52,pe),lerp(.1,.52,pe)],pitch:pe*.28,look:[.2,-pe*.6],smile:u<2.1?.9:-.5,w:u<2.1?.5:.3,open:u<2.1?.15:.35,browY:u<2.1?.2:1.3,brow:u<2.1?0:-.6,lid:lid(u<2.1?.15:0,t),blush:.5});
  telO.visible=pe>.5;tel3.visible=pe<=.5;tel3.position.set(.6,.98,-.7);tel3.scale.setScalar(.45);tel3.rotation.set(-.3,0,0);telO.position.set(.23,1.28,.98);telO.rotation.set(-.5,.2,0);olhar([.2,1.9,kf(t,[33,6.6],[36,4.9])],[-.05,1.75,0],38);return S3}
 if(t<38){T3.g.visible=false;telO.visible=false;ecra(67,1,t);tel3.position.set(0,1.6,1);tel3.rotation.set(0,.06*sin(t*2),.02);tel3.scale.setScalar(1);olhar([0,1.62,kf(t,[36,2.7],[38,2.25])],[0,1.6,1],38);return S3}
 const eng=t>44.2;T3.set({pos:[0,0,0],ry:-.12,yaw:.1,hR:[.52,1.02,.12],smile:eng?-.8:t>41.2?-.3:.4,w:eng?.6:.35,open:fala(t,'Tomás'),browY:1.1,brow:-.7,lid:lid(0,t),suor:t>41.2?.2+((t-41.2)*.45)%.8:0,look:eng?[0,0]:[.3,0],blush:.5});
 telO.visible=true;telO.position.set(.63,1.72,.12);telO.rotation.set(0,.4,-.1);
 M3.set({pos:[0,0,0],ry:.1,yaw:-.05,hR:[.52,1.02,.12],hL:[-.1,.28,.32],smile:-.45,w:.3,open:fala(t,'Maria')*.6,lid:lid(.48,t,2),brow:.55,browY:-.35,low:.1,look:[-.1,0],blush:.15});telM.position.set(.63,1.72,.12);telM.rotation.set(0,.4,-.1);return null}
function tela4(t){const x=ec4.x;const g=x.createLinearGradient(0,0,1024,576);g.addColorStop(0,'#1d2b4a');g.addColorStop(1,'#7a2f4a');x.fillStyle=g;x.fillRect(0,0,1024,576);x.textAlign='center';x.fillStyle='#fff';x.font='bold 150px Georgia';x.fillText('VERITY',512,300);x.font='bold 50px Arial';x.fillStyle='#ffd36b';x.fillText('(pela 67.ª vez)',512,390);ec4.needsUpdate=true}
const sentado={hip:.62,fL:[-.16,.02,.62],fR:[.16,.02,.62]};
function c4(t){const fl=.8+.35*sin(t*9)*sin(t*3.7);S4.sol.intensity=2.4*fl+.6;S4.cad.visible=true;S4.background=frio;tela.visible=true;boke.concat(cor).forEach(b=>b.visible=false);balde.visible=true;
 S4.hemi.color.set('#d8c4e0');S4.hemi.intensity=1.5;S4.rim.intensity=2.2;S4.sol.color.set('#ffeadc');
 const id=ss(56,56.3,t),fel=t>66.2?1:0,ez=ss(66.2,66.6,t),per=t>=58.4&&t<66.2;
 T4.set({...sentado,pos:[-.58,0,.02],ry:.05,hL:[-.3,.3,.42],hR:t<51?[.12,.32,.45]:t<53.6?[.4,.62+.06*sin(t*12),.45]:t>59&&t<63?[.35,.65+.05*sin(t*8),.42]:fel?[.66,.9+.04*sin(t*20),.35]:[.2,.32,.45],...(fel?{hL:[-.66,.9+.04*cos(t*20),.35]}:{}),
  yaw:t<48.6?0:t<55.8?.5:t<58.4?.05:.55,pitch:0,roll:t>56&&t<58?-.12:0,smile:fel?1:t>56?.6:t>48.6?-.4:.5,w:fel?.65:.42,open:fel?.75*ez:fala(t,'Tomás'),browY:fel?1.3:id?.9:t>48.6?.9:.1,brow:t>48.6&&t<56?-.7:0,lid:lid(fel?0:.1,t),low:fel?.15:.1,spark:fel*1.4+id*.5,look:t>48.6&&t<55.8||per?[.4,0]:t<58?[0,.4]:[.3,0],suor:t>51.5&&t<55.5?.1+((t-51.5)*.4)%.8:0,blush:fel?.8:.35,sq:fel?1+.03*sin(t*18)*(1-ss(67,68,t)):1});
 const br=t<63.4;M4.set({...sentado,pos:[.58,0,.02],ry:-.02,hL:br?[.16,.33,.33]:[-.2,.25,.42],hR:br?[-.16,.27,.36]:[.2,.25,.42],yaw:t<48.6?.25:t<51.5?-.42:t<53.7?.45:t<55.9?-.35:t<62?.4:-.4,roll:br?.04:0,smile:br?-.75:.25,w:.32,open:fala(t,'Maria')*.8,brow:br?.7:0,browY:br?-.45:.15,lid:lid(br?.38:.2,t,1.7),low:br?.15:.1,look:t<48.6?[.3,0]:t>51.5&&t<53.7?[.4,.2]:[-.35,0],blush:br?.6:.4});
 balde.position.set(-.42,1,.55);if(t>50.9)balde.position.set(-.86,1.0,.55);
 L4.visible=t>56&&t<58.4;L4.position.set(-.58,3.1,.1);L4.scale.setScalar(pop(t,56)*1.4);
 if(t<48){tela4(t);T4.g.rotation.y=.05;olhar([0,kf(t,[45,3.3],[48,3]),kf(t,[45,-4.4],[48,-3.6])],[0,3.1,12],50);S4.cad.children.forEach(c=>c.visible=c.position.z>-1.2)}
 else{S4.cad.children.forEach(c=>c.visible=true);
 if(t<58)olhar([0,2,kf(t,[48,6.4],[58,5.5])],[0,1.72,0],38);else if(t<63.4)olhar([.25,2,6],[-.02,1.72,0],36);else if(t<66.2)olhar([.3,1.95,4.7],[.38,1.72,0],36);else olhar([-.5,1.95,kf(t,[66.2,4.6],[69,3.1])],[-.56,1.85,0],36)}return S4}
function c5(t){S4.cad.visible=false;balde.visible=false;tela.visible=false;L4.visible=false;S4.background=quente;S4.sol.intensity=3;S4.sol.color.set('#ffe2b0');S4.hemi.color.set('#ffe0d0');S4.hemi.intensity=2;S4.rim.intensity=3;
 boke.forEach(b=>{b.visible=true;b.position.set(b.d[0]+sin(t*.4+b.d[3])*.4,b.d[1]+sin(t*.5+b.d[3])*.3,b.d[2])});cor.forEach(h=>{h.visible=true;const y=(h.d[1]+(t-69)*.6)%6;h.position.set(h.d[0]*1.05+sin(t+h.d[3])*.2,y-.4,h.d[2]-1);h.rotation.set(0,sin(t*1.5+h.d[3])*.7,sin(t+h.d[3])*.25);});
 const ab=ss(69,69.7,t),bal=sin(t*2.2)*.04*ab,be=ss(72.6,73.1,t)-ss(74.6,75.2,t),d=lerp(.95,.51,ab),apert=1-.03*sin(cl((t-69.6)*1.6)*PI);
 const fz=t<70?.6:1,mf=ss(70,71,t);
 T4.set({pos:[-d-bal*.2,0,-.1*ab],ry:.95,tilt:-bal,lean:.05*ab+be*.06,hL:[lerp(-.5,-.31,ab),.46,lerp(.62,.86,ab)],hR:[lerp(.5,.3,ab),.4,.8],yaw:lerp(0,-.25,ab)+be*.5,roll:-.1*ab-be*.12,pitch:.02,smile:be>.4?.1:1,w:be>.4?.13:.5,open:be>.4?.12:t<70.4?.5:0,lid:be>.3?1:lid(lerp(.1,.72,ss(70.4,71,t)),t),low:.5,browY:.7,blush:.85,sq:apert,spark:1});
 M4.set({pos:[d-bal*.2,0,.1*ab],ry:-.95,tilt:-bal,lean:.05*ab,hL:[lerp(-.42,-.3,mf),lerp(.1,.4,mf),lerp(.12,.8,mf)],hR:[lerp(.42,.33,mf),lerp(.1,.2,mf),lerp(.12,.8,mf)],yaw:lerp(0,.4,ab),roll:.1*ab+be*.05,smile:lerp(.1,1,mf),w:.5,open:t>69.3&&t<70.2?.35:be>.5?.25:0,lid:lid(lerp(.0,.3,mf)+be*.35,t,1),low:lerp(0,.5,mf),browY:t<70.2?1.1:.5,blush:.4+.5*mf+be*.2,spark:.7,look:[-.1,0],sq:apert});
 olhar([.35*sin(t*.25),1.95,kf(t,[69,5.6],[73.5,4.5],[76.5,6.9])],[0,kf(t,[69,1.75],[75,1.8],[77,2.3]),0],36);return S4}

function legenda(t){const f=FALAS.find(f=>t>=f[0]&&t<f[1]);if(!f)return;const a=min(ss(f[0],f[0]+.12,t),1-ss(f[1]-.12,f[1],t));X.save();X.globalAlpha=a;X.font='600 39px Fig';X.textAlign='center';const L=[];let l='';for(const p of f[3].split(' ')){if(X.measureText(l+p).width>570){L.push(l.trim());l=''}l+=p+' '}L.push(l.trim());const w=max(...L.map(q=>X.measureText(q).width),190)+64,h=L.length*49+40,y=1175-h;
 X.fillStyle='#fff8efF2';X.beginPath();X.roundRect(360-w/2,y,w,h,30);X.fill();const c={Maria:'#c93550','Tomás':'#2f4f8f',Neymar:'#14803f'}[f[2]];X.font='30px Cap';const nw=X.measureText(f[2]).width+40;X.fillStyle=c;X.beginPath();X.roundRect(360-w/2+22,y-29,nw,46,23);X.fill();X.fillStyle='#fff';X.fillText(f[2],360-w/2+22+nw/2,y+4);X.font='600 39px Fig';X.fillStyle='#3b1526';L.forEach((q,i)=>X.fillText(q,360,y+59+i*49));X.restore()}
function txt(s,y,tam,f='Cap',c='#fff'){X.font=(f=='Fig'?'600 ':'')+tam+'px '+f;X.textAlign='center';X.lineJoin='round';X.strokeStyle='#5a1230';X.lineWidth=tam*.2;X.strokeText(s,360,y);X.fillStyle=c;X.fillText(s,360,y)}
function cartao(t,a,b,s){if(t<a||t>b)return;X.save();X.globalAlpha=min(ss(a,a+.25,t),1-ss(b-.25,b,t));X.font='34px Cap';X.textAlign='center';const w=X.measureText(s).width+56;X.fillStyle='#d8384f';X.beginPath();X.roundRect(360-w/2,96,w,64,32);X.fill();X.fillStyle='#fff';X.fillText(s,360,139);X.restore()}
window.DUR=86;
window.render=t=>{let s;
 if(t<17)s=c1(t);else if(t<20)s=c2(t);else if(t<22.5)s=telefone(t,cl((t-20)/2.5)*23|0);else if(t<26.2)s=c2(t);else if(t<28)s=telefone(t,23+cl((t-26.2)/1.4)*44|0);else if(t<33)s=c2(t);else if(t<45)s=c3(t);else if(t<69)s=c4(t);else s=c5(t);
 if(s){ren.setViewport(0,0,W,H);ren.setScissorTest(false);cam.aspect=W/H;cam.updateProjectionMatrix();ren.render(s,cam);X.drawImage(ren.domElement,0,0)}
 else{ren.setScissorTest(true);for(const[i,q]of[S3b,S3].entries()){const y=i*640;ren.setViewport(0,y,W,640);ren.setScissor(0,y,W,640);cam.aspect=W/640;olhar([0,2,kf(t,[38,4.6],[45,4])],[0,1.88,0],32);ren.render(q,cam)}ren.setScissorTest(false);X.drawImage(ren.domElement,0,0);X.fillStyle='#fff8ef';X.fillRect(0,635,W,10)}
 const v=X.createRadialGradient(360,600,420,360,640,860);v.addColorStop(0,'#0000');v.addColorStop(1,'#1a051860');X.fillStyle=v;X.fillRect(0,0,W,H);
 if(t>=20&&t<22.5||t>=26.2&&t<28){const n=t<23?cl((t-20)/2.5)*23|0:23+cl((t-26.2)/1.4)*44|0;txt(n+(n==1?' chamada perdida':' chamadas perdidas'),1130,46)}
 if(t>=25.2&&t<26.2){X.save();X.translate(360,430);const k=pop(t,25.2);X.scale(k,k);X.rotate(-.08);X.translate(-360,0);txt('GOLOOO!',0,108,'Cap','#ffd829');X.restore()}
 if(t>66.4&&t<69){X.save();X.globalAlpha=.32*ss(66.4,67,t);X.globalCompositeOperation='screen';X.translate(360,640);X.rotate(t*.3);X.fillStyle='#ffd98a';for(let i=0;i<14;i++){X.rotate(PI/7);X.beginPath();X.moveTo(150,-12);X.lineTo(1100,-120);X.lineTo(1100,120);X.lineTo(150,12);X.fill()}X.restore()}
 if(t<4){X.save();X.globalAlpha=min(ss(.5,1.1,t),1-ss(3.5,3.95,t));txt('A Maria,',270,96);txt('o Neymar',375,96);txt('e a trend',480,96);X.restore()}
 cartao(t,4.1,6.8,'Mosteiro de Tibães');cartao(t,17.1,19.4,'Nessa noite…');cartao(t,33.1,35.4,'Depois do jogo');cartao(t,45.1,47.8,'No dia seguinte');
 if(t>77){X.save();X.globalAlpha=ss(77,77.8,t);txt('Afinal, não há',165,62);txt('Neymar que',240,62);txt('substitua a Maria.',315,62);X.globalAlpha=ss(79.3,80.1,t);const g=X.createLinearGradient(0,1010,0,1280);g.addColorStop(0,'#5a123000');g.addColorStop(1,'#5a1230cc');X.fillStyle=g;X.fillRect(0,1000,W,280);txt('Gosto muito de ti, Maria.',1130,44,'Fig');txt('És mesmo muito querida.',1190,44,'Fig');X.restore()}
 legenda(t);
 let e=max(1-ss(0,.6,t),ss(85,86,t));for(const c of[17,33,45,58,69])e=max(e,1-abs(t-c)/.28);if(e>0){X.fillStyle=t>68&&t<70?`rgba(255,240,215,${e})`:`rgba(25,5,20,${e})`;X.fillRect(0,0,W,H)}};
