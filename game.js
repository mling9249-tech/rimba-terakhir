import * as THREE from './three.module.min.js';

const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[(Math.random()*a.length)|0], TAU=Math.PI*2;

/* ================= SIMPAN & PENGATURAN ================= */
const S=Object.assign({music:true,sfx:true,sens:1,q:1,ch:0,mode:0,gm:0,brPts:0,csPts:0,games:0,wins:0,kills:0,best:0},(()=>{try{return JSON.parse(localStorage.getItem('rt_save')||'{}')}catch(e){return{}}})());
function save(){try{localStorage.setItem('rt_save',JSON.stringify(S))}catch(e){}}

/* ================= DATA ================= */
const W={
 pistol:{n:'Piston P9',dmg:20,rate:.28,mag:12,reload:1.3,spread:.012,pel:1,range:80,auto:false,ammo:'L',col:0x555a60,len:.3,rec:.012,snd:[.12,3500,300,.6,180]},
 smg:{n:'Rentak SM',dmg:11,rate:.075,mag:30,reload:1.7,spread:.03,pel:1,range:60,auto:true,ammo:'L',col:0x3a3f46,len:.4,rec:.008,snd:[.08,4000,400,.5,220]},
 ar:{n:'Garuda AR',dmg:18,rate:.11,mag:30,reload:2.2,spread:.02,pel:1,range:110,auto:true,ammo:'H',col:0x44503a,len:.55,rec:.011,snd:[.11,3000,250,.7,150]},
 shotgun:{n:'Badai SG',dmg:9,rate:.85,mag:6,reload:2.4,spread:.085,pel:8,range:30,auto:false,ammo:'S',col:0x6a4a2a,len:.5,rec:.04,snd:[.22,2500,150,.9,100]},
 sniper:{n:'Elang SR',dmg:85,rate:1.4,mag:5,reload:2.8,spread:.002,pel:1,range:220,auto:false,ammo:'H',col:0x2a3a4a,len:.7,rec:.05,zoom:true,snd:[.3,2000,100,1,80]}
};
Object.assign(W,{
 rev:{n:'Kilat R6',dmg:48,rate:.55,mag:6,reload:2,spread:.008,pel:1,range:90,auto:false,ammo:'L',col:0x8a8f96,len:.32,rec:.03,snd:[.16,3200,250,.8,150]},
 dmr:{n:'Rajawali DMR',dmg:42,rate:.34,mag:10,reload:2.3,spread:.006,pel:1,range:170,auto:false,ammo:'H',col:0x3a4a3a,len:.62,rec:.03,snd:[.18,2600,180,.85,110]},
 lmg:{n:'Banteng LMG',dmg:15,rate:.085,mag:60,reload:4,spread:.035,pel:1,range:100,auto:true,ammo:'H',col:0x2a2f2a,len:.6,rec:.009,snd:[.1,2800,220,.7,130]}
});
const RANK={pistol:1,rev:1.5,smg:2,shotgun:2.5,sniper:3,dmr:3.5,lmg:3.8,ar:4};
const CH=[
 {n:'Rimba',d:'Lari 10% lebih cepat',skin:0xd9a37a,shirt:0x2e8b57,pants:0x3b3b2f,hair:0x2b1b10,hat:0x1f6b40,spd:1.1},
 {n:'Baja',d:'Mulai dengan armor 40',skin:0xc68642,shirt:0x607080,pants:0x222831,hair:0x111111,hat:0x8899aa,armor:40},
 {n:'Surya',d:'Darah maksimal 120',skin:0xf1c27d,shirt:0xe67e22,pants:0x4a3728,hair:0x7a4a1a,hat:0xc0621a,hp:120},
 {n:'Nila',d:'Isi ulang 25% lebih cepat',skin:0xe0ac69,shirt:0x2c7be5,pants:0x1b2a4a,hair:0x3a1f1f,hat:0x1d5bb0,rl:.75}
];
const ITM={gloo:0x55e6ff,gren:0x7dff6a,rev:0xff8a1c,dmr:0xff8a1c,lmg:0xff8a1c,pistol:0xff8a1c,smg:0xff8a1c,ar:0xff8a1c,shotgun:0xff8a1c,sniper:0xff8a1c,ammoL:0xffe14d,ammoH:0xffe14d,ammoS:0xffe14d,med:0xff4d5e,armor:0x4db8ff};
const ZONE=[{r:200,wait:0,shrink:0,dmg:1},{r:135,wait:45,shrink:40,dmg:1},{r:85,wait:30,shrink:30,dmg:2},{r:45,wait:25,shrink:25,dmg:4},{r:20,wait:18,shrink:18,dmg:7},{r:4,wait:10,shrink:14,dmg:12}];
const NAMES=['Budi','Sari','Joko','Dewi','Rizky','Maya','Bagas','Putri','Eko','Tika','Dimas','Lina','Fajar','Rani','Galih','Wulan','Agus','Intan','Rendra','Citra'];
const MAXR=208, NBOT=19;

/* ================= AUDIO (sintesis, tanpa file) ================= */
let AC,sfxG,musG,nbuf,ms=0;
function audioInit(){
 if(AC){if(AC.state==='suspended')AC.resume();return}
 try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 const m=AC.createGain();m.gain.value=.9;m.connect(AC.destination);
 sfxG=AC.createGain();sfxG.gain.value=.8;sfxG.connect(m);
 musG=AC.createGain();musG.gain.value=.1;musG.connect(m);
 nbuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 setInterval(musicTick,230);
}
function nz(dur,f0,f1,vol,type){
 if(!AC||!S.sfx||vol<.02)return;const t=AC.currentTime;
 const s=AC.createBufferSource();s.buffer=nbuf;s.loop=true;
 const f=AC.createBiquadFilter();f.type=type||'lowpass';f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
 const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
 s.connect(f);f.connect(g);g.connect(sfxG);s.start(t);s.stop(t+dur+.02);
}
function tn(f0,f1,dur,vol,type,dest,delay){
 if(!AC)return;const t=AC.currentTime+(delay||0);
 const o=AC.createOscillator();o.type=type||'square';o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
 const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
 o.connect(g);g.connect(dest||sfxG);o.start(t);o.stop(t+dur+.02);
}
const sfx={
 shot(w,v){if(!S.sfx||v<.02)return;const p=W[w].snd;nz(p[0],p[1],p[2],v*p[3],'lowpass');tn(p[4],40,p[0]*1.2,v*.3,'sawtooth')},
 reload(){if(!S.sfx)return;tn(500,300,.05,.2,'square');tn(300,500,.06,.2,'square',null,.35);tn(700,400,.05,.25,'square',null,.9)},
 empty(){if(S.sfx)tn(200,150,.05,.2,'square')},
 hit(){if(S.sfx)tn(900,500,.06,.3,'triangle')},
 head(){if(S.sfx){tn(1400,700,.1,.35,'triangle')}},
 hurt(){nz(.15,900,200,.5,'lowpass')},
 pickup(){if(S.sfx)tn(600,1200,.1,.25,'sine')},
 heal(){if(S.sfx){tn(500,900,.15,.25,'sine');tn(700,1200,.2,.25,'sine',null,.12)}},
 zone(){if(S.sfx){tn(220,180,.5,.35,'sawtooth');tn(220,180,.5,.35,'sawtooth',null,.6)}},
 thud(){nz(.15,400,80,.5,'lowpass')},
 boom(v){nz(.7,1500,60,v*1.2,'lowpass');tn(70,25,.6,v*.7,'sawtooth')},
 step(){nz(.05,700,250,.07,'lowpass')},
 win(){if(S.sfx)[523,659,784,1047].forEach((f,i)=>tn(f,f,.3,.3,'triangle',null,i*.15))},
 lose(){if(S.sfx)[400,330,260,200].forEach((f,i)=>tn(f,f*.9,.35,.3,'sawtooth',null,i*.2))}
};
function mf(n){return 440*Math.pow(2,(n-69)/12)}
function musicTick(){
 if(!AC||!S.music||AC.state!=='running')return;
 musG.gain.value=state==='playing'?.05:.1;
 const base=[45,45,41,43][(ms>>3)&3],sc=[0,3,5,7,10,12];
 const n=base+12+sc[(ms*3+((ms>>2)&1)*2)%6];
 tn(mf(n),mf(n),.2,.45,'triangle',musG);
 if(ms%4===0)tn(mf(base),mf(base),.55,.8,'sine',musG);
 if(ms%8===4)tn(mf(base+7),mf(base+7),.4,.4,'sine',musG);
 ms++;
}
const hdist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function vol(x,z,r){const d=Math.hypot(x-player.x,z-player.z);return clamp(1-d/(r||140),0,1)}

/* ================= RENDERER ================= */
const cv=$('c'),mini=$('mini'),mctx=mini.getContext('2d');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
const scene=new THREE.Scene();scene.background=new THREE.Color(0x8fc4ee);
const camera=new THREE.PerspectiveCamera(75,1,.1,300);scene.add(camera);
scene.add(new THREE.HemisphereLight(0xdcecff,0x4a5a3a,.95));
const sun=new THREE.DirectionalLight(0xfff2d0,.8);sun.position.set(60,120,40);scene.add(sun);
const menuScene=new THREE.Scene();menuScene.background=new THREE.Color(0x1c2f42);
menuScene.add(new THREE.HemisphereLight(0xcfe3ff,0x334455,1));
const msun=new THREE.DirectionalLight(0xffffff,.8);msun.position.set(2,4,3);menuScene.add(msun);
const menuCam=new THREE.PerspectiveCamera(40,1,.1,50);menuCam.position.set(0,1.5,4.2);menuCam.lookAt(-1.3,1,0);
const PR=[.6,.8,1];
function applyQ(){
 renderer.setPixelRatio(PR[S.q]);renderer.setSize(innerWidth,innerHeight,false);
 camera.aspect=innerWidth/innerHeight;camera.far=[140,200,300][S.q];camera.updateProjectionMatrix();
 scene.fog=new THREE.Fog(0x8fc4ee,camera.far*.35,camera.far*.98);
 menuCam.aspect=camera.aspect;menuCam.updateProjectionMatrix();
}
addEventListener('resize',applyQ);

/* ================= DUNIA (pulau prosedural) ================= */
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=rng(20261216);
function baseH(x,z){const r=Math.hypot(x,z);const f=clamp((190-r)/60,0,1);
 const hills=3*Math.sin(x*.031)*Math.cos(z*.037)+1.6*Math.sin(x*.083+z*.071)+1.2*Math.cos(x*.05-z*.09);
 return f*(4.5+hills)-3*(1-f)}
const sites=[];
function H(x,z){let h=baseH(x,z);for(const s of sites){const dx=x-s.x,dz=z-s.z,dd=dx*dx+dz*dz,r2=s.r+8;if(dd<r2*r2){const t=clamp((Math.sqrt(dd)-s.r)/8,0,1);h=lerp(s.h,h,t*t*(3-2*t))}}return h}
const towns=[];
for(let tr=0;towns.length<12&&tr<900;tr++){const a=R()*TAU,r=R()*140,x=Math.cos(a)*r,z=Math.sin(a)*r;if(baseH(x,z)<1.5)continue;if(towns.some(t=>Math.hypot(t.x-x,t.z-z)<52))continue;towns.push({x,z})}
const blds=[];
for(const t of towns){for(let k=0,tr=0;k<3&&tr<60;tr++){
 const a=R()*TAU,r=8+R()*10,x=t.x+Math.cos(a)*r,z=t.z+Math.sin(a)*r,w=(7+R()*3)|0,d=(7+R()*2)|0;
 if(Math.hypot(x,z)>165||baseH(x,z)<1.5)continue;if(blds.some(b=>Math.hypot(b.x-x,b.z-z)<17))continue;
 const h=baseH(x,z);blds.push({x,z,w,d,h});sites.push({x,z,r:8,h});k++}}
