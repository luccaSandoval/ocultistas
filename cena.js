/* Sala 3D dos Ocultistas. Usa window.OC (definido em index.html) e three.js r160.
   Sem WebGL ou sem three.js, a página continua com os desenhos 2D. */
{
const T=window.THREE,OC=window.OC,caixa=document.getElementById('cena');
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;

function cria(){
const R=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.25;
R.domElement.id='tela3d';R.domElement.setAttribute('aria-hidden','true');
const S=new T.Scene();S.background=new T.Color('#160c12');S.fog=new T.Fog('#160c12',12,34);
const cam=new T.PerspectiveCamera(38,1,.1,80);

/* ---------- ajudas ---------- */
const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI;
const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.78,...o});
const luz=(c,k=1.6)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:k,roughness:.4});
const OURO=mat('#d9ad5b',{metalness:.65,roughness:.35}),MADEIRA=mat('#5d3524'),ESCURA=mat('#38201a'),PEDRA=mat('#5a4850'),OSSO=mat('#d8c39a');
const vidro=c=>new T.MeshStandardMaterial({color:c,transparent:true,opacity:.28,roughness:.08,metalness:.1,side:T.DoubleSide,depthWrite:false});
const M=(g,m,x=0,y=0,z=0,pai)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!m.transparent;o.receiveShadow=true;pai?.add(o);return o};
const G=(x=0,y=0,z=0,pai=S)=>{const g=new T.Group();g.position.set(x,y,z);pai.add(g);return g};
const torno=(pts,seg=32,ini=0,arco=PI*2)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg,ini,arco);
const esf=(r,a=24,b=18)=>new T.SphereGeometry(r,a,b),cil=(a,b,h,s=24,ab=false)=>new T.CylinderGeometry(a,b,h,s,1,ab),cx=(a,b,c)=>new T.BoxGeometry(a,b,c),rosca=(r,t,s=32)=>new T.TorusGeometry(r,t,10,s);
const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
let sem=11;const rnd=()=>(sem=sem*16807%2147483647)/2147483647;
const amort=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const giro=(a,b,k,dt)=>{let d=(b-a)%(PI*2);if(d>PI)d-=PI*2;if(d<-PI)d+=PI*2;return a+d*(1-Math.exp(-k*dt))};

const BRILHO=tela(64,64,c=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64)});
const halo=(c,s,o,x,y,z,pai)=>{const p=new T.Sprite(new T.SpriteMaterial({map:BRILHO,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false}));p.scale.setScalar(s);p.position.set(x,y,z);pai.add(p);return p};

/* ---------- sala ---------- */
const piso=tela(512,512,(c)=>{c.fillStyle='#221419';c.fillRect(0,0,512,512);for(let y=0;y<4;y++)for(let x=-1;x<4;x++){const v=58+rnd()*18|0;c.fillStyle=`rgb(${v+14},${v-6},${v})`;c.beginPath();c.roundRect(x*128+(y%2)*64+3,y*128+3,122,122,9);c.fill()}});
piso.wrapS=piso.wrapT=T.RepeatWrapping;piso.repeat.set(9,9);
const chao=M(new T.PlaneGeometry(40,40),new T.MeshStandardMaterial({map:piso,roughness:.85}),0,0,6,S);chao.rotation.x=-PI/2;chao.castShadow=false;
const parT=tela(512,512,c=>{c.fillStyle='#1e1218';c.fillRect(0,0,512,512);for(let y=0;y<8;y++)for(let x=-1;x<4;x++){const v=40+rnd()*13|0;c.fillStyle=`rgb(${v+10},${v-5},${v+1})`;c.fillRect(x*128+(y%2)*64+2,y*64+2,124,60)}});
parT.wrapS=parT.wrapT=T.RepeatWrapping;parT.repeat.set(5,4);
const pm=new T.MeshStandardMaterial({map:parT,roughness:.95});
M(new T.PlaneGeometry(20,13),pm,0,6.5,-4,S);
for(const l of[-1,1]){const p=M(new T.PlaneGeometry(22,13),pm,l*6.8,6.5,6,S);p.rotation.y=-l*PI/2}
{ // estantes e livros
 const tab=[],liv=[],cores=['#7d3335','#553a63','#3c6148','#966538','#673046','#465074','#86522f'].map(c=>new T.Color(c));
 const estante=(x0,y0,larg,n,onde)=>{
  for(let i=0;i<=n;i++)tab.push([onde,x0+larg/2,y0+i*.62,larg+.1,.06,.46]);
  for(const l of[0,1])tab.push([onde,x0+l*larg,y0+n*.31,.08,n*.62+.06,.48]);
  for(let i=0;i<n;i++)for(let x=x0+.07;x<x0+larg-.14;){if(rnd()<.07){x+=.16+rnd()*.2;continue}const w=.055+rnd()*.07,h=.36+rnd()*.17;liv.push([onde,x+w/2,y0+i*.62+.03+h/2,w*.94,h,.3+rnd()*.06,rnd()<.08?.14:0]);x+=w}};
 for(const x of[-6.6,-4.4,-2.2,0,2.2,4.4])estante(x,.1,2.12,5,'f');
 for(const x of[-6.6,4.4])estante(x,3.6,2.12,5,'f');
 for(const l of['e','d'])for(const x of[-3.6,-1.4,.8,3])estante(x,.1,2.12,8,l);
 const poe=(lista,m)=>{const im=new T.InstancedMesh(cx(1,1,1),m,lista.length),o=new T.Object3D();lista.forEach((p,i)=>{const[on,x,y,w,h,d,r=0]=p;if(on==='f'){o.position.set(x,y,-3.72);o.rotation.set(0,0,r)}else{const s=on==='e'?-1:1;o.position.set(s*6.5,y,x);o.rotation.set(0,PI/2,r)}o.scale.set(w,h,d);o.updateMatrix();im.setMatrixAt(i,o.matrix);if(m===ML)im.setColorAt(i,cores[rnd()*7|0])});im.receiveShadow=true;S.add(im)};
 const ML=mat('#ffffff');poe(tab,MADEIRA);poe(liv,ML);
}
const chamas=[];
const vela=(x,y,z,h,pai)=>{M(cil(.045,.05,h,12),mat('#eadfc2',{emissive:'#6b4420',emissiveIntensity:.5}),x,y+h/2,z,pai);const f=M(esf(.035,10,8),new T.MeshBasicMaterial({color:'#ffdf9a'}),x,y+h+.06,z,pai);f.scale.y=1.9;f.castShadow=false;const b=halo('#ff9d45',.75,.55,x,y+h+.07,z,pai);chamas.push([f,b,rnd()*9])};
{ // lustre
 const l=G(0,7.3,0);const a=M(rosca(1.15,.045,40),OURO,0,0,0,l);a.rotation.x=PI/2;M(cil(.02,.02,5,6),OURO,0,2.9,0,l);
 for(let i=0;i<8;i++){const g=i*PI/4;vela(Math.cos(g)*1.15,.03,Math.sin(g)*1.15,.2,l);if(i%2){const c=M(cil(.012,.012,1.28,6),OURO,Math.cos(g)*.57,.28,Math.sin(g)*.57,l);c.lookAt(l.localToWorld(V(0,.6,0)));c.rotateX(PI/2)}}
}
S.add(new T.HemisphereLight('#cfb2d8','#3c2018',.85));
const sol=new T.SpotLight('#ffd6a0',330,30,.72,.7,1.9);sol.position.set(1.5,9.5,7);sol.target.position.set(0,1,-.5);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);sol.shadow.bias=-.0006;sol.shadow.normalBias=.03;S.add(sol,sol.target);
const pl=(c,i,x,y,z,d=7)=>{const p=new T.PointLight(c,i,d,2);p.position.set(x,y,z);S.add(p);return p};
const luzVela=pl('#ff9d4a',16,0,6,1.5,12),luzA=pl('#9a6cff',4,-1.95,1.9,1.9),luzQ=pl('#6fe267',4,1.95,1.9,1.9),luzZ=pl('#5fb0ff',4,0,2,-.1);

