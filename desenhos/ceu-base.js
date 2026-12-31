// O céu verdadeiro de Viana do Castelo, calculado para qualquer hora.
const GRAU=Math.PI/180,LAT=41.69*GRAU,LON=-8.83;
const MARIAS=[[83.35,-.28],[84.4,-1.19],[85.54,-1.93]]; // as Três Marias: o cinturão de Oríon
const PLANETAS=[['Júpiter',148.96,13.59,-2.4,'#ffe9c4'],['Marte',162.59,10.94,-.6,'#ff9d76']]; // só valem para a passagem de ano de 2027
const CORES_ESTRELA=['#cfe0ff','#ffffff','#ffe6bd','#ffc48f'];
function altaz(ra,dec,ms){ // graus -> [altura, azimute] em radianos
  const d=(ms-Date.UTC(2000,0,1,12))/864e5,h=(280.46061837+360.98564736629*d+LON-ra)*GRAU,e=dec*GRAU;
  return [Math.asin(Math.sin(LAT)*Math.sin(e)+Math.cos(LAT)*Math.cos(e)*Math.cos(h)),
    Math.atan2(-Math.cos(e)*Math.sin(h),Math.sin(e)*Math.cos(LAT)-Math.cos(e)*Math.sin(LAT)*Math.cos(h))];
}
// Projeção estereográfica centrada em (alt0, az0): x para a direita, y para cima
function projetar(alt,az,alt0,az0){
  const c=Math.sin(alt0)*Math.sin(alt)+Math.cos(alt0)*Math.cos(alt)*Math.cos(az-az0),k=2/(1+c);
  return c<-.5?null:[k*Math.cos(alt)*Math.sin(az-az0),k*(Math.cos(alt0)*Math.sin(alt)-Math.sin(alt0)*Math.cos(alt)*Math.cos(az-az0))];
}
const galaxia=l=>{ // plano da Via Láctea -> ascensão reta e declinação
  const p=27.13*GRAU,a=(122.93-l)*GRAU,d=Math.asin(Math.cos(p)*Math.cos(a));
  return [192.86+Math.atan2(Math.sin(a),-Math.sin(p)*Math.cos(a))/GRAU,d/GRAU];
};
/* Desenha o céu em x (canvas 2D). v: {alt0, az0, s: escala, cx, cy, linhas: 0 a 1, tam, marias, chao}
   Devolve onde ficaram as estrelas mais brilhantes e as Três Marias. */
function desenharCeu(x,ms,v){
  const pos=(ra,dec)=>{const [al,az]=altaz(ra,dec,ms),p=al>-.02&&projetar(al,az,v.alt0,v.az0);return p&&[v.cx+p[0]*v.s,v.cy-p[1]*v.s,al];};
  const T=v.tam||1,brilhantes=[];
  x.save();x.globalCompositeOperation='lighter';
  for(let l=0;l<360;l+=5){
    const g=galaxia(l),p=pos(g[0]+Math.sin(l*7.3)*3,g[1]+Math.cos(l*5.1)*3);if(!p)continue;
    const r=v.s*(.15+.05*Math.sin(l*3.7)),q=x.createRadialGradient(p[0],p[1],0,p[0],p[1],r);
    q.addColorStop(0,'rgba(150,165,235,.085)');q.addColorStop(1,'rgba(150,165,235,0)');x.fillStyle=q;x.beginPath();x.arc(p[0],p[1],r,0,7);x.fill();
  }
  if(v.linhas){
    x.strokeStyle=`rgba(190,208,255,${v.linhas})`;x.lineWidth=T*1.1;x.beginPath();
    for(const l of LINHAS){let a=null;for(let i=0;i<l.length;i+=2){const p=pos(l[i]/20,l[i+1]/20);if(p&&a){x.moveTo(a[0],a[1]);x.lineTo(p[0],p[1]);}a=p;}}
    x.stroke();
  }
  const uma=(p,m,cor)=>{
    const f=Math.min(1,.25+p[2]/.25),r=T*Math.max(.55,(5-m)*.42),a=Math.min(1,(1.15-m*.13)*f);
    if(m<2.4){const q=x.createRadialGradient(p[0],p[1],0,p[0],p[1],r*5.5);q.addColorStop(0,cor+'66');q.addColorStop(1,cor+'00');x.globalAlpha=a;x.fillStyle=q;x.beginPath();x.arc(p[0],p[1],r*5.5,0,7);x.fill();}
    x.globalAlpha=a;x.fillStyle=cor;x.beginPath();x.arc(p[0],p[1],r,0,7);x.fill();
    if(m<2.2)brilhantes.push([p[0],p[1],r,cor]);
  };
  for(let i=0;i<ESTRELAS.length;i+=4){const p=pos(ESTRELAS[i]/20,ESTRELAS[i+1]/20);if(p)uma(p,ESTRELAS[i+2]/10-2,CORES_ESTRELA[ESTRELAS[i+3]]);}
  if(Math.abs(ms-Date.UTC(2027,0,1,2))<2*864e5)for(const [,ra,dec,m,cor] of PLANETAS){const p=pos(ra,dec);if(p)uma(p,m,cor);}
  x.restore();
  return {brilhantes,marias:MARIAS.map(m=>pos(...m))};
}
// Para onde olhar: segue Oríon quando está visível; senão, olha para sul
function vista(ms){const [al,az]=altaz(84.4,-1.19,ms);return {alt0:36*GRAU,az0:al>.1?az:Math.PI,alto:al/GRAU,ve:al>.1};}
const RUMOS=['norte','nordeste','leste','sudeste','sul','sudoeste','oeste','noroeste'];
const rumo=az=>RUMOS[Math.round(((az/GRAU%360+360)%360)/45)%8];