const HN=441,HO=220,hm=new Float32Array(HN*HN);
for(let iz=0;iz<HN;iz++)for(let ix=0;ix<HN;ix++)hm[iz*HN+ix]=H(ix-HO,iz-HO);
function G(x,z){const fx=x+HO,fz=z+HO;if(fx<0||fz<0||fx>=HN-1||fz>=HN-1)return -3;const ix=fx|0,iz=fz|0,tx=fx-ix,tz=fz-iz,i=iz*HN+ix;
 return (hm[i]*(1-tx)+hm[i+1]*tx)*(1-tz)+(hm[i+HN]*(1-tx)+hm[i+HN+1]*tx)*tz}

// grid tabrakan
const CELL=16,grid=new Map(),boxes=[];
const gk=(ix,iz)=>(ix+20)*100+(iz+20);
function cellOf(ix,iz){const k=gk(ix,iz);let c=grid.get(k);if(!c){c={s:[],c:[]};grid.set(k,c)}return c}
function addSolid(x0,x1,y0,y1,z0,z1,col){
 const s={x0,x1,y0,y1,z0,z1};
 for(let ix=Math.floor(x0/CELL);ix<=Math.floor(x1/CELL);ix++)for(let iz=Math.floor(z0/CELL);iz<=Math.floor(z1/CELL);iz++)cellOf(ix,iz).s.push(s);
 if(col!=null)boxes.push({cx:(x0+x1)/2,cy:(y0+y1)/2,cz:(z0+z1)/2,sx:x1-x0,sy:y1-y0,sz:z1-z0,col});
}
function addCircle(x,z,r,top){const o={x,z,r,top};
 for(let ix=Math.floor((x-r)/CELL);ix<=Math.floor((x+r)/CELL);ix++)for(let iz=Math.floor((z-r)/CELL);iz<=Math.floor((z+r)/CELL);iz++)cellOf(ix,iz).c.push(o)}
function hitsWorld(x,y,z,r){
 const c=grid.get(gk(Math.floor(x/CELL),Math.floor(z/CELL)));if(!c)return false;
 for(const s of c.s)if(x>s.x0-r&&x<s.x1+r&&z>s.z0-r&&z<s.z1+r&&y+1.7>s.y0&&y<s.y1)return true;
 for(const o of c.c){const dx=x-o.x,dz=z-o.z,rr=o.r+r;if(dx*dx+dz*dz<rr*rr&&y<G(o.x,o.z)+o.top)return true}
 return false;
}
function blocked(x,y,z){
 if(y<G(x,z)-.05)return true;
 const c=grid.get(gk(Math.floor(x/CELL),Math.floor(z/CELL)));if(!c)return false;
 for(const s of c.s)if(x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1&&y>s.y0&&y<s.y1)return true;
 for(const o of c.c){const dx=x-o.x,dz=z-o.z;if(dx*dx+dz*dz<o.r*o.r&&y<G(o.x,o.z)+o.top)return true}
 return false;
}
function obstacleDist(ox,oy,oz,dx,dy,dz,maxT,step){step=step||.4;for(let t=.7;t<maxT;t+=step)if(blocked(ox+dx*t,oy+dy*t,oz+dz*t))return t;return maxT+1}

// bangunan
const WALL=[0xd8c8a8,0xc9b79c,0xb5a38a,0xa8b5a0,0xcfa69a],ROOF=[0x8b3a3a,0x4a6a8a,0x6a5a4a];
for(const b of blds){
 const x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.z-b.d/2,z1=b.z+b.d/2,y0=b.h,y1=b.h+3.2,t=.4,wc=pick(WALL);
 boxes.push({cx:b.x,cy:y0+.01,cz:b.z,sx:b.w,sy:.04,sz:b.d,col:0x7a7a72});
 addSolid(x0,x1,y0,y1,z0,z0+t,wc);addSolid(x0,x0+t,y0,y1,z0,z1,wc);addSolid(x1-t,x1,y0,y1,z0,z1,wc);
 addSolid(x0,b.x-1.2,y0,y1,z1-t,z1,wc);addSolid(b.x+1.2,x1,y0,y1,z1-t,z1,wc);
 addSolid(x0-.3,x1+.3,y1,y1+.3,z0-.3,z1+.3,pick(ROOF));
 addSolid(x0+t,x0+t+1,y0,y0+1,z0+t,z0+t+1,0x8a6a3a);
 if(Math.random()<.7)addSolid(x1-t-1,x1-t,y0,y0+1,z0+t,z0+t+1,0x8a6a3a);
}
const terrainGeo=new THREE.PlaneGeometry(440,440,160,160);terrainGeo.rotateX(-Math.PI/2);
{const p=terrainGeo.attributes.position,cols=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=G(x,z);p.setY(i,h);let c;
  if(h<0)c=[.5,.58,.5];else if(h<.7)c=[.85,.78,.55];else if(h<1.6)c=[.72,.74,.42];else if(h>6.2)c=[.5,.52,.4];
  else{const n=.5+.5*Math.sin(x*.21)*Math.cos(z*.19);c=[.30+.1*n,.56+.1*n,.26+.05*n]}
  for(const s of sites)if(Math.hypot(x-s.x,z-s.z)<s.r){c=[.62,.64,.58];break}
  cols[i*3]=c[0];cols[i*3+1]=c[1];cols[i*3+2]=c[2]}
 terrainGeo.setAttribute('color',new THREE.BufferAttribute(cols,3));terrainGeo.computeVertexNormals();}
scene.add(new THREE.Mesh(terrainGeo,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true})));
const water=new THREE.Mesh(new THREE.PlaneGeometry(900,900).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:0x2f86c9,transparent:true,opacity:.85}));
scene.add(water);

// pohon & batu
const trees=[];
for(let i=0;i<2500&&trees.length<380;i++){
 const a=R()*TAU,r=Math.sqrt(R())*185,x=Math.cos(a)*r,z=Math.sin(a)*r,g=G(x,z);
 if(g<1.3||sites.some(s=>Math.hypot(x-s.x,z-s.z)<s.r+4)||trees.some(t=>Math.hypot(t.x-x,t.z-z)<3.5))continue;
 trees.push({x,z,g,s:.8+R()*.7});
}
const rocks=[];
for(let i=0;i<1400&&rocks.length<80;i++){
 const a=R()*TAU,r=Math.sqrt(R())*190,x=Math.cos(a)*r,z=Math.sin(a)*r,g=G(x,z);
 if(g<.8||sites.some(s=>Math.hypot(x-s.x,z-s.z)<s.r+3)||trees.some(t=>Math.hypot(t.x-x,t.z-z)<2.5))continue;
 rocks.push({x,z,g,s:.8+R()*1.2});
}
{
 const dm=new THREE.Object3D(),white=new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true});
 const bm=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),white,boxes.length),cc=new THREE.Color();
 boxes.forEach((b,i)=>{dm.position.set(b.cx,b.cy,b.cz);dm.scale.set(b.sx,b.sy,b.sz);dm.rotation.set(0,0,0);dm.updateMatrix();bm.setMatrixAt(i,dm.matrix);bm.setColorAt(i,cc.set(b.col))});
 scene.add(bm);
 const n=trees.length;
 const tk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.22,.3,2.4,6),new THREE.MeshLambertMaterial({color:0x6b4a2a}),n);
 const f1=new THREE.InstancedMesh(new THREE.ConeGeometry(1.7,3.4,7),white,n),f2=new THREE.InstancedMesh(new THREE.ConeGeometry(1.2,2.6,7),white,n);
 trees.forEach((t,i)=>{
  dm.rotation.set(0,R()*TAU,0);dm.scale.setScalar(t.s);
  dm.position.set(t.x,t.g+1.2*t.s,t.z);dm.updateMatrix();tk.setMatrixAt(i,dm.matrix);
  const gc=cc.setRGB(.14+R()*.1,.38+R()*.17,.15+R()*.08);
  dm.position.set(t.x,t.g+(2.4+1.2)*t.s,t.z);dm.updateMatrix();f1.setMatrixAt(i,dm.matrix);f1.setColorAt(i,gc);
  dm.position.set(t.x,t.g+(2.4+2.9)*t.s,t.z);dm.updateMatrix();f2.setMatrixAt(i,dm.matrix);f2.setColorAt(i,gc);
  addCircle(t.x,t.z,.5*t.s+.1,7);
 });
 scene.add(tk,f1,f2);
 const rm=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),white,rocks.length);
 rocks.forEach((r,i)=>{dm.rotation.set(R(),R()*TAU,R());dm.scale.set(r.s,r.s*.8,r.s);dm.position.set(r.x,r.g+r.s*.3,r.z);dm.updateMatrix();rm.setMatrixAt(i,dm.matrix);rm.setColorAt(i,cc.setRGB(.45,.46,.48));addCircle(r.x,r.z,r.s*.9,1.5*r.s)});
 scene.add(rm);
}
// minimap latar
const miniBg=document.createElement('canvas');miniBg.width=miniBg.height=96;
{const c=miniBg.getContext('2d'),img=c.createImageData(96,96);
 for(let py=0;py<96;py++)for(let px=0;px<96;px++){const x=(px/96)*440-220,z=(py/96)*440-220,h=G(x,z),i=(py*96+px)*4;
  let r,g,b;if(h<0){r=40;g=100;b=170}else if(h<.8){r=210;g=195;b=140}else{const k=Math.min(1,h/7);r=70+k*40;g=140-k*30;b=60+k*30}
  img.data[i]=r;img.data[i+1]=g;img.data[i+2]=b;img.data[i+3]=255}
 c.putImageData(img,0,0);c.fillStyle='#555';
 for(const b of blds)c.fillRect((b.x+220)/440*96-1.5,(b.z+220)/440*96-1.5,3,3)}

/* ================= KARAKTER ================= */
const matCache=new Map();
function mat(c){let m=matCache.get(c);if(!m){m=new THREE.MeshLambertMaterial({color:c});matCache.set(c,m)}return m}
const bx=new THREE.BoxGeometry(1,1,1);
function part(c,sx,sy,sz,x,y,z,parent){const m=new THREE.Mesh(bx,mat(c));m.scale.set(sx,sy,sz);m.position.set(x,y,z);parent.add(m);return m}
function makeChar(c){
 const g=new THREE.Group(),legL=new THREE.Group(),legR=new THREE.Group();
 legL.position.set(-.16,.78,0);legR.position.set(.16,.78,0);g.add(legL,legR);
 for(const l of [legL,legR]){part(c.pants,.24,.78,.26,0,-.39,0,l);part(0x222222,.26,.12,.34,0,-.72,-.04,l)}
 part(c.shirt,.62,.76,.36,0,1.17,0,g);part(c.skin,.3,.3,.3,0,1.72,0,g);
 part(c.hair,.33,.12,.33,0,1.9,.0,g);part(c.hat,.35,.07,.36,0,1.82,0,g);
 part(c.shirt,.14,.14,.5,.3,1.25,-.25,g);part(c.shirt,.12,.14,.5,.05,1.22,-.3,g);
 part(0x2a2a2a,.09,.12,.55,.2,1.22,-.5,g);
 g.userData={legL,legR};return g;
}
function randSkin(){return{skin:pick([0xd9a37a,0xc68642,0xf1c27d,0xe0ac69,0x8d5524]),shirt:pick([0xc0392b,0x8e44ad,0x16a085,0xf39c12,0x7f8c8d,0x2c3e50,0xd35400,0x27ae60]),pants:pick([0x2b2b2b,0x3b3b2f,0x1b2a4a,0x4a3728]),hair:pick([0x111111,0x2b1b10,0x7a4a1a,0xb08a3a]),hat:pick([0x444444,0xaa3333,0x3366aa,0x228844])}}
let chuteGeo;
function makeChute(){if(!chuteGeo)chuteGeo=new THREE.SphereGeometry(1.8,10,6,0,TAU,0,Math.PI/2);
 const m=new THREE.Mesh(chuteGeo,new THREE.MeshLambertMaterial({color:pick([0xff6a3d,0x3da9ff,0xffd23d,0x6aff6a]),side:THREE.DoubleSide}));m.position.y=3.2;m.visible=false;return m}