/* círculos mágicos sob cada posto */
const circ=tela(512,512,c=>{c.strokeStyle=c.fillStyle='#fff';c.translate(256,256);for(const[r,w]of[[245,5],[205,3],[110,3]]){c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,7);c.stroke()}c.lineWidth=3;for(const a0 of[0,PI/3]){c.beginPath();for(let i=0;i<3;i++){const a=a0+i*PI*2/3;c[i?'lineTo':'moveTo'](Math.cos(a)*205,Math.sin(a)*205)}c.closePath();c.stroke()}for(let i=0;i<24;i++){c.save();c.rotate(i*PI/12);c.translate(0,-225);c.beginPath();if(i%3==0)c.arc(0,0,7,0,7);else if(i%3==1){c.moveTo(-6,8);c.lineTo(0,-8);c.lineTo(6,8)}else{c.moveTo(0,-9);c.lineTo(0,9);c.moveTo(-6,0);c.lineTo(6,0)}c.stroke();c.restore()}});
const circulo=(c,x,z)=>{const m=new T.Mesh(new T.PlaneGeometry(3.5,3.5),new T.MeshBasicMaterial({map:circ,color:c,transparent:true,opacity:.3,blending:T.AdditiveBlending,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(x,.015,z);S.add(m);return m};

/* ---------- peças ---------- */
const simb=['M-60 0Q0-70 60 0Q0 70-60 0ZM0-24A24 24 0 1 0 1-24Z','M30-70A70 70 0 1 0 30 70A92 92 0 0 1 30-70Z','M0-80 22-22 80 0 22 22 0 80-22 22-80 0-22-22Z'];
const cartaT=simb.map((d,i)=>tela(200,310,c=>{c.fillStyle='#efe0bd';c.beginPath();c.roundRect(0,0,200,310,18);c.fill();c.fillStyle='#432a70';c.fillRect(16,16,168,278);c.strokeStyle=c.fillStyle='#e2b862';c.lineWidth=5;c.strokeRect(24,24,152,262);c.translate(100,155);const p=new Path2D(d);i?c.fill(p):(c.lineWidth=8,c.stroke(p))}));
const carta=(i,s=1)=>{const m=new T.Mesh(new T.PlaneGeometry(.26*s,.4*s),new T.MeshStandardMaterial({map:cartaT[i%3],emissiveMap:cartaT[i%3],emissive:'#fff',emissiveIntensity:.3,side:T.DoubleSide,roughness:.6}));m.castShadow=true;return m};
const frasco=(cor,s=1)=>{const g=new T.Group();M(torno([[0,0],[.19,0],[.21,.04],[.065,.29],[.065,.42],[.085,.43]]),vidro('#d7f5dc'),0,0,0,g);const l=M(torno([[0,.015],[.175,.015],[.19,.045],[.12,.17],[0,.17]]),luz(cor,.45),0,0,0,g);l.castShadow=false;M(rosca(.07,.014,20),OURO,0,.43,0,g).rotation.x=PI/2;g.scale.setScalar(s);g.liq=l;return g};
const braco=(m,mao,lado,y,pai)=>{const b=G(lado*.34,y,0,pai);M(cil(.1,.19,.6,18),m,0,-.3,0,b);M(rosca(.185,.018,24),OURO,0,-.6,0,b).rotation.x=PI/2;M(esf(.088,14,12),mao,0,-.67,.01,b);return b};

/* ---------- Arcano ---------- */
const A={k:'arcano',g:G(-1.95,0,0),casa:V(-1.95,0,0),pts:[[V(-2.75,0,-2.75),PI],[V(-1.5,0,-1.1),.7],[V(-3.4,0,-.9),-.9]],yaw:0,lift:0};
{
 const g=A.c=G(0,0,0,A.g),rx=mat('#48307d'),rc=mat('#5f41a0'),es=mat('#24163f');
 M(torno([[.7,.02],[.64,.25],[.5,.8],[.4,1.3],[.2,1.64]],40),rx,0,0,0,g);
 M(rosca(.695,.03,48),OURO,0,.05,0,g).rotation.x=PI/2;
 M(torno([[.715,.03],[.655,.25],[.515,.8],[.415,1.3]],12,-.36,.72),es,0,0,0,g);
 for(const l of[-1,1])M(new T.TubeGeometry(new T.CatmullRomCurve3([[.72,.04],[.66,.25],[.52,.8],[.425,1.3]].map(([r,y])=>V(r*Math.sin(l*.36),y,r*Math.cos(l*.36)))),16,.016,6),OURO,0,0,0,g);
 M(torno([[.55,1.02],[.53,1.1],[.43,1.42],[.24,1.68]],40),rc,0,0,0,g);M(rosca(.55,.02,48),OURO,0,1.03,0,g).rotation.x=PI/2;
 M(esf(.085),OURO,0,1.38,.46,g);M(esf(.052),luz('#a678ff',2),0,1.38,.515,g);
 const h=A.cab=G(0,1.95,0,g);
 M(esf(.42,32,24),rc,0,0,0,h).scale.set(1,1.2,1.05);const po=M(new T.ConeGeometry(.25,.5,24),rc,0,.5,-.13,h);po.rotation.x=-.5;
 M(esf(.3,28,20),new T.MeshBasicMaterial({color:'#0b0610'}),0,-.02,.2,h).scale.set(.87,1.17,.93);
 M(rosca(.275,.026,44),OURO,0,-.02,.33,h).scale.set(.95,1.25,1);
 A.olhos=[-1,1].map(l=>{const o=M(esf(.056,16,10),luz('#b78cff',1.7),l*.105,.03,.465,h);o.scale.set(1.15,.5,.5);o.rotation.z=l*.3;o.castShadow=false;return o});
 for(const l of[-1,1])halo('#a678ff',.26,.45,l*.105,.03,.52,h);
 const pele=mat('#c9a88e');A.d=braco(rc,pele,-1,1.46,g);A.e=braco(rc,pele,1,1.46,g);
 A.orb=G(0,1.35,0,g);A.cartas=[0,1,2].map(i=>{const c=carta(i);A.orb.add(c);return c});A.ang=0;A.raio=.95;
}
{ // mesa do Arcano
 const m=G(-1.95,0,1.12);M(torno([[.74,.02],[.66,.4],[.72,.84],[.74,.88],[0,.88]],48),mat('#4a2348'),0,0,0,m);M(rosca(.73,.02,48),OURO,0,.87,0,m).rotation.x=PI/2;M(rosca(.735,.02,48),OURO,0,.05,0,m).rotation.x=PI/2;
 const l=A.livro=G(0,.9,.12,m);const pg=mat('#efe0bd');M(cx(.66,.03,.44),mat('#5c2630'),0,.005,0,l);for(const s of[-1,1]){const p=M(cx(.3,.035,.4),pg,s*.155,.03,0,l);p.rotation.z=s*.06}
 A.folha=G(0,.055,0,l);const f=M(new T.PlaneGeometry(.29,.38),new T.MeshStandardMaterial({color:'#fff3d4',side:T.DoubleSide}),.15,0,0,A.folha);f.rotation.x=-PI/2;
 for(let i=0;i<3;i++){const c=carta(i,.62);c.rotation.set(-PI/2,0,(i-1)*.3);c.position.set(-.5+i*.08,.89+i*.004,.32-i*.17);m.add(c)}
 vela(.5,.88,-.12,.26,m);vela(.58,.88,.08,.15,m);
}
/* ---------- Alquimista ---------- */
const Q={k:'alquimista',g:G(1.95,0,0),casa:V(1.95,0,0),pts:[[V(1.6,0,-2.75),PI],[V(2.3,0,-1.1),1.45],[V(1.5,0,-.9),-.6]],yaw:0,lift:0};
{
 const g=Q.c=G(0,0,0,Q.g),co=mat('#2f4f3a'),cl=mat('#3d6549'),av=mat('#8a5431'),bo=mat('#2a1a14');
 Q.pes=[-1,1].map(l=>{const p=G(l*.17,.3,0,g);M(cil(.09,.1,.3,14),bo,0,-.13,0,p);const b=M(esf(.12,16,10),bo,0,-.23,.07,p);b.scale.set(.85,.6,1.5);return p});
 M(torno([[.6,.17],[.54,.4],[.42,.95],[.4,1.3],[.2,1.6]],40),co,0,0,0,g);M(rosca(.595,.018,44),OURO,0,.18,0,g).rotation.x=PI/2;
 M(torno([[.6,.3],[.558,.42],[.44,.95],[.42,1.28]],16,-.62,1.24),av,0,0,0,g);
 const b=M(cx(.3,.2,.04),mat('#6b3d22'),0,.72,.5,g);b.rotation.x=-.2;const f=M(cx(.32,.025,.05),OURO,0,.82,.485,g);f.rotation.x=-.2;
 M(torno([[.46,1.16],[.43,1.3],[.23,1.64]],40),cl,0,0,0,g);
 const h=Q.cab=G(0,1.84,0,g);M(esf(.34,28,20),mat('#1e2c24'),0,-.01,-.04,h).scale.set(1,1.1,1);M(esf(.27,28,20),OSSO,0,-.02,.13,h).scale.set(1,1.1,.95);
 const bi=M(new T.ConeGeometry(.14,.74,24),OSSO,0,-.22,.57,h);bi.rotation.x=PI/2+.48;for(let i=0;i<3;i++){const c=M(cx(.11-i*.02,.012,.012),ESCURA,0,-.045-i*.075,.47+i*.14,h);c.rotation.set(.4,0,.25)}
 Q.olhos=[-1,1].map(l=>{const o=G(l*.125,.05,.345,h);o.rotation.y=l*.22;M(rosca(.095,.024,28),OURO,0,0,0,o);const e=M(esf(.083,20,12),luz('#63d957',.75),0,0,-.01,o);e.scale.z=.45;e.castShadow=false;return e});
 for(const l of[-1,1])halo('#7de874',.34,.22,l*.125,.05,.4,h);
 const ch=G(0,.25,-.01,h);ch.rotation.x=-.07;M(cil(.6,.6,.035,44),mat('#1c2a22'),0,0,0,ch);M(cil(.27,.335,.4,32),mat('#26382d'),0,.2,0,ch);M(cil(.327,.342,.085,32),OURO,0,.06,0,ch);
 const lu=mat('#8a5431');Q.d=braco(cl,lu,-1,1.42,g);Q.e=braco(cl,lu,1,1.42,g);
 Q.fr=frasco('#3fbf38',.95);const s=G(0,-.7,.05,Q.e);Q.sup=s;Q.fr.position.y=-.22;s.add(Q.fr);
}
const bolhas=[];
{ // bancada e caldeirão
 const m=G(1.95,0,1.12);M(cx(1.75,.09,.72),MADEIRA,0,.84,0,m);for(const x of[-.78,.78])for(const z of[-.28,.28])M(cx(.1,.8,.1),ESCURA,x,.4,z,m);M(cx(1.6,.05,.55),ESCURA,0,.25,0,m);
 for(let i=0;i<5;i++){const c=['#b5533d','#5d7fb0','#c99a3e','#8f5aa8','#5fae5a'][i];M(cil(.075,.085,.24,16),mat(c,{roughness:.25}),-.56+i*.28,.4,.08,m);M(cil(.03,.04,.09,12),OURO,-.56+i*.28,.56,.08,m)}
 Q.tripe=G(-.48,.89,.02,m);const an=M(rosca(.15,.018,24),OURO,0,.2,0,Q.tripe);an.rotation.x=PI/2;for(let i=0;i<3;i++){const a=i*2.1;const p=M(cil(.013,.013,.22,6),OURO,Math.cos(a)*.16,.1,Math.sin(a)*.16,Q.tripe)}
 const fg=M(new T.ConeGeometry(.05,.15,12),new T.MeshBasicMaterial({color:'#ffb75a'}),0,.09,0,Q.tripe);fg.castShadow=false;const hb=halo('#ff8a3a',.5,.6,0,.1,.05,Q.tripe);chamas.push([fg,hb,3]);
 Q.gr=frasco('#3fbf38',1.1);Q.gr.position.y=.21;Q.tripe.add(Q.gr);
 M(cx(.46,.04,.1),MADEIRA,.45,1.05,-.1,m);for(const x of[.24,.66])M(cx(.03,.2,.1),MADEIRA,x,.97,-.1,m);
 ['#e0644f','#6aa5ea','#f0c14d'].forEach((c,i)=>{const x=.32+i*.13;M(cil(.035,.035,.28,12,true),vidro('#fff'),x,1.04,-.1,m);M(cil(.03,.03,.14,12),luz(c,.7),x,.98,-.1,m)});
 M(torno([[0,0],[.1,0],[.15,.14],[.13,.14],[.09,.03],[0,.03]]),PEDRA,.1,.885,.18,m);const pi=M(cil(.02,.035,.26,10),OSSO,.14,1.02,.18,m);pi.rotation.z=-.5;
 vela(.76,.885,.16,.2,m);
 const k=Q.cald=G(3.2,0,-1.15);M(torno([[0,.14],[.3,.16],[.5,.4],[.48,.7],[.4,.82],[.46,.88],[.4,.88],[.36,.8]],36),mat('#2c2730',{metalness:.5,roughness:.5}),0,0,0,k);const li=M(cil(.385,.385,.02,30),luz('#3fae38',.5),0,.76,0,k);li.castShadow=false;for(let i=0;i<3;i++)M(cil(.04,.05,.22,8),ESCURA,Math.cos(i*2.1)*.3,.1,Math.sin(i*2.1)*.3,k);
 const fo=halo('#ff7a2c',1.1,.5,0,.1,.2,k);chamas.push([fo,fo,5]);
 for(let i=0;i<7;i++){const b=M(esf(.05,10,8),luz('#58cc4e',.5),0,.78,0,k);b.castShadow=false;bolhas.push([b,rnd()*2*PI,rnd()*.28,rnd()])}
}
const circA=circulo('#a678ff',-1.95,.55),circQ=circulo('#6fe267',1.95,.55),circZ=circulo('#5fb0ff',0,-1.15);

/* ---------- Vidente ---------- */
const Z={k:'vidente',g:G(0,0,-1.75),casa:V(0,0,-1.75),pts:[[V(0,0,-2.85),PI],[V(-.75,0,-2.45),-.5],[V(.6,0,-2.5),.5]],yaw:0,lift:0};
{
 const g=Z.c=G(0,0,0,Z.g),az=mat('#2f5f96'),cl=mat('#4079b8'),pele=mat('#d3ab8f'),prata=mat('#dbe6f0',{metalness:.5,roughness:.35});
 M(torno([[.72,.02],[.6,.3],[.44,.85],[.36,1.3],[.2,1.6]],40),az,0,0,0,g);M(rosca(.715,.028,48),prata,0,.05,0,g).rotation.x=PI/2;
 M(torno([[.735,.03],[.612,.3],[.452,.85],[.374,1.3]],14,-.3,.6),mat('#1b3558'),0,0,0,g);
 const ci=M(rosca(.425,.03,40),OURO,0,.95,0,g);ci.rotation.x=PI/2;
 M(torno([[.62,.92],[.53,1.15],[.42,1.42],[.22,1.66]],40),cl,0,0,0,g);M(rosca(.62,.016,48),prata,0,.93,0,g).rotation.x=PI/2;
 const h=Z.cab=G(0,1.9,0,g);M(esf(.265,28,22),pele,0,0,.06,h).scale.set(1,1.2,1);const na=M(new T.ConeGeometry(.035,.1,12),pele,0,-.05,.33,h);na.rotation.x=.25;const bo=M(esf(.05,14,10),mat('#a35a62'),0,-.15,.29,h);bo.scale.set(1,.35,.4);
 /* cabelo: topo da cabeça e mechas onduladas caindo sobre os ombros */
 const ca=mat('#5a2d22',{roughness:.5}),cb=mat('#74402c',{roughness:.5});
 M(new T.SphereGeometry(.285,32,16,0,PI*2,0,1.02),ca,0,.012,.05,h).scale.set(1.02,1.2,1.04);
 M(torno([[.3,-.5],[.315,-.2],[.31,.1],[.25,.28]],30,.95,PI*2-1.9),new T.MeshStandardMaterial({color:'#5a2d22',roughness:.5,side:T.DoubleSide}),0,0,.02,h);
 const mecha=(pts,r,m)=>{const n=26,k=8,g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,k),c=g.parameters.path,p=g.attributes.position;
  for(let i=0;i<=n;i++){const o=c.getPointAt(i/n),f=i<n*.6?1:Math.max(.06,1-((i/n-.6)/.4)**1.6);for(let j=0;j<=k;j++){const q=i*(k+1)+j;p.setXYZ(q,o.x+(p.getX(q)-o.x)*f,o.y+(p.getY(q)-o.y)*f,o.z+(p.getZ(q)-o.z)*f)}}
  g.computeVertexNormals();M(g,m,0,0,0,h)};
 for(const l of[-1,1]){
  mecha([[l*.05,.31,.2],[l*.2,.2,.25],[l*.265,0,.25],[l*.27,-.25,.32],[l*.215,-.5,.46],[l*.27,-.75,.55],[l*.215,-.98,.6]],.062,ca);
  mecha([[l*.1,.3,.16],[l*.25,.16,.2],[l*.3,-.06,.2],[l*.32,-.3,.3],[l*.3,-.52,.42],[l*.35,-.74,.5],[l*.3,-.9,.56]],.06,cb);
  mecha([[l*.04,.3,.215],[l*.17,.2,.275],[l*.235,.03,.28],[l*.235,-.2,.32],[l*.26,-.42,.44],[l*.205,-.64,.53],[l*.245,-.84,.59]],.036,cb)}
 /* véu: aberto na frente, caindo pelas costas */
 const ve=new T.MeshStandardMaterial({color:'#4b8bd0',roughness:.7,side:T.DoubleSide});M(torno([[.62,-.85],[.46,-.45],[.36,-.15],[.35,.12],[.27,.34],[.12,.46],[0,.49]],36,.78,PI*2-1.56),ve,0,0,0,h);
 const ar=M(rosca(.335,.02,40),OURO,0,.17,.01,h);ar.rotation.x=PI/2-.12;M(new T.OctahedronGeometry(.05),luz('#84c1ff',1.4),0,.17,.35,h).scale.y=1.6;
 M(cil(.283,.283,.13,36,true),new T.MeshStandardMaterial({color:'#eef4fa',roughness:.8,side:T.DoubleSide}),0,.04,.06,h);
 Z.olhos=[];Z.visao=M(new T.PlaneGeometry(.27,.12),new T.MeshBasicMaterial({map:tela(256,112,c=>{c.strokeStyle=c.fillStyle='#fff';c.lineWidth=9;c.beginPath();c.moveTo(12,56);c.quadraticCurveTo(128,-34,244,56);c.quadraticCurveTo(128,146,12,56);c.stroke();c.beginPath();c.arc(128,56,20,0,7);c.fill()}),color:'#3d8fe0',transparent:true,depthWrite:false}),0,.04,.352,h);Z.visao.castShadow=false;
 Z.d=braco(cl,pele,-1,1.42,g);Z.e=braco(cl,pele,1,1.42,g);
 Z.estrelas=Array.from({length:14},()=>halo('#a9d5ff',.16,0,0,0,0,g));
}
{ // pedestal e bola de cristal
 const p=G(0,0,-.75);M(torno([[.46,.02],[.46,.1],[.3,.18],[.16,.4],[.15,.72],[.3,.9],[.33,.98],[0,.98]],36),PEDRA,0,0,0,p);for(const[y,r]of[[.1,.46],[.97,.33]])M(rosca(r,.022,40),OURO,0,y,0,p).rotation.x=PI/2;
 const b=Z.bola=G(0,1.34,0,p);const v=M(esf(.31,36,26),new T.MeshStandardMaterial({color:'#8fcbff',transparent:true,opacity:.36,roughness:.04,metalness:.15,depthWrite:false}),0,0,0,b);v.renderOrder=2;
 Z.nucleo=M(esf(.12,20,14),luz('#2f8de8',1.2),0,0,0,b);Z.nucleo.castShadow=false;Z.nevoa=[0,1,2].map(i=>halo(['#6fbcff','#b9a4ff','#8ff0ff'][i],.42,.4,0,0,0,b));Z.aura=halo('#3d8fe0',1.15,.2,0,0,-.2,b);
 for(let i=0;i<5;i++){const a=i*PI*2/5+.3,c=M(new T.OctahedronGeometry(.075),luz('#5fb0ff',.5),Math.cos(a)*.62,.12,Math.sin(a)*.5,p);c.scale.y=2;c.rotation.z=(i%2-.5)*.4}
}

/* ---------- nichos: dois dormem, o da Vidente ficou vazio ---------- */
const dorme=[];
const nicho=(x,nome,cor,sub='em breve')=>{
 const g=G(x,4,-3.75),arco=(w,h)=>{const s=new T.Shape();s.moveTo(-w,0);s.lineTo(w,0);s.lineTo(w,h-w);s.absarc(0,h-w,w,0,PI);s.closePath();return s};
 const s=arco(.98,2.5);s.holes.push(arco(.8,2.32));M(new T.ExtrudeGeometry(s,{depth:.7,bevelSize:.03,bevelThickness:.03,bevelSegments:2,curveSegments:28}),PEDRA,0,0,-.1,g);
 M(new T.ShapeGeometry(arco(.82,2.34),28),mat('#1a0f16'),0,0,-.08,g);M(cx(2.16,.14,1),PEDRA,0,-.07,.3,g);
 const t=tela(512,128,c=>{c.fillStyle='#170d12';c.fillRect(0,0,512,128);c.strokeStyle='#d9ad5b';c.lineWidth=6;c.strokeRect(5,5,502,118);c.textAlign='center';c.fillStyle='#f0dcb4';c.font='600 62px "Grenze Gotisch",serif';c.fillText(nome,256,62);c.fillStyle='#c9b5a6';c.font='38px "Alegreya Sans",sans-serif';c.fillText(sub,256,105)});
 const p=M(new T.PlaneGeometry(1.36,.34),new T.MeshBasicMaterial({map:t,toneMapped:false}),0,-.19,.86,g);p.castShadow=false;p.rotation.x=-.12;
 halo(cor,2.3,.26,0,1,.05,g);const f=G(0,0,.28,g);f.scale.setScalar(.92);if(sub==='em breve')dorme.push(f);return f};
{
 let f=nicho(-2.2,'Vidente','#4a8ed0','acordada');for(const[x,h]of[[-.45,.3],[-.3,.17],[.42,.24]])vela(x,0,.1,h,f);for(let i=0;i<4;i++){const c=M(new T.OctahedronGeometry(.1+i%2*.05),luz('#5fb0ff',.5),-.12+i*.13,.14,-.1+i%2*.16,f);c.scale.y=1.9;c.rotation.z=(i-1.5)*.16}
 f=nicho(0,'Ampulheta','#d0a03c');for(const y of[.1,1.72]){M(cil(.52,.52,.1,32),OURO,0,y,0,f)}for(let i=0;i<4;i++)M(cil(.03,.03,1.6,8),OURO,Math.cos(i*PI/2+.78)*.44,.9,Math.sin(i*PI/2+.78)*.44,f);M(torno([[.38,.16],[.39,.4],[.25,.72],[.05,.91],[.25,1.1],[.39,1.42],[.38,1.66]],36),vidro('#f3e3b0'),0,0,0,f);const ar=mat('#d8b04e',{emissive:'#80591a',emissiveIntensity:.5});M(new T.ConeGeometry(.33,.34,28),ar,0,.33,0,f);M(new T.ConeGeometry(.22,.3,28),ar,0,1.06,0,f).rotation.x=PI;for(const l of[-1,1]){const o=M(esf(.04),luz('#ffe49a',.8),l*.11,1.35,.36,f);o.scale.y=.3}
 f=nicho(2.2,'Selo','#c94a43');const fe=mat('#85757f',{metalness:.55,roughness:.45}),fd=mat('#5f525a',{metalness:.5,roughness:.5});M(torno([[.4,0],[.36,.5],[.46,1.1],[.36,1.36],[.14,1.42]],32),fd,0,0,0,f);for(const l of[-1,1]){M(esf(.21,20,14),fe,l*.47,1.2,0,f).scale.y=.8;M(cil(.1,.12,.6,16),fd,l*.52,.82,.06,f)}M(cil(.2,.24,.46,24),fe,0,1.6,.02,f);M(esf(.2,24,12),fe,0,1.83,.02,f).scale.y=.6;M(cx(.3,.045,.06),mat('#0f080b'),0,1.66,.21,f);M(cx(.035,.2,.06),mat('#0f080b'),0,1.52,.225,f);const se=M(cil(.16,.16,.06,24),mat('#b83a36'),0,1.0,.43,f);se.rotation.x=PI/2;M(rosca(.1,.014,6),mat('#f0b4a8'),0,1.0,.47,f);
}

/* ---------- partículas e objetos que voam ---------- */
const pts=Array.from({length:110},()=>{const s=halo('#fff',.1,0,0,-5,0,S);s.vida=0;return s});let pi=0;
const solta=(x,y,z,c,o={})=>{if(calmo)return;const p=pts[pi=(pi+1)%pts.length];p.position.set(x,y,z);p.material.color.set(c);p.v=[(Math.random()-.5)*(o.e??.4),o.vy??.7,(Math.random()-.5)*(o.e??.4)];p.vida=p.tot=o.t??1.4;p.tam=o.s??.14;p.forca=o.f??.9};
const GFOLHA=new T.PlaneGeometry(.2,.28),MFOLHA=new T.MeshStandardMaterial({color:'#f3e6c6',emissive:'#7d6a44',emissiveIntensity:.5,side:T.DoubleSide});
const poeira=Array.from({length:26},()=>{const s=halo('#ffcf8a',.05,.5,(Math.random()-.5)*9,Math.random()*6,(Math.random()-.5)*6,S);s.f=Math.random()*9;return s});
const voos=[];const lanca=(o,a,b,cor,fim)=>{if(calmo){fim?.();return}S.add(o);voos.push({o,a,b,cor,fim,t:0})};
const estouro=(x,y,z,c,n=16)=>{for(let i=0;i<n;i++)solta(x,y,z,c,{e:2.2,vy:.4+Math.random()*1.4,t:1,s:.2})};

/* ---------- vida ---------- */
let foco=OC.quem(),yaw=0,pit=.17,zoom=1,fx=0,mx=0,my=0,larg=1,alt=1;
const est={arcano:'Parado',alquimista:'Parado',vidente:'Parado'},cham={arcano:false,alquimista:false,vidente:false};
const TODOS=[A,Q,Z],QUEM={arcano:A,alquimista:Q,vidente:Z},COR={arcano:'#bd98ff',alquimista:'#8bf07f',vidente:'#84c1ff'};
for(const p of TODOS){p.pose={dx:-.3,dz:-.16,ex:-.3,ez:.16,hx:0,hy:0};p.alvo=p.casa;p.virar=0;p.esp=4+Math.random()*5;p.tf=0;p.festa=0;p.passo=0}
function muda(k,e,chamado=false){
 const ant=est[k];if(ant===e&&chamado===cham[k])return;est[k]=e;const p=QUEM[k];if(ant!==e)p.tf=0;
 if(e==='Parado'&&ant!=='Parado'){p.festa=1.3;estouro(p.g.position.x,2,p.g.position.z+.4,COR[k])}
 if(chamado!==cham[k]){cham[k]=chamado;const q=k==='vidente',de=V(A.g.position.x+.4,1.8,.6),la=q?V(0,1.6,-.6):V(1.95,1.7,.7);
  if(chamado)lanca(carta(q?0:2,1.2),de,la,'#bd98ff',()=>estouro(la.x,la.y,la.z,'#bd98ff'));
  else lanca(q?M(esf(.14),luz('#5fb0ff',1.2)):frasco('#79e66c',.9),la,V(-1.7,1.4,.9),COR[k],()=>estouro(-1.8,1.4,.9,COR[k]))}
 if(calmo)pinta()}
function anda(p,dt,t){
 const e=est[p.k],ocup=e!=='Parado',pos=p.g.position;p.tf+=dt;if(p.chega>0)return{e,ocup,mov:false};
 if(ocup||foco===p.k||calmo){p.alvo=p.casa;p.virar=0;p.esp=3+Math.random()*4}
 else if((p.esp-=dt)<0){const n=p.alvo===p.casa?p.pts[Math.random()*p.pts.length|0]:[p.casa,0];p.alvo=n[0];p.virar=n[1];p.esp=6+Math.random()*7}
 const dx=p.alvo.x-pos.x,dz=p.alvo.z-pos.z,d=Math.hypot(dx,dz),mov=d>.03;
 if(calmo)pos.copy(p.alvo);else if(mov){const v=Math.min(d,(ocup?2.6:1.05)*dt);pos.x+=dx/d*v;pos.z+=dz/d*v;p.passo+=v*7}
 let vira=mov?Math.atan2(dx,dz):p.virar;
 if(!mov&&e.startsWith('Esperando'))vira=cham.vidente&&!cham.alquimista?1.75:1.15;
 if(!mov&&p===Q&&e==='Trabalhando'&&p.tf<1)vira=-1;
 p.yaw=giro(p.yaw,vira,7,dt);p.g.rotation.y=p.yaw;p.mov=mov;return{e,ocup,mov}}
const pose=(p,n,dt,k=7)=>{for(const i in n)p.pose[i]=amort(p.pose[i],n[i],k,dt);const q=p.pose;p.d.rotation.set(q.dx,0,q.dz);p.e.rotation.set(q.ex,0,q.ez);p.cab.rotation.set(q.hx,q.hy,0)};
const pisca=(p,t,s)=>{const b=!calmo&&(t+s)%4.6<.13;for(const o of p.olhos)o.scale.y=b?.06:(p===A?.5:1)};

function vive(dt,t){
 const s=Math.sin;
 { // Arcano
  const{e,mov}=anda(A,dt,t),at=foco==='arcano'&&!mov;let n={dx:-.35+s(t*1.1)*.04,dz:-.18,ex:-.35-s(t*1.1)*.04,ez:.18,hx:at?-my*.15:.04,hy:at?mx*.45:s(t*.5)*.3},r=.95,v=.5,y=1.35,l=0;
  if(mov)n={...n,dx:-.3+s(A.passo)*.3,ex:-.3-s(A.passo)*.3,hy:0};
  else if(e==='Pensando'){n={dx:-1.55+s(t*2)*.12,dz:-.5,ex:-1.55-s(t*2)*.12,ez:.5,hx:.12,hy:0};r=1.2;v=3.2;y=1.7;l=.26+s(t*2)*.07;if(Math.random()<dt*16)solta(-1.95+(Math.random()-.5)*2,.1,.6+(Math.random()-.5)*1.6,'#a678ff',{vy:1.1,e:.2,s:.17,t:1.7})}
  else if(e==='Respondendo'){n={dx:-1.25+s(t*3.2)*.3,dz:-.35+s(t*1.6)*.2,ex:-1.1+s(t*2.6+1)*.35,ez:.3,hx:.2+s(t*2)*.06,hy:s(t*1.3)*.2};r=1.05;v=1.5;y=1.6;l=.05;if(Math.random()<dt*9)solta(-1.95+(Math.random()-.5)*.5,1,1.25,'#ffd98a',{vy:.9,e:.5,s:.13})}
  else if(e.startsWith('Esperando')){n={dx:-.95,dz:.32,ex:-.95,ez:-.32,hx:0,hy:s(t*.9)*.1};v=.9;y=1.5}
  if(A.festa>0){A.festa-=dt;n.dx=n.ex=-2.5;n.dz=-.45;n.ez=.45;r=1.35;v=5;y=1.9;l=.15}
  pose(A,n,dt);A.lift=amort(A.lift,l,4,dt);A.c.position.y=A.lift+(mov?Math.abs(s(A.passo))*.035:s(t*1.5)*.012);A.c.rotation.z=mov?s(A.passo)*.03:0;
  A.ang+=dt*(A.vel=amort(A.vel??.5,v,3,dt));A.raio=amort(A.raio,r,3,dt);A.orb.position.y=amort(A.orb.position.y,y,3,dt);
  A.cartas.forEach((c,i)=>{const a=A.ang+i*PI*2/3;c.position.set(s(a)*A.raio,s(t*1.4+i*2)*.1,Math.cos(a)*A.raio);c.rotation.set(0,e==='Pensando'?t*3+i:s(a)*.5,s(t+i)*.12)});
  const fl=e==='Respondendo'||e==='Pensando';A.virada=fl?((A.virada??0)+dt*(e==='Respondendo'?1.5:.6))%1.25:amort(A.virada??0,0,5,dt);A.folha.rotation.z=Math.min(1,A.virada)*PI*.97;
  for(const o of A.olhos)o.material.emissiveIntensity=amort(o.material.emissiveIntensity,e==='Pensando'?3.2:1.7,4,dt);pisca(A,t,0)}
 { // Alquimista
  const{e,mov}=anda(Q,dt,t),at=foco==='alquimista'&&!mov,trab=!mov&&(e==='Respondendo'||e==='Trabalhando');let n={dx:-.3+s(t*1.2)*.05,dz:-.15,ex:-1.05+s(t*1.2)*.04,ez:.12,hx:at?-my*.15:.05,hy:at?mx*.45:s(t*.6+2)*.35},l=0,ent=0;
  if(mov)n={...n,dx:-.2+s(Q.passo)*.5,hy:0};
  else if(e==='Pensando'){n={dx:-2.15+s(t*5)*.05,dz:.42,ex:-1.15,ez:.12,hx:.1+s(t*1.4)*.08,hy:s(t*1.1)*.4};if(Math.random()<dt*5)solta(1.47,1.5,1.14,'#8bf07f',{vy:.6,e:.2,s:.12})}
  else if(trab){const c=t%3.4;if(c<1.7){ent=s(c/1.7*PI);n={dx:-1.1+s(t*9)*.12,dz:.1+Math.cos(t*9)*.14,ex:-1.45-ent*.2,ez:-.28*ent,hx:.28,hy:-.25}}else n={dx:-1.25+s(t*11)*.16,dz:.05+Math.cos(t*11)*.18,ex:-1.5+s(t*13)*.12,ez:.15+s(t*17)*.08,hx:.2,hy:s(t*2)*.3};
   if(Math.random()<dt*20)solta(1.47+(Math.random()-.5)*.15,1.55,1.14,Math.random()<.25?'#ffd98a':'#8bf07f',{vy:.9+Math.random()*.6,e:.6,s:.13,t:1.5});if(ent>.6&&Math.random()<dt*30)solta(1.75,1.45,1.05,'#9df291',{vy:-.7,e:.05,s:.1,t:.4})}
  if(Q.festa>0){Q.festa-=dt;n.ex=-2.6;n.dx=-2.4;n.dz=-.3;l=Math.abs(s(Q.festa*9))*.16}
  pose(Q,n,dt,trab?12:7);Q.lift=amort(Q.lift,l,14,dt);Q.c.position.y=Q.lift+(mov?Math.abs(s(Q.passo))*.05:s(t*1.7)*.01);Q.c.rotation.z=mov?s(Q.passo)*.045:0;
  Q.pes.forEach((p,i)=>p.rotation.x=amort(p.rotation.x,mov?s(Q.passo+i*PI)*.6:(e==='Pensando'&&i?-Math.max(0,s(t*7))*.22:0),14,dt));
  Q.sup.rotation.set(-Q.pose.ex,0,-Q.pose.ez+ent*1.35);pisca(Q,t,2);
  const f=trab?1.1+s(t*9)*.5:.45;Q.gr.liq.material.emissiveIntensity=amort(Q.gr.liq.material.emissiveIntensity,f,8,dt);Q.tripe.rotation.z=trab?s(t*31)*.018:0;
  const vb=trab?2.3:.6;for(const b of bolhas){b[3]+=dt*vb*.6;if(b[3]>1){b[3]=0;b[1]=Math.random()*7;b[2]=Math.random()*.3}b[0].position.set(Math.cos(b[1])*b[2],.75+b[3]*.1,s(b[1])*b[2]);b[0].scale.setScalar(.3+b[3]*1.1)}
  if(Math.random()<dt*(trab?7:1.5))solta(3.2+(Math.random()-.5)*.4,.95,-1.15,'#6fcf68',{vy:.6,e:.2,s:.4,t:2.2,f:.35})}
 { // Vidente
  const{e,mov}=anda(Z,dt,t),at=foco==='vidente'&&!mov,busca=!mov&&(e==='Pesquisando'||e==='Pensando'),fala=!mov&&(e==='Respondendo'||e==='Trabalhando');
  let n={dx:-1.12+s(t*1.1)*.07,dz:.06+s(t*.8)*.06,ex:-1.12-s(t*1.1)*.07,ez:-.06-s(t*.8)*.06,hx:at?.08-my*.12:.16,hy:at?mx*.4:s(t*.45)*.22},l=0,y=1.34,br=1.2,est_=0,g=.5;
  if(mov)n={...n,dx:-.3+s(Z.passo)*.25,ex:-.3-s(Z.passo)*.25,hx:0,hy:0};
  else if(busca){n={dx:-1.75+s(t*1.8)*.14,dz:-.5+s(t*2.3)*.1,ex:-1.75-s(t*1.8)*.14,ez:.5-s(t*2.3)*.1,hx:-.12+s(t*1.2)*.05,hy:s(t*.9)*.12};l=.16+s(t*1.7)*.05;y=1.62+s(t*2)*.05;br=1.9;est_=1;g=3;
   if((Z.pag=(Z.pag??.2)-dt)<0){Z.pag=.5;const a=(Math.random()<.5?-1:1)*(1+Math.random()*2.8);lanca(M(GFOLHA,MFOLHA),V(a,.7+Math.random()*2.2,-3.3),V(0,1.62,-.75),'#a9d5ff',()=>estouro(0,1.62,-.75,'#84c1ff',4))}}
  else if(fala){const c=t*1.7;n={dx:-1.35+s(c)*.22,dz:-.1+Math.cos(c)*.3,ex:-1.35+s(c+PI)*.22,ez:.1+Math.cos(c)*.3,hx:.2+s(t*1.6)*.06,hy:s(t*1.1)*.22};y=1.5+s(t*2.4)*.04;br=1.6;est_=.55;g=1.6;if(Math.random()<dt*12)solta((Math.random()-.5)*.4,1.6,-.6,'#a9d5ff',{vy:.9,e:.6,s:.14})}
  if(Z.festa>0){Z.festa-=dt;n.dx=n.ex=-2.5;n.dz=-.5;n.ez=.5;l=.18;y=1.6;br=1.9;est_=1}
  if(Z.chega>0){ // acorda: desce do nicho até o posto
   Z.chega=Math.max(0,Z.chega-dt/3.2);const q=1-Z.chega,u=q*q*(3-2*q);Z.g.position.set(-2.2*(1-u),4.02*(1-u)+s(u*PI)*.5,-3.45+(1.7*u));Z.yaw=0;n.dx=n.ex=-1.1;n.dz=-.9;n.ez=.9;est_=1;if(Math.random()<.7)solta(Z.g.position.x,Z.g.position.y+.2,Z.g.position.z,'#84c1ff',{e:.9,vy:-.3,s:.24});if(!Z.chega){Z.g.position.copy(Z.casa);estouro(0,1.4,-1.2,'#84c1ff',26)}}
  pose(Z,n,dt);Z.lift=amort(Z.lift,l,4,dt);Z.c.position.y=Z.lift+s(t*1.3)*.012;Z.c.rotation.z=mov?s(Z.passo)*.025:0;
  Z.bola.position.y=amort(Z.bola.position.y,y,3,dt);Z.giro=(Z.giro??0)+dt*(Z.vg=amort(Z.vg??.5,g,3,dt));Z.nevoa.forEach((m,i)=>{const a=Z.giro*(1+i*.3)+i*2.1;m.position.set(s(a)*.13,Math.cos(a*1.3)*.1,Math.cos(a)*.13)});
  const M1=Z.nucleo.material;M1.emissiveIntensity=amort(M1.emissiveIntensity,br+s(t*5)*.2,4,dt);Z.aura.material.opacity=amort(Z.aura.material.opacity,.1+br*.07,4,dt);Z.visao.material.color.set(busca?'#1f78d8':'#3d8fe0');
  Z.ce=amort(Z.ce??0,est_,3,dt);Z.estrelas.forEach((p,i)=>{const a=Z.giro*.6+i*PI*2/14,r=1.05+(i%3)*.16;p.position.set(s(a)*r,1.75+s(a*2+i)*.42,Math.cos(a)*r);p.material.opacity=Z.ce*(.6+s(t*4+i*1.7)*.35)})}
 const liga=(c,k,l)=>{const b=est[k]!=='Parado';c.material.opacity=amort(c.material.opacity,b?.95:foco===k?.45:.14,4,dt);c.rotation.z+=dt*(b?.7:.08);l.intensity=amort(l.intensity,k==='vidente'&&b?3.2+s(t*4)*.5:b?8+s(t*6)*2:foco===k?4:2,5,dt)};
 liga(circA,'arcano',luzA);liga(circQ,'alquimista',luzQ);liga(circZ,'vidente',luzZ);
 for(const[f,b,o]of chamas){const q=1+s(t*11+o)*.1+s(t*23+o*2)*.07;if(f!==b)f.scale.y=1.9*q;b.material.opacity=.5*q}luzVela.intensity=16+s(t*9)*1+s(t*21)*.7;
 dorme.forEach((f,i)=>{f.scale.y=.92*(1+s(t*.8+i)*.008);f.rotation.y=s(t*.25+i*2)*.06});
 for(const p of pts)if(p.vida>0){p.vida-=dt;p.position.x+=p.v[0]*dt;p.position.y+=p.v[1]*dt;p.position.z+=p.v[2]*dt;const q=Math.max(0,p.vida/p.tot);p.material.opacity=q*p.forca;p.scale.setScalar(p.tam*(1.5-q*.5))}
 for(const p of poeira){p.position.y+=dt*.08;p.position.x+=s(t*.4+p.f)*dt*.08;if(p.position.y>6.5)p.position.y=0;p.material.opacity=.25+s(t+p.f)*.2}
 for(let i=voos.length;i--;){const w=voos[i];w.t+=dt/1.15;const q=Math.min(1,w.t),u=q*q*(3-2*q);w.o.position.lerpVectors(w.a,w.b,u);w.o.position.y+=s(u*PI)*1.3;w.o.rotation.y+=dt*9;if(Math.random()<.8)solta(w.o.position.x,w.o.position.y,w.o.position.z,w.cor,{vy:.05,e:.3,s:.26,t:.7});if(q>=1){S.remove(w.o);voos.splice(i,1);w.fim?.()}}
}

/* ---------- câmera e etiquetas ---------- */
const tags={arcano:document.getElementById('n-arcano'),alquimista:document.getElementById('n-alquimista'),vidente:document.getElementById('n-vidente')},v3=V(0,0,0);
function camera(dt){
 fx=amort(fx,foco==='arcano'?-.2:foco==='alquimista'?.2:0,2.5,dt);const tg=Math.tan(19*PI/180),d=Math.max(3.8/(tg*cam.aspect),3.8/tg)*zoom,ty=2.85-(1-zoom)*2.6,y=yaw+(calmo?0:mx*.05);
 cam.position.set(fx+d*Math.sin(y)*Math.cos(pit),ty+d*Math.sin(pit),-.2+d*Math.cos(y)*Math.cos(pit));cam.lookAt(fx,ty,-.2);S.fog.near=d+3;S.fog.far=d+20;
 cam.updateMatrixWorld();for(const p of TODOS){v3.set(p.g.position.x,p.g.position.y+(p===A?2.92:p===Z?2.62:2.82)+p.lift,p.g.position.z).project(cam);const e=tags[p.k],w=e.offsetWidth/2+6;e.style.visibility=p.chega>0?'hidden':'';e.style.transform=`translate(-50%,-100%) translate(${Math.max(w,Math.min(larg-w,(v3.x+1)/2*larg)).toFixed(1)}px,${Math.max(e.offsetHeight+4,(1-v3.y)/2*alt).toFixed(1)}px)`}}
function mede(){larg=caixa.clientWidth;alt=caixa.clientHeight;if(!larg||!alt)return;R.setPixelRatio(Math.min(devicePixelRatio,larg*alt>9e5?1.25:1.75));R.setSize(larg,alt);cam.aspect=larg/alt;cam.updateProjectionMatrix();pinta()}
const pinta=()=>{camera(calmo?1:0);if(calmo)vive(1,1);R.render(S,cam)};
let ult=0,morto=false;const relogio=new T.Clock();
function ciclo(){if(morto)return;requestAnimationFrame(ciclo);if(document.hidden||!larg||!alt)return;const dt=Math.min(.05,relogio.getDelta());ult+=dt;vive(dt,ult);camera(dt);R.render(S,cam)}

/* ---------- mouse e toque ---------- */
const el=R.domElement,ray=new T.Raycaster(),pt=new T.Vector2();let ar=null;
const acha=e=>{const b=el.getBoundingClientRect();pt.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(pt,cam);for(const p of TODOS)if(ray.intersectObject(p.g,true).some(i=>!i.object.isSprite))return p.k};
el.onpointerdown=e=>{ar={x:e.clientX,y:e.clientY,yaw,pit,m:false};el.setPointerCapture(e.pointerId)};
el.onpointermove=e=>{const b=el.getBoundingClientRect();mx=(e.clientX-b.left)/b.width*2-1;my=1-(e.clientY-b.top)/b.height*2;
 if(ar){const dx=e.clientX-ar.x,dy=e.clientY-ar.y;if(Math.hypot(dx,dy)>6)ar.m=true;if(ar.m){yaw=Math.max(-.62,Math.min(.62,ar.yaw-dx*.005));pit=Math.max(.02,Math.min(.6,ar.pit+dy*.004));if(calmo)pinta()}}
 else if(e.pointerType==='mouse')el.style.cursor=acha(e)?'pointer':'grab'};
el.onpointerup=e=>{if(ar&&!ar.m){const k=acha(e);if(k)OC.escolhe(k)}ar=null};el.onpointercancel=()=>ar=null;el.onpointerleave=()=>{mx=my=0};
el.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.5,Math.min(1.12,zoom+e.deltaY*.0008));if(calmo)pinta()},{passive:false});
el.addEventListener('webglcontextlost',()=>{morto=true;caixa.classList.remove('tres');el.remove();for(const k in tags)tags[k].style.transform='';OC.liga(null)});

caixa.prepend(el);caixa.classList.add('tres');
const ro=new ResizeObserver(mede);ro.observe(caixa);mede();if(!calmo)ciclo();
/* na primeira visita com a Vidente, ela acorda e desce do nicho */
let viu=true;try{viu=!!localStorage.getItem('oc-vidente');localStorage.setItem('oc-vidente','1')}catch{}
if(!viu&&!calmo){Z.chega=1;Z.g.position.set(-2.2,4.02,-3.45)}
return{estado:muda,foco(k){foco=k;if(calmo)pinta()}};
}

if(T&&OC){const pronto=document.fonts?Promise.race([Promise.all([document.fonts.load('600 56px "Grenze Gotisch"'),document.fonts.load('30px "Alegreya Sans"')]),new Promise(r=>setTimeout(r,2500))]).catch(()=>{}):Promise.resolve();
 pronto.then(()=>{try{OC.liga(cria())}catch(e){console.warn('Sala 3D indisponível, usando os desenhos 2D.',e);caixa.classList.remove('tres');document.getElementById('tela3d')?.remove()}})}
}