// pratinjau menu
let prevChar=null;const platform=new THREE.Mesh(new THREE.CylinderGeometry(1,1.1,.15,24),new THREE.MeshLambertMaterial({color:0x2d4358}));platform.position.y=-.07;menuScene.add(platform);
function showPreview(){if(prevChar)menuScene.remove(prevChar);prevChar=makeChar(CH[S.ch]);prevChar.scale.setScalar(1.15);menuScene.add(prevChar);$('chn').textContent=CH[S.ch].n;$('chd').textContent=CH[S.ch].d}

/* ================= ITEM ================= */
const ICAP=520,items=[];
const itemMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(.55,.4,.55),new THREE.MeshLambertMaterial({color:0xffffff}),ICAP);
const beamMesh=new THREE.InstancedMesh(new THREE.CylinderGeometry(.07,.07,7,5),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,depthWrite:false}),ICAP);
itemMesh.frustumCulled=beamMesh.frustumCulled=false;scene.add(itemMesh,beamMesh);
for(let i=0;i<ICAP;i++){items.push({on:false,idx:i,type:'',x:0,y:0,z:0,amt:0})}
const tmpC=new THREE.Color(),dmy=new THREE.Object3D();
function spawnItem(type,x,z,amt){
 if(CS)return;const it=items.find(i=>!i.on);if(!it)return;
 it.on=true;it.type=type;it.x=x;it.z=z;it.y=G(x,z);it.amt=amt||(type==='ammoL'?30:type==='ammoH'?30:type==='ammoS'?8:type==='gren'?2:type==='gloo'?1:0);
 tmpC.set(ITM[type]);itemMesh.setColorAt(it.idx,tmpC);beamMesh.setColorAt(it.idx,tmpC);
 itemMesh.instanceColor.needsUpdate=beamMesh.instanceColor.needsUpdate=true;
}
function itemName(t){return W[t]?W[t].n:t==='ammoL'?'Peluru Ringan':t==='ammoH'?'Peluru Berat':t==='ammoS'?'Peluru Shotgun':t==='med'?'Kotak Medis':t==='gren'?'Granat':t==='gloo'?'Dinding Gel':'Armor'}
function randLoot(){const r=Math.random();
 if(r<.36)return pick(['pistol','rev','smg','smg','ar','ar','ar','shotgun','shotgun','sniper','dmr','lmg']);
 if(r<.64)return pick(['ammoL','ammoH','ammoS','ammoL','ammoH']);
 if(r<.78)return 'med';if(r<.87)return 'armor';if(r<.94)return 'gloo';return 'gren'}
function spawnAllLoot(){
 for(const i of items)i.on=false;
 for(const b of blds){const n=3+((Math.random()*2)|0);for(let k=0;k<n;k++)spawnItem(randLoot(),b.x+rnd(-b.w/2+1.2,b.w/2-1.2),b.z+rnd(-b.d/2+1.5,b.d/2-1.8))}
 for(let k=0,tr=0;k<90&&tr<500;tr++){const a=rnd(0,TAU),r=Math.sqrt(Math.random())*175,x=Math.cos(a)*r,z=Math.sin(a)*r;if(G(x,z)<.9)continue;let t=randLoot();if(W[t]&&Math.random()<.6)t=pick(['ammoL','med','ammoH']);spawnItem(t,x,z);k++}
}
function updateItems(t){
 for(const it of items){
  if(!it.on){dmy.scale.setScalar(0);dmy.position.set(0,-50,0);dmy.updateMatrix();itemMesh.setMatrixAt(it.idx,dmy.matrix);beamMesh.setMatrixAt(it.idx,dmy.matrix);continue}
  dmy.scale.setScalar(1);dmy.rotation.set(0,t*1.5+it.idx,0);dmy.position.set(it.x,it.y+.5+Math.sin(t*2+it.idx)*.1,it.z);dmy.updateMatrix();itemMesh.setMatrixAt(it.idx,dmy.matrix);
  dmy.rotation.set(0,0,0);dmy.position.set(it.x,it.y+3.5,it.z);dmy.updateMatrix();beamMesh.setMatrixAt(it.idx,dmy.matrix);
 }
 itemMesh.instanceMatrix.needsUpdate=beamMesh.instanceMatrix.needsUpdate=true;
}

/* ================= ENTITAS ================= */
let CS=null,state='menu',ents=[],player=null,gameT=0,Z=null,Pl=null,feedArr=[],scoped=false,recoil=0,fireEdge=false,jumpReq=false,firing=false,shake=0,endT=0,rankRes=0,msgT=0,hudT=0;
const mv={x:0,y:0};
const zoneMesh=new THREE.Mesh(new THREE.CylinderGeometry(1,1,90,48,1,true),new THREE.MeshBasicMaterial({color:0xff3030,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false}));
zoneMesh.frustumCulled=false;scene.add(zoneMesh);
const planeMesh=new THREE.Group();part(0xdddddd,2.6,2.6,12,0,0,0,planeMesh);part(0xcc3333,16,.3,3,0,0,-.5,planeMesh);part(0xcc3333,6,.3,2,0,.8,5,planeMesh);part(0xcc3333,.3,2.5,2,0,1.2,5,planeMesh);scene.add(planeMesh);
// viewmodel
const vm=new THREE.Group();camera.add(vm);vm.position.set(.22,-.2,-.45);
const vmBody=part(0x333333,.07,.09,.45,0,0,0,vm),vmMag=part(0x222222,.05,.12,.07,0,-.09,.05,vm),vmFlash=part(0xffee66,.12,.12,.04,0,0,-.28,vm);
vmFlash.material=new THREE.MeshBasicMaterial({color:0xffee66});vmFlash.visible=false;
part(0xd9a37a,.07,.07,.12,-.02,-.06,.1,vm);
function vmSet(){const w=W[player.wp[player.cur]];if(!w)return;vmBody.material=mat(w.col);vmBody.scale.z=w.len;vmFlash.position.z=-w.len/2-.04;vmMag.visible=w.pel===1}
// tracer
const tracers=[];for(let i=0;i<24;i++){const m=new THREE.Mesh(bx,new THREE.MeshBasicMaterial({color:0xffe27a}));m.scale.set(.03,.03,1);m.visible=false;scene.add(m);tracers.push({m,t:0})}
function tracer(x0,y0,z0,x1,y1,z1){const tr=tracers.find(t=>t.t<=0);if(!tr)return;const L=Math.hypot(x1-x0,y1-y0,z1-z0);tr.m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);tr.m.lookAt(x1,y1,z1);tr.m.scale.z=Math.max(.1,L);tr.m.visible=true;tr.t=.07}

function newEnt(name,isP){return{name,isP,x:0,y:0,z:0,vy:0,gr:false,yaw:0,pitch:0,hp:100,mh:100,armor:0,alive:true,state:'plane',wp:['pistol',null],cur:0,mag:[12,0],res:{L:36,H:0,S:0},cool:0,rl:0,rlMul:1,meds:0,healT:0,kills:0,spd:1,mesh:null,chute:null,chuteOn:false,ix:0,iz:0,speed:0,zt:0,legT:0,think:0,tgt:null,dest:null,destItem:null,stuck:0,tx:0,tz:0,acc:.03,jumpAt:0,sx:0,sz:0,team:0,gren:0,gloo:0,wcool:0,coins:0,gcool:0,veh:null,rot:0,ox:rnd(-6,6),oz:rnd(-6,6),tj:0,fleeing:false}}
function aliveCount(){let n=0;for(const e of ents)if(e.alive)n++;return n}
function aliveTeams(){const t=new Set();for(const e of ents)if(e.alive)t.add(e.team);return t.size}

const arenaOf=()=>towns.slice().sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z))[0]||{x:0,z:0};
function startMatch(){
 ents.forEach(e=>{if(e.mesh)scene.remove(e.mesh)});ents=[];feedArr=[];$('feed').innerHTML='';
 for(const w of gwalls.slice())destroyGloo(w);
 grens.forEach(g=>{g.on=false;g.m.visible=false});
 for(const v of vehicles)scene.remove(v.mesh);vehicles.length=0;
 CS=S.gm===2?{round:0,sa:0,sb:0,state:'buy',timer:0,T:0,ready:false,c:arenaOf()}:null;
 const c=CH[S.ch];
 player=newEnt('Kamu',true);player.mh=c.hp||100;player.hp=player.mh;player.armor=c.armor||0;player.spd=c.spd||1;player.rlMul=c.rl||1;
 player.gren=2;player.gloo=2;player.coins=500;ents.push(player);
 const nb=CS?7:NBOT,nm=NAMES.slice().sort(()=>Math.random()-.5),hard=S.gm>0;
 for(let i=0;i<nb;i++){const b=newEnt(nm[i],false);b.mesh=makeChar(randSkin());b.chute=makeChute();b.mesh.add(b.chute);b.mesh.visible=false;scene.add(b.mesh);
  b.acc=hard?rnd(.015,.04):rnd(.025,.06);b.res.L=rnd(30,60)|0;b.meds=Math.random()<.4?1:0;b.sx=Math.random();b.gren=Math.random()<.5?1:0;b.gloo=Math.random()<.4?1:0;b.coins=500;ents.push(b)}
 const sz=CS?4:[1,2,4][S.mode];ents.forEach((e,i)=>e.team=(i/sz)|0);
 gameT=0;scoped=false;recoil=0;shake=0;endT=0;firing=false;
 camera.fov=75;camera.updateProjectionMatrix();$('scope').classList.add('hide');
 vmSet();vm.visible=false;
 if(CS){Pl=null;planeMesh.visible=false;Z={cx:CS.c.x,cz:CS.c.z,r:60,idx:0,mode:'done',timer:0,dmg:0,nx:0,nz:0,nr:0,has:false,sr:0,sx:0,sz:0,dur:1};
  for(const i of items)i.on=false;setState('playing');csStartRound();return}
 spawnVehicles();
 const a=rnd(0,TAU),sx=Math.cos(a)*245,sz2=Math.sin(a)*245,ex=-sx+rnd(-25,25),ez=-sz2+rnd(-25,25),L=Math.hypot(ex-sx,ez-sz2);
 Pl={sx,sz:sz2,dx:(ex-sx)/L,dz:(ez-sz2)/L,spd:26,t:0,dur:L/26,x:sx,z:sz2,y:100,gone:false};
 for(const e of ents){e.x=sx;e.z=sz2;e.y=100;e.yaw=Math.atan2(-Pl.dx,-Pl.dz);
  if(!e.isP){const t=Math.random()<.8?pick(blds):{x:rnd(-140,140),z:rnd(-140,140)};e.tx=t.x+rnd(-6,6);e.tz=t.z+rnd(-6,6);e.jumpAt=rnd(1,Pl.dur-1)}}
 player.yaw=Math.atan2(-Pl.dx,-Pl.dz);player.pitch=-.15;
 Z={cx:0,cz:0,r:ZONE[0].r,idx:0,mode:'wait',timer:0,dmg:ZONE[0].dmg,nx:0,nz:0,nr:0,has:false,sr:0,sx:0,sz:0,dur:1};planNext();
 spawnAllLoot();
 setState('playing');
 msg(S.gm===1?'BR RANK - Tekan LONCAT untuk terjun!':'Tekan LONCAT untuk terjun!',4);
}
/* ================= CS RANK (Clash Squad 4 lawan 4) ================= */
const CSP={rev:150,smg:250,shotgun:300,ar:450,dmr:500,lmg:550,sniper:600,armor:100,gren:100,gloo:75,med:80};
const CSN={armor:'Armor 50',gren:'Granat',gloo:'Dinding Gel',med:'Kotak Medis'};
function buyItem(e,k){
 const c=CSP[k];if(c==null||e.coins<c)return false;
 if(W[k]){if(e.wp.includes(k))return false;takeItem(e,{type:k,amt:0,on:true},true)}
 else if(k==='armor')e.armor=Math.max(e.armor,50);else if(k==='gren')e.gren=Math.min(5,e.gren+1);
 else if(k==='gloo')e.gloo=Math.min(5,e.gloo+1);else if(k==='med')e.meds=Math.min(5,e.meds+1);
 e.coins-=c;if(e.isP){sfx.pickup();buyUI()}return true;
}
function buyUI(){
 let h='<div style="margin-bottom:6px">Koin: <b>'+player.coins+'</b></div>';
 for(const k of Object.keys(CSP))h+='<button class="btn '+(player.coins>=CSP[k]?'':'g')+'" data-buy="'+k+'">'+(W[k]?W[k].n:CSN[k])+' · '+CSP[k]+'</button>';
 $('buyList').innerHTML=h;
}
function csStartRound(){
 CS.round++;CS.state='buy';CS.timer=15;CS.T=0;CS.ready=false;
 for(const w of gwalls.slice())destroyGloo(w);for(const g of grens){g.on=false;g.m.visible=false}
 const c=CS.c,a0=rnd(0,TAU),cnt=[0,0];
 for(const e of ents){
  if(!e.alive){e.wp=['pistol',null];e.mag=[12,0];e.cur=0;e.gren=0;e.gloo=0;e.meds=0;e.armor=e.isP?(CH[S.ch].armor||0):0}
  e.alive=true;e.state='ground';e.hp=e.mh;e.rl=0;e.cool=0;e.healT=0;e.tgt=null;e.dest=null;e.destItem=null;e.fleeing=false;e.veh=null;e.vy=0;e.gr=true;e.speed=0;e.zt=0;e.chuteOn=false;
  e.res.L=Math.max(e.res.L,90);e.res.H=Math.max(e.res.H,60);e.res.S=Math.max(e.res.S,16);
  const w=W[e.wp[e.cur]];if(w)e.mag[e.cur]=w.mag;
  const ang=a0+(e.team?Math.PI:0),k=cnt[e.team]++;
  let x=c.x+Math.cos(ang)*38-Math.sin(ang)*(k-1.5)*3,z=c.z+Math.sin(ang)*38+Math.cos(ang)*(k-1.5)*3;
  for(let q=0;q<14&&(G(x,z)<.6||hitsWorld(x,G(x,z),z,.6));q++){x=lerp(x,c.x,.12);z=lerp(z,c.z,.12)}
  e.x=x;e.z=z;e.y=G(x,z);e.yaw=Math.atan2(-(c.x-x),-(c.z-z));e.pitch=0;
  if(e.mesh){e.mesh.rotation.x=0;e.mesh.position.set(x,e.y,z);e.mesh.visible=true;if(e.chute)e.chute.visible=false}
 }
 for(const e of ents){if(e.isP)continue;
  for(let n=0;n<4;n++){const ks=Object.keys(CSP).filter(k=>CSP[k]<=e.coins&&(!W[k]||(!e.wp.includes(k)&&RANK[k]>RANK[e.wp[e.cur]])));if(!ks.length)break;buyItem(e,pick(ks))}}
 Z.cx=c.x;Z.cz=c.z;Z.r=60;Z.dmg=0;
 camera.rotation.z=0;vm.visible=true;vmSet();
 $('buy').classList.remove('hide');buyUI();msg('Ronde '+CS.round+' · Beli perlengkapan!',3);
}
function csUpdate(dt){
 const C=CS;
 if(C.state==='buy'){C.timer-=dt;if(C.timer<=0||C.ready){C.state='fight';C.T=0;$('buy').classList.add('hide');msg('MULAI!',1.5);sfx.zone()}return}
 if(C.state==='fight'){
  C.T+=dt;Z.r=C.T<25?60:lerp(60,10,Math.min(1,(C.T-25)/70));Z.dmg=C.T<25?0:5;
  let a=0,b=0,ha=0,hb=0;for(const e of ents)if(e.alive){if(e.team){b++;hb+=e.hp}else{a++;ha+=e.hp}}
  let w=-1;if(!a||!b)w=a?0:1;else if(C.T>=100)w=ha>=hb?0:1;
  if(w>=0){C.state='end';C.timer=3.5;if(w)C.sb++;else C.sa++;
   for(const e of ents)e.coins+=(e.team===w?300:450);
   msg(w===0?'Ronde dimenangkan! '+C.sa+' - '+C.sb:'Ronde kalah. '+C.sa+' - '+C.sb,3.2);if(w===0)sfx.win();}
  return}
 C.timer-=dt;if(C.timer<=0){if(C.sa>=4||C.sb>=4)finish();else csStartRound()}
}
function planNext(){const P=ZONE[Z.idx+1];if(!P){Z.mode='done';Z.has=false;return}
 Z.nr=P.r;const mo=Math.max(0,Z.r-Z.nr)*.7,a=rnd(0,TAU),o=Math.sqrt(Math.random())*mo;Z.nx=Z.cx+Math.cos(a)*o;Z.nz=Z.cz+Math.sin(a)*o;Z.mode='wait';Z.timer=P.wait;Z.has=true}
function zoneUpdate(dt){
 if(Z.mode==='done')return;Z.timer-=dt;
 if(Z.mode==='wait'){if(Z.timer<=0){const P=ZONE[Z.idx+1];Z.mode='shrink';Z.sr=Z.r;Z.sx=Z.cx;Z.sz=Z.cz;Z.dur=Z.timer=P.shrink;Z.dmg=P.dmg;msg('Zona menyempit!',3);sfx.zone()}}
 else{const t=1-Math.max(0,Z.timer)/Z.dur;Z.r=lerp(Z.sr,Z.nr,t);Z.cx=lerp(Z.sx,Z.nx,t);Z.cz=lerp(Z.sz,Z.nz,t);
  if(Z.timer<=0){Z.r=Z.nr;Z.cx=Z.nx;Z.cz=Z.nz;Z.idx++;planNext()}}
}


/* ================= KENDARAAN & GRANAT ================= */
const vehicles=[];
function makeVehMesh(type){
 const g=new THREE.Group();
 if(type==='car'){const c=pick([0xc0392b,0x2980b9,0x27ae60,0xf39c12,0x7f8c8d]);
  part(c,2,.7,4,0,.75,0,g);part(0x9fd3ff,1.7,.6,1.9,0,1.4,.2,g);part(0x222222,2.1,.2,.3,0,.55,-2,g);
  for(const sx of [-1.05,1.05])for(const sz of [-1.3,1.3])part(0x1a1a1a,.3,.75,.75,sx,.38,sz,g);
 }else{
  part(0x2c3e50,.5,.5,1.9,0,.75,0,g);part(0x1a1a1a,.2,.75,.75,0,.38,-.85,g);part(0x1a1a1a,.2,.75,.75,0,.38,.85,g);
  part(0x888888,.9,.08,.08,0,1.1,-.55,g);part(0x111111,.35,.12,.7,0,1.05,.3,g);part(0xc0392b,.4,.35,.6,0,1,-.3,g)}
 scene.add(g);return g;
}
function spawnVehicles(){
 for(const v of vehicles)scene.remove(v.mesh);vehicles.length=0;
 for(let k=0,tr=0;k<10&&tr<300;tr++){
  const b=pick(blds),a=rnd(0,TAU),r=rnd(11,16),x=b.x+Math.cos(a)*r,z=b.z+Math.sin(a)*r,y=G(x,z);
  if(y<1.1||hitsWorld(x,y,z,2)||vehicles.some(v=>Math.hypot(v.x-x,v.z-z)<8))continue;
  const type=k<6?'car':'bike';
  vehicles.push({type,x,z,y,h:rnd(0,TAU),sp:0,drv:null,mesh:makeVehMesh(type)});k++;
 }
}
function enterVeh(e,v){if(v.drv||e.state!=='ground')return;e.state='vehicle';e.veh=v;v.drv=e;scoped=false;firing=false;$('scope').classList.add('hide');vm.visible=false;sfx.pickup()}
function exitVeh(e){
 const v=e.veh;if(!v)return;
 let x=v.x+Math.cos(v.h)*2.2,z=v.z-Math.sin(v.h)*2.2;
 if(hitsWorld(x,G(x,z),z,.4)){x=v.x-Math.cos(v.h)*2.2;z=v.z+Math.sin(v.h)*2.2}
 e.x=x;e.z=z;e.y=G(x,z);e.gr=true;e.vy=0;e.state='ground';v.drv=null;v.sp=0;e.veh=null;e.yaw=v.h;vm.visible=true;
}
function driveVeh(e,dt){
 const v=e.veh,car=v.type==='car',maxS=car?22:26,acc=car?11:14,thr=mv.y,st=mv.x;
 v.sp+=thr*acc*dt;v.sp-=v.sp*(Math.abs(thr)>.1?.15:.7)*dt;v.sp=clamp(v.sp,-8,maxS);
 v.h-=st*dt*(car?1.7:2.1)*clamp(v.sp/6,-1,1);
 const nx=v.x-Math.sin(v.h)*v.sp*dt,nz=v.z-Math.cos(v.h)*v.sp*dt,ng=G(nx,nz);
 if(hitsWorld(nx,ng,nz,car?1.5:.8)||ng<-.3||Math.hypot(nx,nz)>MAXR){if(Math.abs(v.sp)>12)damage(e,(Math.abs(v.sp)-12)*3,null,false,'crash');v.sp*=-.3}
 else{v.x=nx;v.z=nz}
 v.y=lerp(v.y,G(v.x,v.z),Math.min(1,dt*10));
 e.x=v.x;e.z=v.z;e.y=v.y;e.yaw=v.h;e.pitch=0;
 if(Math.abs(v.sp)>7)for(const o of ents){
  if(o===e||!o.alive||o.team===e.team||o.state!=='ground'||o.rot>0)continue;
  const dx=o.x-v.x,dz=o.z-v.z;if(dx*dx+dz*dz<3.4){o.rot=.6;damage(o,Math.abs(v.sp)*4,e,false)}}
}
// granat
const grens=[],expl=[];
{const gg=new THREE.SphereGeometry(.13,6,5);
 for(let i=0;i<10;i++){const m=new THREE.Mesh(gg,new THREE.MeshLambertMaterial({color:0x2a4a2a}));m.visible=false;scene.add(m);grens.push({on:false,m,x:0,y:0,z:0,vx:0,vy:0,vz:0,t:0,owner:null})}
 for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({color:0xffa030,transparent:true,opacity:.8,depthWrite:false}));m.visible=false;scene.add(m);expl.push({m,t:0})}}
function throwGren(e,dx,dy,dz){
 if(e.gren<=0||e.gcool>0||e.state!=='ground')return false;
 const g=grens.find(x=>!x.on);if(!g)return false;
 e.gren--;e.gcool=1;g.on=true;g.x=e.x+dx*.6;g.y=e.y+1.5;g.z=e.z+dz*.6;g.vx=dx*18;g.vy=dy*18+5;g.vz=dz*18;g.t=2.4;g.owner=e;g.m.visible=true;
 return true;
}
function updGrens(dt){
 for(const g of grens){
  if(!g.on)continue;
  g.t-=dt;g.vy-=18*dt;
  let nx=g.x+g.vx*dt,ny=g.y+g.vy*dt,nz=g.z+g.vz*dt;const gr=G(nx,nz)+.13;
  if(ny<gr){ny=gr;g.vy*=-.35;g.vx*=.65;g.vz*=.65;if(Math.abs(g.vy)<1)g.vy=0}
  if(hitsWorld(nx,ny-.1,nz,.2)){g.vx*=-.3;g.vz*=-.3;nx=g.x;nz=g.z}
  g.x=nx;g.y=ny;g.z=nz;g.m.position.set(nx,ny,nz);
  if(g.t<=0){g.on=false;g.m.visible=false;explode(g)}
 }
 for(const x of expl){if(x.t>0){x.t-=dt;const k=1-Math.max(0,x.t)/.4;x.m.scale.setScalar(2+k*5);x.m.material.opacity=.8*(1-k);if(x.t<=0)x.m.visible=false}}
}
function explode(g){
 const x=expl.find(q=>q.t<=0);if(x){x.t=.4;x.m.position.set(g.x,g.y+.3,g.z);x.m.visible=true}
 sfx.boom(vol(g.x,g.z,200));for(const w of gwalls.slice()){if(Math.hypot((w.s.x0+w.s.x1)/2-g.x,(w.s.z0+w.s.z1)/2-g.z)<6)w.hp-=250}
 const dd=Math.hypot(g.x-player.x,g.z-player.z);if(dd<25)shake=Math.max(shake,.01+.08*(1-dd/25));
 for(const e of ents){
  if(!e.alive||(e.state!=='ground'&&e.state!=='vehicle'))continue;
  if(g.owner&&e!==g.owner&&e.team===g.owner.team)continue;
  const d=Math.max(.3,Math.hypot(e.x-g.x,e.y+1-g.y,e.z-g.z));if(d>7)continue;
  if(obstacleDist(g.x,g.y+.5,g.z,(e.x-g.x)/d,(e.y+1-g.y-.5)/d,(e.z-g.z)/d,d,.6)>d)damage(e,130*(1-d/7)+5,g.owner,false);
 }
}


/* ================= DINDING GEL ================= */
const gwalls=[];
const gwMat=new THREE.MeshLambertMaterial({color:0x55e6ff,transparent:true,opacity:.55});
function removeSolidObj(o){for(const c of grid.values()){const i=c.s.indexOf(o);if(i>=0)c.s.splice(i,1)}}
function destroyGloo(w){const i=gwalls.indexOf(w);if(i>=0)gwalls.splice(i,1);removeSolidObj(w.s);scene.remove(w.m)}
function updGloo(dt){for(const w of gwalls.slice()){w.t-=dt;if(w.t<=0||w.hp<=0)destroyGloo(w)}}
function addGloo(e){
 if(e.gloo<=0||e.wcool>0||e.state!=='ground'||!e.alive)return false;
 const fx=-Math.sin(e.yaw),fz=-Math.cos(e.yaw),x=e.x+fx*2.2,z=e.z+fz*2.2,g=G(x,z);
 const alongX=Math.abs(fz)>Math.abs(fx),hx=alongX?1.7:.25,hz=alongX?.25:1.7;
 if(gwalls.length>=14)destroyGloo(gwalls[0]);
 const q={x0:x-hx,x1:x+hx,y0:g-1,y1:g+2.4,z0:z-hz,z1:z+hz};
 for(let ix=Math.floor(q.x0/CELL);ix<=Math.floor(q.x1/CELL);ix++)for(let iz=Math.floor(q.z0/CELL);iz<=Math.floor(q.z1/CELL);iz++)cellOf(ix,iz).s.push(q);
 const m=new THREE.Mesh(bx,gwMat);m.scale.set(hx*2,3.4,hz*2);m.position.set(x,g+.7,z);scene.add(m);
 gwalls.push({s:q,m,hp:350,t:30});
 e.gloo--;e.wcool=.6;if(e.isP)sfx.pickup();return true;
}

/* ================= TEMBAK ================= */
function startReload(e){const wk=e.wp[e.cur];if(!wk)return;const w=W[wk];if(e.rl>0||e.mag[e.cur]>=w.mag||e.res[w.ammo]<=0)return;e.rl=w.reload*e.rlMul;if(e.isP)sfx.reload()}
function raySphere(ox,oy,oz,dx,dy,dz,cx,cy,cz,r){const lx=cx-ox,ly=cy-oy,lz=cz-oz,tca=lx*dx+ly*dy+lz*dz;if(tca<0)return -1;const d2=lx*lx+ly*ly+lz*lz-tca*tca;if(d2>r*r)return -1;return Math.max(0,tca-Math.sqrt(r*r-d2))}
const PARTS=[[.55,.45,false],[1.15,.45,false],[1.68,.26,true]];
function rayHit(ox,oy,oz,dx,dy,dz,range,ign){
 let best=range,he=null,head=false;
 for(const e of ents){if(!e.alive||e===ign||e.state==='plane')continue;
  if(Math.abs(e.x-ox)>range+1||Math.abs(e.z-oz)>range+1)continue;
  for(const p of PARTS){const t=raySphere(ox,oy,oz,dx,dy,dz,e.x,e.y+p[0],e.z,p[1]);if(t>=0&&t<best){best=t;he=e;head=p[2]}}}
 const tb=obstacleDist(ox,oy,oz,dx,dy,dz,best);
 if(tb<=best){let wall=null;if(gwalls.length){const px=ox+dx*tb,py=oy+dy*tb,pz=oz+dz*tb;for(const w of gwalls){const q=w.s;if(px>q.x0-.2&&px<q.x1+.2&&pz>q.z0-.2&&pz<q.z1+.2&&py>q.y0-.2&&py<q.y1+.2){wall=w;break}}}return{t:tb,ent:null,head:false,wall}}
 return{t:best,ent:he,head};
}
function shoot(e,dx,dy,dz){
 const wk=e.wp[e.cur];if(!wk||e.rl>0||e.cool>0||e.state!=='ground')return false;
 const w=W[wk];
 if(e.mag[e.cur]<=0){if(e.isP)sfx.empty();e.cool=.3;startReload(e);return false}
 e.mag[e.cur]--;e.cool=w.rate;
 const ox=e.x,oy=e.y+1.55,oz=e.z,sp=w.spread+(e.isP?0:e.acc);
 for(let p=0;p<w.pel;p++){
  let ax=dx+(Math.random()-.5)*2*sp,ay=dy+(Math.random()-.5)*2*sp,az=dz+(Math.random()-.5)*2*sp;const l=Math.hypot(ax,ay,az);ax/=l;ay/=l;az/=l;
  const r=rayHit(ox,oy,oz,ax,ay,az,w.range,e);
  const ex=ox+ax*r.t,ey=oy+ay*r.t,ez=oz+az*r.t;
  if(p===0||!e.isP&&p<2)if(e.isP||vol(e.x,e.z,90)>.05)tracer(ox+ax*.6+dz*.15,oy-.18,oz+az*.6-dx*.15,ex,ey,ez);
  if(r.wall)r.wall.hp-=w.dmg;
  if(r.ent&&r.ent.team!==e.team){const d=w.dmg*(r.head?2:1)*(1-.4*r.t/w.range);damage(r.ent,d,e,r.head);
   if(e.isP){$('hitm').style.opacity=1;$('hitm').style.color=r.head?'#f33':'#fff';setTimeout(()=>$('hitm').style.opacity=0,120);r.head?sfx.head():sfx.hit()}}
 }
 sfx.shot(wk,e.isP?1:vol(e.x,e.z,140));
 if(e.isP){recoil+=w.rec;shake=Math.max(shake,w.rec*8);vmFlash.visible=true;setTimeout(()=>vmFlash.visible=false,45);vm.position.z=-.4}
 if(e.mag[e.cur]<=0)startReload(e);
 return true;
}
function damage(e,d,src,head,why){
 if(!e.alive||e.state==='plane')return;
 if(e.armor>0){const a=Math.min(e.armor,d*.6);e.armor-=a;d-=a}
 e.hp-=d;
 if(e.isP){$('dmgfx').style.opacity=1;setTimeout(()=>$('dmgfx').style.opacity=0,200);sfx.hurt();shake=Math.max(shake,.05)}
 else if(src&&src!==e&&src.alive){e.tgt=src;e.tgtT=3}
 if(e.hp<=0)kill(e,src,head,why);
}
function feed(t){const d=document.createElement('div');d.textContent=t;$('feed').prepend(d);feedArr.push({d,t:5});if(feedArr.length>5){feedArr.shift().d.remove()}}
function kill(e,src,head,why){
 e.alive=false;e.state='dead';e.hp=0;if(e.veh){e.veh.drv=null;e.veh.sp=0;e.veh=null}
 if(e.mesh){e.mesh.rotation.x=-1.45;e.mesh.position.y=e.y+.25;if(e.chute)e.chute.visible=false}
 for(const k of [0,1]){const w=e.wp[k];if(w)spawnItem(w,e.x+rnd(-.8,.8),e.z+rnd(-.8,.8))}
 if(e.res.L>5)spawnItem('ammoL',e.x+.6,e.z,Math.min(e.res.L,30));if(e.res.H>5)spawnItem('ammoH',e.x,e.z+.6,Math.min(e.res.H,30));
 if(e.meds>0)spawnItem('med',e.x-.6,e.z);if(e.gren>0)spawnItem('gren',e.x,e.z-.6,e.gren);
 const by=why==='zone'?'zona':src&&src!==e?src.name:'-';
 if(src&&src!==e){src.kills++;if(CS)src.coins+=100;if(src.isP){S.kills++;msg('Kamu mengalahkan '+e.name+(head?' (headshot)':''),2.5)}feed((src.isP?'Kamu':src.name)+' ➜ '+e.name+(head?' ☠':''))}
 else feed(e.name+(why==='zone'?' tewas di luar zona':' tewas'));
 if(CS){if(e.isP){firing=false;sfx.lose()}}
 else if(e.isP){rankRes=aliveTeams()+(ents.some(x=>x.alive&&x.team===player.team)?0:1);endT=1.8;sfx.lose();firing=false}
 else if(player.alive&&aliveTeams()===1){endT=1.2;rankRes=1}
}
function useMed(e){if(e.meds>0&&e.hp<e.mh&&e.healT<=0&&e.alive){e.meds--;e.healT=3;if(e.isP)sfx.heal()}}
function addAmmo(e,t,n){e.res[t]=Math.min(240,e.res[t]+n)}
function takeItem(e,it,force){
 const t=it.type;
 if(W[t]){
  if(e.isP&&!force)return false;
  const w=W[t];
  if(e.wp.includes(t)){addAmmo(e,w.ammo,w.mag)}
  else{let slot;if(e.wp[1]===null)slot=1;else{slot=e.cur;spawnItem(e.wp[slot],e.x+.7,e.z+.7)}
   e.wp[slot]=t;e.mag[slot]=w.mag;e.cur=slot;e.rl=0;addAmmo(e,w.ammo,w.mag);if(e.isP)vmSet()}
 }else if(t==='ammoL')addAmmo(e,'L',it.amt);else if(t==='ammoH')addAmmo(e,'H',it.amt);else if(t==='ammoS')addAmmo(e,'S',it.amt);
 else if(t==='med')e.meds++;else if(t==='gren')e.gren=Math.min(5,e.gren+it.amt);else if(t==='gloo')e.gloo=Math.min(5,e.gloo+it.amt);
 else if(t==='armor'){if(e.armor>=100)return false;e.armor=Math.min(100,e.armor+50)}
 it.on=false;if(e.isP)sfx.pickup();return true;
}

/* ================= GERAK ================= */
function moveE(e,dx,dz){const r=.4,nx=e.x+dx;if(!hitsWorld(nx,e.y,e.z,r))e.x=nx;const nz=e.z+dz;if(!hitsWorld(e.x,e.y,nz,r))e.z=nz;
 const d=Math.hypot(e.x,e.z);if(d>MAXR){e.x*=MAXR/d;e.z*=MAXR/d}}
function gphys(e,dt,jump){
 const g=G(e.x,e.z);if(jump&&e.gr){e.vy=6.2;e.gr=false}
 e.vy-=18*dt;e.y+=e.vy*dt;
 if(e.y<=g+.02||(e.gr&&e.y-g<.5&&e.vy<=0)){e.y=g;e.vy=0;e.gr=true}else e.gr=false;
}
function land(e){
 e.state='ground';e.vy=0;e.gr=true;e.chuteOn=false;if(e.chute)e.chute.visible=false;e.y=G(e.x,e.z);
 for(let k=0;k<30&&hitsWorld(e.x,e.y,e.z,.4);k++){const a=rnd(0,TAU),r=1+k*.3;e.x+=Math.cos(a)*r*.3;e.z+=Math.sin(a)*r*.3;e.y=G(e.x,e.z)}
 if(e.isP){sfx.thud();vm.visible=true}
}
function dropMove(e,dt,mx,mz,mag){
 const sp=e.chuteOn?13:20;
 e.ix*=Math.exp(-dt*.9);e.iz*=Math.exp(-dt*.9);
 e.x+=(e.ix+mx*sp*mag)*dt;e.z+=(e.iz+mz*sp*mag)*dt;
 const d=Math.hypot(e.x,e.z);if(d>MAXR+15){e.x*=(MAXR+15)/d;e.z*=(MAXR+15)/d}
 const g=G(e.x,e.z);
 if(e.chuteOn){e.vy=lerp(e.vy,-7,Math.min(1,dt*3))}else{e.vy=Math.max(-42,e.vy-30*dt)}
 if(!e.chuteOn&&e.y-g<38){openChute(e)}
 e.y+=e.vy*dt;if(e.y<=g+.01)land(e);
}
function openChute(e){if(e.chuteOn)return;e.chuteOn=true;if(e.chute)e.chute.visible=true}
function jumpOut(e){e.state='drop';e.vy=-2;e.ix=Pl.dx*Pl.spd*.8;e.iz=Pl.dz*Pl.spd*.8;e.chuteOn=false;if(e.mesh)e.mesh.visible=true}

function playerUpdate(e,dt){
 if(e.state==='plane'){e.x=Pl.x;e.y=Pl.y;e.z=Pl.z;if(jumpReq){jumpReq=false;jumpOut(e);msg('Tekan lagi untuk buka parasut',2.5)}return}
 if(e.state==='drop'){
  if(jumpReq){jumpReq=false;if(!e.chuteOn)openChute(e)}
  const f=mv.y,r=mv.x,mag=Math.min(1,Math.hypot(f,r)),mx=-Math.sin(e.yaw)*f+Math.cos(e.yaw)*r,mz=-Math.cos(e.yaw)*f-Math.sin(e.yaw)*r;
  const l=Math.hypot(mx,mz)||1;dropMove(e,dt,mx/l,mz/l,mag);return}
 if(e.state==='vehicle'){if(jumpReq){jumpReq=false;exitVeh(e);return}driveVeh(e,dt);return}
 // darat
 const f=mv.y,r=mv.x,g=G(e.x,e.z);
 const sp=5.4*e.spd*(e.rl>0?.92:1)*(g<.2?.6:1)*(scoped?.65:1);
 const dx=(-Math.sin(e.yaw)*f+Math.cos(e.yaw)*r)*sp*dt,dz=(-Math.cos(e.yaw)*f-Math.sin(e.yaw)*r)*sp*dt;
 moveE(e,dx,dz);gphys(e,dt,jumpReq);jumpReq=false;
 e.speed=Math.hypot(dx,dz)/dt;e.legT+=e.speed*dt;if(e.speed>1&&e.gr&&Math.floor(e.legT/2.2)!==Math.floor((e.legT-e.speed*dt)/2.2))sfx.step();
 // senjata
 const wk=e.wp[e.cur];
 if(firing&&wk&&(W[wk].auto||fireEdge)){const p=e.pitch+recoil,dx2=-Math.sin(e.yaw)*Math.cos(p),dy2=Math.sin(p),dz2=-Math.cos(e.yaw)*Math.cos(p);shoot(e,dx2,dy2,dz2)}
 fireEdge=false;
}

/* ================= AI BOT ================= */
function los(a,b){const ox=a.x,oy=a.y+1.5,oz=a.z,dx=b.x-ox,dy=b.y+1.2-oy,dz=b.z-oz,d=Math.hypot(dx,dy,dz);return obstacleDist(ox,oy,oz,dx/d,dy/d,dz/d,d-.5,.6)>d-.5}
function botWants(b,it){
 const t=it.type;
 if(W[t]){if(b.wp.includes(t))return false;if(b.wp[1]===null)return true;return RANK[t]>Math.min(RANK[b.wp[0]],RANK[b.wp[1]])}
 if(t==='ammoL')return b.res.L<60;if(t==='ammoH')return b.res.H<60&&b.wp.some(w=>w&&W[w].ammo==='H');if(t==='ammoS')return b.res.S<16&&b.wp.includes('shotgun');
 if(t==='med')return b.meds<2;if(t==='armor')return b.armor<50;if(t==='gren')return b.gren<2;if(t==='gloo')return b.gloo<2;return false;
}
function botDest(b){
 let best=null,bd=45;
 for(const it of items){if(!it.on)continue;const d=Math.hypot(it.x-b.x,it.z-b.z);if(d<bd&&botWants(b,it)){bd=d;best=it}}
 if(best){b.dest={x:best.x,z:best.z};b.destItem=best;return}
 const cx=Z.has?Z.nx:Z.cx,cz=Z.has?Z.nz:Z.cz,cr=Z.has?Z.nr:Z.r;
 const a=rnd(0,TAU);let x=b.x+Math.cos(a)*rnd(15,45),z=b.z+Math.sin(a)*rnd(15,45);
 if(Math.hypot(x-cx,z-cz)>cr*.85){const r=Math.sqrt(Math.random())*cr*.8;x=cx+Math.cos(a)*r;z=cz+Math.sin(a)*r}
 b.dest={x,z};b.destItem=null;
}
function bestWeaponSlot(b){let bs=b.cur,br=-1;for(let k=0;k<2;k++){const w=b.wp[k];if(!w)continue;const has=b.mag[k]>0||b.res[W[w].ammo]>0;const r=RANK[w]+(has?10:0);if(r>br){br=r;bs=k}}return bs}
function botUpdate(b,dt){
 const mate=b.team===player.team;
 if(mate&&player.alive&&(player.state==='plane'||player.state==='drop')){b.tx=player.x+b.ox;b.tz=player.z+b.oz}
 if(b.state==='plane'){
  b.x=Pl.x+rnd(-.1,.1);b.z=Pl.z;b.y=Pl.y;
  if(mate){if(player.state!=='plane'){if(!b.tj)b.tj=Pl.t+rnd(.3,1.5);if(Pl.t>=b.tj)jumpOut(b)}else if(Pl.t>=Pl.dur-.3)jumpOut(b)}
  else{const d=Math.hypot(b.tx-Pl.x,b.tz-Pl.z);if(Pl.t>=b.jumpAt&&(d<rnd(40,100)||Pl.t>=Pl.dur-.3)){jumpOut(b)}}
  return}
 if(b.state==='drop'){
  const dx=b.tx-b.x,dz=b.tz-b.z,d=Math.hypot(dx,dz)||1;
  dropMove(b,dt,dx/d,dz/d,d>4?1:0);
  b.mesh.position.set(b.x,b.y,b.z);b.mesh.rotation.y=b.yaw;return}
 // darat
 const g=G(b.x,b.z);
 b.think-=dt;if(b.tgtT>0)b.tgtT-=dt;
 if(b.think<=0){
  b.think=rnd(.25,.5);
  let best=null,bd=1e9;
  for(const e of ents){if(e===b||!e.alive||e.team===b.team||(e.state!=='ground'&&e.state!=='vehicle'))continue;const d=hdist(b,e);if(d<bd&&d<70&&los(b,e)){bd=d;best=e}}
  if(best){b.tgt=best;b.tgtT=2.5}else if(b.tgtT<=0)b.tgt=null;
  if(b.hp<55&&b.meds>0)useMed(b);
  const bs=bestWeaponSlot(b);if(bs!==b.cur&&!b.tgt){b.cur=bs;b.rl=0}
  if(!b.tgt&&b.mag[b.cur]<W[b.wp[b.cur]].mag&&b.res[W[b.wp[b.cur]].ammo]>0)startReload(b);
 }
 let mx=0,mz=0,sp=4.6;
 const tg=b.tgt;
 if(tg&&tg.alive&&(tg.state==='ground'||tg.state==='vehicle')){
  const dx=tg.x-b.x,dz=tg.z-b.z,d=Math.hypot(dx,dz)||1,wk=b.wp[b.cur],w=W[wk];
  const ty=Math.atan2(-dx,-dz);let dy=ty-b.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;b.yaw+=clamp(dy,-dt*5,dt*5);
  const pitchT=Math.atan2((tg.y+1.2)-(b.y+1.55),d);b.pitch=pitchT;
  const ideal=wk==='shotgun'?10:wk==='sniper'?55:wk==='smg'?18:30;
  const fwd=d>ideal+6?1:d<ideal-6?-1:0,str=Math.sin(gameT*1.3+b.sx*10)>0?1:-1;
  mx=(-Math.sin(b.yaw)*fwd+Math.cos(b.yaw)*str*.6);mz=(-Math.cos(b.yaw)*fwd-Math.sin(b.yaw)*str*.6);sp=3.6;
  if(Math.abs(dy)<.25&&d<w.range*.85){const l=Math.hypot(dx,tg.y+1.2-(b.y+1.55),dz);shoot(b,dx/l,(tg.y+1.2-(b.y+1.55))/l,dz/l)}
  if(b.gren>0&&d>10&&d<26&&b.gcool<=0&&Math.random()<dt*.4)throwGren(b,dx/d*.87,.5,dz/d*.87);
  if(b.gloo>0&&b.hp<60&&b.wcool<=0&&Math.random()<dt*.8)addGloo(b);
 }else{
  if(mate&&player.alive&&(player.state==='ground'||player.state==='vehicle')&&!b.fleeing&&Math.hypot(b.x-player.x,b.z-player.z)>(b.destItem?30:12)){b.dest={x:player.x+b.ox,z:player.z+b.oz};b.destItem=null}
  if(!b.dest||Math.hypot(b.dest.x-b.x,b.dest.z-b.z)<1.6||(b.destItem&&!b.destItem.on)){
   if(b.destItem&&b.destItem.on&&Math.hypot(b.destItem.x-b.x,b.destItem.z-b.z)<2.2)takeItem(b,b.destItem,true);
   botDest(b)}
  const outside=Math.hypot(b.x-Z.cx,b.z-Z.cz)>Z.r-6||(Z.mode==='shrink'&&Math.hypot(b.x-Z.nx,b.z-Z.nz)>Z.nr);
  if(outside&&!b.fleeing){b.fleeing=true;b.dest={x:Z.has?Z.nx:Z.cx,z:Z.has?Z.nz:Z.cz};b.destItem=null}
  if(!outside)b.fleeing=false;
  const dx=b.dest.x-b.x,dz=b.dest.z-b.z,d=Math.hypot(dx,dz)||1;
  const ty=Math.atan2(-dx,-dz);let dy=ty-b.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;b.yaw+=clamp(dy,-dt*4,dt*4);b.pitch=0;
  mx=dx/d;mz=dz/d;sp=outside?6:4.6;
 }
 // pungut item dekat
 for(const it of items){if(it.on&&Math.abs(it.x-b.x)<1.6&&Math.abs(it.z-b.z)<1.6&&botWants(b,it))takeItem(b,it,true)}
 const ox=b.x,oz=b.z;
 moveE(b,mx*sp*dt,mz*sp*dt);gphys(b,dt,false);
 const moved=Math.hypot(b.x-ox,b.z-oz)/dt;b.speed=moved;
 if((mx||mz)&&moved<sp*.3){b.stuck+=dt;if(b.stuck>.7){b.stuck=0;b.dest=null;b.tgt=null;b.yaw+=rnd(-2,2);const a=b.yaw;moveE(b,-Math.sin(a)*1.2,-Math.cos(a)*1.2)}}else b.stuck=0;
 b.legT+=moved*dt;
}

/* ================= UPDATE ================= */
function update(dt){
 gameT+=dt;if(CS)csUpdate(dt);else zoneUpdate(dt);
 if(Pl){Pl.t+=dt;Pl.x=Pl.sx+Pl.dx*Pl.spd*Pl.t;Pl.z=Pl.sz+Pl.dz*Pl.spd*Pl.t;
  if(!Pl.gone&&Pl.t>Pl.dur){Pl.gone=true;if(player.state==='plane'){jumpOut(player)}}
  planeMesh.visible=!Pl.gone||Pl.t<Pl.dur+6;planeMesh.position.set(Pl.x,Pl.y,Pl.z);planeMesh.rotation.y=Math.atan2(-Pl.dx,-Pl.dz);
  if(Pl.t>Pl.dur+6)planeMesh.visible=false}
 for(const e of ents){
  if(!e.alive)continue;
  e.cool-=dt;e.gcool-=dt;e.wcool-=dt;e.rot-=dt;
  if(e.rl>0){e.rl-=dt;if(e.rl<=0){const w=W[e.wp[e.cur]];if(w){const need=w.mag-e.mag[e.cur],tk=Math.min(need,e.res[w.ammo]);e.mag[e.cur]+=tk;e.res[w.ammo]-=tk}e.rl=0}}
  if(e.healT>0){e.healT-=dt;e.hp=Math.min(e.mh,e.hp+50/3*dt);if(e.healT<=0)e.healT=0}
  if(CS&&CS.state!=='fight'){}else e.isP?playerUpdate(e,dt):botUpdate(e,dt);
  if(e.alive&&(e.state==='ground'||e.state==='vehicle')&&Math.hypot(e.x-Z.cx,e.z-Z.cz)>Z.r){e.zt+=dt;if(e.zt>=1){e.zt=0;damage(e,Z.dmg,null,false,'zone')}}else e.zt=0;
  if(!e.isP&&e.mesh&&e.alive){
   const m=e.mesh;m.position.set(e.x,e.y,e.z);m.rotation.y=e.yaw;
   m.visible=e.state!=='plane'&&Math.hypot(e.x-player.x,e.z-player.z)<150;
   const sw=Math.sin(e.legT*1.6)*.7*Math.min(1,(e.speed||0)/3);m.userData.legL.rotation.x=sw;m.userData.legR.rotation.x=-sw;
   if(e.state==='drop'){m.userData.legL.rotation.x=m.userData.legR.rotation.x=e.chuteOn?0:.5}
  }
 }
 // pungut item untuk pemain
 hint=null;
 if(player.alive&&player.state==='ground'){
  for(const it of items){if(!it.on)continue;const dx=it.x-player.x,dz=it.z-player.z;if(dx*dx+dz*dz<5.8){
   if(W[it.type]){if(!hint||dx*dx+dz*dz<hint.d)hint={it,d:dx*dx+dz*dz}}
   else if(dx*dx+dz*dz<3.2)takeItem(player,it,false)}}
  for(const v of vehicles){if(v.drv)continue;const dx=v.x-player.x,dz=v.z-player.z,dd=dx*dx+dz*dz;if(dd<14&&(!hint||dd<hint.d))hint={veh:v,d:dd}}
 }
 for(const t of tracers){if(t.t>0){t.t-=dt;if(t.t<=0)t.m.visible=false}}
 updGrens(dt);updGloo(dt);for(const v of vehicles){v.mesh.position.set(v.x,v.y,v.z);v.mesh.rotation.y=v.h}
 if(endT>0){endT-=dt;if(endT<=0)finish()}
 for(const f of feedArr){f.t-=dt;if(f.t<=0)f.d.style.opacity=0}
 // zona visual
 zoneMesh.scale.set(Z.r,1,Z.r);zoneMesh.position.set(Z.cx,25,Z.cz);
 updateCamera(dt);
}
let hint=null;
function updateCamera(dt){
 const e=player;
 recoil=Math.max(0,recoil-dt*.06-recoil*dt*4);
 if(e.alive&&e.state==='vehicle'){const v=e.veh;camera.position.set(v.x+Math.sin(v.h)*6.5,v.y+3.4,v.z+Math.cos(v.h)*6.5);camera.lookAt(v.x,v.y+1.4,v.z)}
 else if(e.alive){
  camera.position.set(e.x,e.y+1.6,e.z);
  if(e.state==='plane')camera.position.y+=.5;
  const sh=shake;camera.rotation.set(clamp(e.pitch+recoil,-1.5,1.5)+(Math.random()-.5)*sh,e.yaw+(Math.random()-.5)*sh,0,'YXZ');
 }else{camera.position.y=Math.max(G(e.x,e.z)+.3,camera.position.y-dt*2);camera.rotation.z=lerp(camera.rotation.z,.6,dt*2)}
 shake=Math.max(0,shake-dt*.4);
 vm.position.z=lerp(vm.position.z,-.45,dt*14);
 vm.visible=e.alive&&e.state==='ground';
 const tf=scoped?(W[e.wp[e.cur]]&&W[e.wp[e.cur]].zoom?22:48):75;
 if(Math.abs(camera.fov-tf)>.1){camera.fov=lerp(camera.fov,tf,dt*12);camera.updateProjectionMatrix()}
}

/* ================= HUD ================= */
function msg(t,s){const m=$('msg');m.textContent=t;m.style.opacity=1;msgT=s||2}
function drawMini(){
 const c=mctx;c.save();c.clearRect(0,0,96,96);c.beginPath();c.arc(48,48,48,0,TAU);c.clip();c.drawImage(miniBg,0,0);
 const sc=96/440,X=x=>(x+220)*sc;
 c.strokeStyle='#ff3030';c.lineWidth=2;c.beginPath();c.arc(X(Z.cx),X(Z.cz),Z.r*sc,0,TAU);c.stroke();
 if(Z.has){c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.arc(X(Z.nx),X(Z.nz),Z.nr*sc,0,TAU);c.stroke()}
 c.fillStyle='#ff3b3b';
 for(const e of ents){if(e.isP||!e.alive||e.state==='plane')continue;const mt=e.team===player.team;if(mt||Math.hypot(e.x-player.x,e.z-player.z)<45){c.fillStyle=mt?'#4dff88':'#ff3b3b';c.beginPath();c.arc(X(e.x),X(e.z),2.2,0,TAU);c.fill()}}
 c.fillStyle='#4dd2ff';for(const v of vehicles)if(Math.hypot(v.x-player.x,v.z-player.z)<60)c.fillRect(X(v.x)-2,X(v.z)-2,4,4);
 c.fillStyle='#ffe14d';for(const it of items){if(it.on&&W[it.type]&&Math.hypot(it.x-player.x,it.z-player.z)<30)c.fillRect(X(it.x)-1,X(it.z)-1,2,2)}
 c.translate(X(player.x),X(player.z));c.rotate(-player.yaw);c.fillStyle='#4dff88';c.beginPath();c.moveTo(0,-5);c.lineTo(4,4);c.lineTo(-4,4);c.closePath();c.fill();c.restore();
}
function fmt(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function hud(dt){
 if(msgT>0){msgT-=dt;if(msgT<=0)$('msg').style.opacity=0}
 hudT-=dt;if(hudT>0)return;hudT=.1;
 const p=player,w=W[p.wp[p.cur]];
 $('tAlive').textContent=CS?'Tim '+ents.filter(x=>x.alive&&!x.team).length+' vs '+ents.filter(x=>x.alive&&x.team).length:'Hidup '+aliveCount();$('tKill').textContent='Kill '+p.kills;
 $('tZone').textContent=CS?('Ronde '+CS.round+' · '+(CS.state==='buy'?'Persiapan '+fmt(CS.timer):CS.state==='fight'?fmt(100-CS.T):'Selesai')+' · Skor '+CS.sa+'-'+CS.sb):Z.mode==='done'?'Zona terakhir':(Z.mode==='wait'?'Zona menyempit dalam ':'Zona menyempit... ')+fmt(Z.timer);
 $('hpf').style.width=Math.max(0,p.hp/p.mh*100)+'%';$('hpt').textContent=Math.ceil(Math.max(0,p.hp))+(p.healT>0?' +':'');
 $('arf').style.width=p.armor+'%';$('art').textContent='Armor '+Math.ceil(p.armor);
 $('wn').textContent=w?w.n+(p.rl>0?' (isi ulang)':''):'-';$('wa').textContent=w?p.mag[p.cur]+' / '+p.res[w.ammo]:'-';
 $('s0').className=p.cur===0?'on':'';$('s1').className=p.cur===1?'on':'';$('medn').textContent=p.meds;
 const pl=p.state!=='ground';
 $('bJump').className='b'+(p.state==='plane'?' plane':'');$('bJump').innerHTML=p.state==='plane'?'LOMPAT':p.state==='drop'?(p.chuteOn?'PARASUT':'BUKA<br>PARASUT'):p.state==='vehicle'?'TURUN':'LONCAT';
 for(const id of ['bFire','bReload','bScope','bSwap','bHeal','bGren','bGloo'])$(id).style.display=pl?'none':'flex';
 $('wbox').style.display=$('cross').style.display=pl?'none':'block';
 const h=hint&&p.alive;$('bPick').style.display=h?'flex':'none';if(h)$('bPick').textContent=hint.veh?'NAIK '+(hint.veh.type==='car'?'MOBIL':'MOTOR'):'AMBIL '+itemName(hint.it.type);
 $('hint').textContent=p.state==='vehicle'&&p.veh?Math.round(Math.abs(p.veh.sp)*3.6)+' km/j':'';
 $('grn').textContent=p.gren;$('gln').textContent=p.gloo;
 let tm='';if(S.mode>0||CS)for(const x of ents)if(!x.isP&&x.team===p.team)tm+=x.name+' '+(x.alive?Math.ceil(x.hp):'☠')+'<br>';$('team').innerHTML=tm;
 drawMini();
}

/* ================= KONTROL ================= */
function look(dx,dy){if(!player.alive)return;const k=.0042*S.sens*(camera.fov/75);player.yaw-=dx*k;player.pitch=clamp(player.pitch-dy*k,-1.4,1.4)}
function swapW(){const p=player;if(p.state!=='ground')return;const n=1-p.cur;if(!p.wp[n])return;p.cur=n;p.rl=0;vmSet();scoped=false;$('scope').classList.add('hide')}
function toggleScope(){if(player.state!=='ground')return;scoped=!scoped;const z=W[player.wp[player.cur]]&&W[player.wp[player.cur]].zoom;$('scope').classList.toggle('hide',!(scoped&&z));vm.visible=!(scoped&&z)}
function doPick(){if(!hint)return;if(hint.veh){enterVeh(player,hint.veh);return}if(hint.it.on)takeItem(player,hint.it,true)}
function btnDown(b){
 switch(b){
  case 'fire':firing=true;fireEdge=true;break;
  case 'jump':jumpReq=true;break;
  case 'reload':startReload(player);break;
  case 'swap':swapW();break;
  case 'scope':toggleScope();break;
  case 'heal':useMed(player);break;
  case 'gloo':addGloo(player);break;
  case 'gren':if(player.state==='ground'&&player.alive){const pp=player.pitch+.3,gx=-Math.sin(player.yaw)*Math.cos(pp),gy=Math.sin(pp),gz=-Math.cos(player.yaw)*Math.cos(pp);throwGren(player,gx,gy,gz)}break;
  case 'pick':doPick();break;
  case 'pause':if(state==='playing'){setState('paused')}break;
 }
}
const ts=new Map();
function joyShow(x,y){const j=$('joy');j.style.left=x+'px';j.style.top=y+'px';j.classList.remove('hide');$('knob').style.transform='translate(0,0)'}
function syncTouch(e){
 const live=new Set();for(const t of e.touches)live.add(t.identifier);
 for(const id of [...ts.keys()])if(!live.has(id))ts.delete(id);
 let f=false,m=false;for(const o of ts.values()){if(o.role==='fire')f=true;if(o.role==='move')m=true}
 firing=f;if(!m){mv.x=mv.y=0;$('joy').classList.add('hide')}
}
addEventListener('touchstart',e=>{
 if(state!=='playing'||(e.target.closest&&e.target.closest('#buy')))return;e.preventDefault();
 for(const t of e.changedTouches){
  const b=t.target.closest&&t.target.closest('[data-b]');const o={sx:t.clientX,sy:t.clientY,lx:t.clientX,ly:t.clientY,role:''};
  if(b){o.role=b.dataset.b;btnDown(o.role)}
  else if(t.clientX<innerWidth*.42){o.role='move';joyShow(t.clientX,t.clientY)}else o.role='look';
  ts.set(t.identifier,o);
 }
 syncTouch(e);
},{passive:false});
addEventListener('touchmove',e=>{
 if(state!=='playing'||(e.target.closest&&e.target.closest('#buy')))return;e.preventDefault();
 for(const t of e.changedTouches){const o=ts.get(t.identifier);if(!o)continue;
  if(o.role==='move'){let dx=t.clientX-o.sx,dy=t.clientY-o.sy;const l=Math.hypot(dx,dy),m=Math.min(l,50);if(l>0){dx=dx/l*m;dy=dy/l*m}
   mv.x=dx/50;mv.y=-dy/50;$('knob').style.transform='translate('+dx+'px,'+dy+'px)'}
  else if(o.role==='look'||o.role==='fire'){look(t.clientX-o.lx,t.clientY-o.ly)}
  o.lx=t.clientX;o.ly=t.clientY}
},{passive:false});
function tEnd(e){for(const t of e.changedTouches)ts.delete(t.identifier);syncTouch(e)}
addEventListener('touchend',tEnd);addEventListener('touchcancel',tEnd);
// keyboard/mouse (opsional, untuk uji di PC)
const keys={};
addEventListener('keydown',e=>{keys[e.code]=1;if(state!=='playing')return;if(e.code==='Space')jumpReq=true;if(e.code==='KeyR')btnDown('reload');if(e.code==='KeyE')btnDown('pick');if(e.code==='KeyQ')btnDown('swap');if(e.code==='KeyF')btnDown('heal');if(e.code==='KeyZ')btnDown('scope');if(e.code==='KeyG')btnDown('gren');if(e.code==='KeyV')btnDown('gloo')});
addEventListener('keyup',e=>{keys[e.code]=0});
function keyMove(){if(state!=='playing'||ts.size)return;mv.x=(keys.KeyD?1:0)-(keys.KeyA?1:0);mv.y=(keys.KeyW?1:0)-(keys.KeyS?1:0)}
cv.addEventListener('mousedown',e=>{if(state==='playing'){if(document.pointerLockElement!==cv)cv.requestPointerLock&&cv.requestPointerLock();firing=true;fireEdge=true}});
addEventListener('mouseup',()=>{if(!ts.size)firing=false});
addEventListener('mousemove',e=>{if(state==='playing'&&document.pointerLockElement===cv)look(e.movementX,e.movementY)});

/* ================= STATE & MENU ================= */
function setState(s){
 state=s;
 for(const id of ['menu','settings','how','pause','over','buy'])$(id).classList.add('hide');if(s==='playing'&&CS&&CS.state==='buy')$('buy').classList.remove('hide');
 $('hud').classList.toggle('hide',!(s==='playing'||s==='paused'||s==='over'));
 if(s==='menu')$('menu').classList.remove('hide');
 if(s==='paused')$('pause').classList.remove('hide');
 if(s==='over')$('over').classList.remove('hide');
 if(s!=='playing'){mv.x=mv.y=0;firing=false;ts.clear();$('joy').classList.add('hide')}
 if(s==='menu')refreshStats();
}
function refreshStats(){$('bMode').textContent='Tim: '+['Solo','Duo','Skuad'][S.mode];$('bMode').style.display=S.gm===2?'none':'inline-block';$('bGM').textContent=['Battle Royale','BR Rank','CS Rank'][S.gm];$('rk').innerHTML='BR Rank: <b>'+tierName(S.brPts)+'</b><br>CS Rank: <b>'+tierName(S.csPts)+'</b>';$('stats').textContent='Main: '+S.games+'  ·  Menang: '+S.wins+'  ·  Total kill: '+S.kills+'  ·  Kill terbanyak: '+S.best}
function tierName(p){const i=Math.floor(p/100);if(i>=18)return 'Grandmaster ('+p+' poin)';return ['Perunggu','Perak','Emas','Platinum','Berlian','Heroik'][Math.floor(i/3)]+' '+['I','II','III'][i%3]+' ('+(p%100)+'/100)'}
function finish(){
 if(state!=='playing')return;
 let win,line='',rankTxt='';
 if(CS){win=CS.sa>CS.sb;const d=win?30+Math.min(player.kills,10)*2:-(12+Math.floor(S.csPts/300)*2)+Math.min(player.kills,5)*2;
  S.csPts=Math.max(0,S.csPts+d);line='<br>Poin CS Rank: <b>'+(d>=0?'+':'')+d+'</b><br>Peringkat: <b>'+tierName(S.csPts)+'</b>';rankTxt='Skor ronde: <b>'+CS.sa+' - '+CS.sb+'</b>'}
 else{win=player.alive&&aliveTeams()===1;rankTxt='Peringkat: <b>#'+(win?1:rankRes)+'</b> dari '+(NBOT+1)+' pemain';
  if(S.gm===1){const r=win?1:rankRes,t=Math.floor(S.brPts/300);let d=r===1?55:r===2?40:r===3?30:r<=5?20:r<=8?8:r<=12?-5:-15;if(d<0)d-=t*2;d+=Math.min(player.kills,10)*3;
   S.brPts=Math.max(0,S.brPts+d);line='<br>Poin BR Rank: <b>'+(d>=0?'+':'')+d+'</b><br>Peringkat: <b>'+tierName(S.brPts)+'</b>'}}
 S.games++;if(win)S.wins++;S.best=Math.max(S.best,player.kills);save();
 if(win)sfx.win();
 $('ovT').textContent=win?(CS?'🏆 MENANG CS!':'🏆 JUARA RIMBA!'):(CS?'Kalah CS':'Kamu tersingkir');
 $('ovS').innerHTML=rankTxt+'<br>Kill: <b>'+player.kills+'</b><br>Bertahan: <b>'+fmt(gameT)+'</b>'+line;
 $('buy').classList.add('hide');
 setState('over');
}
function sync(){
 $('stMusic').textContent=S.music?'Hidup':'Mati';$('stSfx').textContent=S.sfx?'Hidup':'Mati';$('stSens').value=S.sens;$('stQ').textContent=['Rendah','Sedang','Tinggi'][S.q];
}
const on=(id,fn)=>$(id).addEventListener('click',()=>{audioInit();fn()});
on('chPrev',()=>{S.ch=(S.ch+CH.length-1)%CH.length;save();showPreview()});
on('chNext',()=>{S.ch=(S.ch+1)%CH.length;save();showPreview()});
on('bPlay',startMatch);
on('bSet',()=>{sync();$('settings').classList.remove('hide')});
on('stBack',()=>{$('settings').classList.add('hide');save()});
on('stMusic',()=>{S.music=!S.music;sync()});on('stSfx',()=>{S.sfx=!S.sfx;sync()});on('stQ',()=>{S.q=(S.q+1)%3;applyQ();sync()});
$('stSens').addEventListener('input',e=>{S.sens=+e.target.value});
on('bMode',()=>{S.mode=(S.mode+1)%3;save();refreshStats()});
on('bGM',()=>{S.gm=(S.gm+1)%3;save();refreshStats()});
$('buyList').addEventListener('click',e=>{const k=e.target.dataset&&e.target.dataset.buy;if(k&&CS)buyItem(player,k)});
on('bReady',()=>{if(CS)CS.ready=true});
on('bHow',()=>$('how').classList.remove('hide'));on('howBack',()=>$('how').classList.add('hide'));
on('pResume',()=>setState('playing'));on('pQuit',()=>{setState('menu')});
on('ovAgain',startMatch);on('ovMenu',()=>setState('menu'));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='playing')setState('paused')});

/* ================= LOOP ================= */
let last=performance.now(),tAll=0;
function frame(now){
 requestAnimationFrame(frame);
 const dt=Math.min(.05,(now-last)/1000);last=now;tAll+=dt;
 if(state==='menu'){if(prevChar)prevChar.rotation.y+=dt*.8;renderer.render(menuScene,menuCam);return}
 if(state==='playing'){if(firing&&!ts.size&&document.pointerLockElement!==cv)firing=false;keyMove();update(dt);hud(dt)}
 updateItems(tAll);
 renderer.render(scene,camera);
}
applyQ();showPreview();setState('menu');refreshStats();
// siapkan pemain dummy supaya vol()/hud tidak error sebelum main
player=newEnt('Kamu',true);
requestAnimationFrame(frame);
