/* Sala 3D dos Ocultistas. Usa window.OC (definido em index.html) e three.js r160.
   Sem WebGL ou sem three.js, a página continua com os desenhos 2D. */
{
const T=window.THREE,OC=window.OC,caixa=document.getElementById('cena');
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;

function cria(){
const R=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
R.toneMapping=T.NoToneMapping;
R.domElement.id='tela3d';R.domElement.setAttribute('aria-hidden','true');
const S=new T.Scene();S.background=new T.Color('#3b2450');S.fog=new T.Fog('#3b2450',12,34);
const cam=new T.PerspectiveCamera(38,1,.1,80);

/* ---------- ajudas ---------- */
const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI;
/* cor chapada em três tons, como desenho animado */
const TONS=new T.DataTexture(new Uint8Array([105,190,255]),3,1,T.RedFormat);TONS.needsUpdate=true;
const mat=(c,o={})=>new T.MeshToonMaterial({color:c,gradientMap:TONS,...o}),chapa=c=>new T.MeshBasicMaterial({color:c});
const luz=(c,k=1.6)=>mat(c,{emissive:c,emissiveIntensity:k});
const OURO=mat('#ffc542'),MADEIRA=mat('#a8643a'),ESCURA=mat('#6e3d2c'),PEDRA=mat('#8d74a0'),OSSO=mat('#fbe9c6'),TINTA='#2b1436';
const vidro=c=>new T.MeshStandardMaterial({color:c,transparent:true,opacity:.28,roughness:.08,metalness:.1,side:T.DoubleSide,depthWrite:false});
const M=(g,m,x=0,y=0,z=0,pai)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!m.transparent;o.receiveShadow=true;pai?.add(o);return o};
const G=(x=0,y=0,z=0,pai=S)=>{const g=new T.Group();g.position.set(x,y,z);pai.add(g);return g};
const torno=(pts,seg=32,ini=0,arco=PI*2)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg,ini,arco);
const esf=(r,a=24,b=18)=>new T.SphereGeometry(r,a,b),cil=(a,b,h,s=24,ab=false)=>new T.CylinderGeometry(a,b,h,s,1,ab),cx=(a,b,c)=>new T.BoxGeometry(a,b,c),rosca=(r,t,s=32)=>new T.TorusGeometry(r,t,10,s);
/* mecha que afina até a ponta: cabelo e ponta do capuz */
const mecha=(pts,r,m,pai,ini=.6,pot=1.6)=>{const n=26,k=10,g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,k),c=g.parameters.path,p=g.attributes.position;
 for(let i=0;i<=n;i++){const u=i/n,o=c.getPointAt(u),f=u<ini?1:Math.max(.05,1-((u-ini)/(1-ini))**pot);for(let j=0;j<=k;j++){const q=i*(k+1)+j;p.setXYZ(q,o.x+(p.getX(q)-o.x)*f,o.y+(p.getY(q)-o.y)*f,o.z+(p.getZ(q)-o.z)*f)}}
 g.computeVertexNormals();return M(g,m,0,0,0,pai)};
/* contorno: cópia da peça virada do avesso e inflada, com espessura constante na tela */
const MCONT=new T.ShaderMaterial({side:T.BackSide,uniforms:{cor:{value:new T.Color(TINTA)}},vertexShader:'void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalMatrix*normal;p.xyz+=n/max(length(n),1e-4)*(-p.z)*.0019;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 cor;void main(){gl_FragColor=vec4(cor,1.);\n#include <colorspace_fragment>\n}'});
const contorna=raiz=>{const l=[];raiz.traverse(o=>{const g=o.geometry?.parameters;if(o.isMesh&&!o.isInstancedMesh&&o.material.isMeshToonMaterial&&!o.material.transparent&&!(g?.tube<.03)&&!(g?.radius<.04))l.push(o)});
 for(const o of l){const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,soma=new Map(),ch=[],ns=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const k=ch[i]=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2e3)).join(),a=soma.get(k)??[0,0,0];a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i);soma.set(k,a)}
  for(let i=0;i<p.count;i++)ns.set(soma.get(ch[i]),i*3);
  const b=new T.BufferGeometry();b.setAttribute('position',p);b.setAttribute('normal',new T.BufferAttribute(ns,3));b.setIndex(g.index);o.add(new T.Mesh(b,MCONT))}};
const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
let sem=11;const rnd=()=>(sem=sem*16807%2147483647)/2147483647;
const amort=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const giro=(a,b,k,dt)=>{let d=(b-a)%(PI*2);if(d>PI)d-=PI*2;if(d<-PI)d+=PI*2;return a+d*(1-Math.exp(-k*dt))};

const BRILHO=tela(64,64,c=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64)});
const halo=(c,s,o,x,y,z,pai)=>{const p=new T.Sprite(new T.SpriteMaterial({map:BRILHO,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false}));p.scale.setScalar(s);p.position.set(x,y,z);pai.add(p);return p};

/* ---------- sala ---------- */
const piso=tela(512,512,(c)=>{c.fillStyle='#4a2f5e';c.fillRect(0,0,512,512);for(let y=0;y<4;y++)for(let x=-1;x<4;x++){const v=rnd()*16|0;c.fillStyle=`rgb(${128+v},${88+v},${142+v})`;c.beginPath();c.roundRect(x*128+(y%2)*64+3,y*128+3,122,122,22);c.fill()}});
piso.wrapS=piso.wrapT=T.RepeatWrapping;piso.repeat.set(9,9);
const chao=M(new T.PlaneGeometry(40,40),new T.MeshStandardMaterial({map:piso,roughness:.85}),0,0,6,S);chao.rotation.x=-PI/2;chao.castShadow=false;
const parT=tela(512,512,c=>{c.fillStyle='#4b3163';c.fillRect(0,0,512,512);for(let y=0;y<8;y++)for(let x=-1;x<4;x++){const v=rnd()*12|0;c.fillStyle=`rgb(${100+v},${68+v},${128+v})`;c.beginPath();c.roundRect(x*128+(y%2)*64+2,y*64+2,124,60,14);c.fill()}});
parT.wrapS=parT.wrapT=T.RepeatWrapping;parT.repeat.set(5,4);
const pm=new T.MeshStandardMaterial({map:parT,roughness:.95});
M(new T.PlaneGeometry(20,13),pm,0,6.5,-4,S);
for(const l of[-1,1]){const p=M(new T.PlaneGeometry(22,13),pm,l*6.8,6.5,6,S);p.rotation.y=-l*PI/2}
{ // estantes e livros
 const tab=[],liv=[],cores=['#e0605e','#9a6bd0','#4fb286','#f2a64a','#e07aa0','#5b8fe0','#f0cf5a'].map(c=>new T.Color(c));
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
S.add(new T.HemisphereLight('#fff1f6','#8d6aa8',1.75));
const sol=new T.SpotLight('#fff0d2',215,30,.8,.8,1.9);sol.position.set(1.5,9.5,7);sol.target.position.set(0,1,-.5);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);sol.shadow.bias=-.0006;sol.shadow.normalBias=.03;S.add(sol,sol.target);
const pl=(c,i,x,y,z,d=7)=>{const p=new T.PointLight(c,i,d,2);p.position.set(x,y,z);S.add(p);return p};
const luzVela=pl('#ffb566',9,0,6,1.5,12),luzA=pl('#9a6cff',4,-1.95,1.9,1.9),luzQ=pl('#6fe267',4,1.95,1.9,1.9),luzZ=pl('#5fb0ff',4,0,2,-.1);

/* círculos mágicos sob cada posto */
const circ=tela(512,512,c=>{c.strokeStyle=c.fillStyle='#fff';c.translate(256,256);for(const[r,w]of[[245,5],[205,3],[110,3]]){c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,7);c.stroke()}c.lineWidth=3;for(const a0 of[0,PI/3]){c.beginPath();for(let i=0;i<3;i++){const a=a0+i*PI*2/3;c[i?'lineTo':'moveTo'](Math.cos(a)*205,Math.sin(a)*205)}c.closePath();c.stroke()}for(let i=0;i<24;i++){c.save();c.rotate(i*PI/12);c.translate(0,-225);c.beginPath();if(i%3==0)c.arc(0,0,7,0,7);else if(i%3==1){c.moveTo(-6,8);c.lineTo(0,-8);c.lineTo(6,8)}else{c.moveTo(0,-9);c.lineTo(0,9);c.moveTo(-6,0);c.lineTo(6,0)}c.stroke();c.restore()}});
const circulo=(c,x,z)=>{const m=new T.Mesh(new T.PlaneGeometry(3.5,3.5),new T.MeshBasicMaterial({map:circ,color:c,transparent:true,opacity:.3,blending:T.AdditiveBlending,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(x,.015,z);S.add(m);return m};

/* ---------- peças ---------- */
const simb=['M-60 0Q0-70 60 0Q0 70-60 0ZM0-24A24 24 0 1 0 1-24Z','M30-70A70 70 0 1 0 30 70A92 92 0 0 1 30-70Z','M0-80 22-22 80 0 22 22 0 80-22 22-80 0-22-22Z'];
const cartaT=simb.map((d,i)=>tela(200,310,c=>{c.fillStyle='#efe0bd';c.beginPath();c.roundRect(0,0,200,310,18);c.fill();c.fillStyle='#432a70';c.fillRect(16,16,168,278);c.strokeStyle=c.fillStyle='#e2b862';c.lineWidth=5;c.strokeRect(24,24,152,262);c.translate(100,155);const p=new Path2D(d);i?c.fill(p):(c.lineWidth=8,c.stroke(p))}));
const carta=(i,s=1)=>{const m=new T.Mesh(new T.PlaneGeometry(.26*s,.4*s),new T.MeshStandardMaterial({map:cartaT[i%3],emissiveMap:cartaT[i%3],emissive:'#fff',emissiveIntensity:.3,side:T.DoubleSide,roughness:.6}));m.castShadow=true;return m};
const frasco=(cor,s=1)=>{const g=new T.Group();M(torno([[0,0],[.19,0],[.21,.04],[.065,.29],[.065,.42],[.085,.43]]),vidro('#d7f5dc'),0,0,0,g);const l=M(torno([[0,.015],[.175,.015],[.19,.045],[.12,.17],[0,.17]]),luz(cor,.45),0,0,0,g);l.castShadow=false;M(rosca(.07,.014,20),OURO,0,.43,0,g).rotation.x=PI/2;g.scale.setScalar(s);g.liq=l;return g};
const braco=(m,mao,lado,pai)=>{const b=G(lado*.3,.99,0,pai);M(cil(.085,.165,.36,20),m,0,-.16,0,b);M(rosca(.155,.032,24),OURO,0,-.34,0,b).rotation.x=PI/2;M(esf(.125,18,14),mao,0,-.43,.01,b);M(esf(.055,12,10),mao,-lado*.1,-.4,.06,b);return b};
/* rosto: peças coladas na superfície de uma esfera de raio r centrada em z=cz */
const face=(pai,cz,r,x,y)=>{const z=Math.sqrt(Math.max(0,r*r-x*x-y*y)),g=G(x,y,cz+z,pai);g.rotation.order='YXZ';g.rotation.set(-Math.asin(y/r),Math.atan2(x,z),0);return g};
const gota=(c,w,h,z,x,y,pz,pai)=>{const o=M(esf(1,24,16),typeof c==='string'?chapa(c):c,x,y,pz,pai);o.scale.set(w,h,z);o.castShadow=o.receiveShadow=false;return o};
const curva=(c,r,t,ang,meio,pai)=>{const o=M(new T.TorusGeometry(r,t,8,20,ang),chapa(c),0,0,.03,pai);o.rotation.z=meio-ang/2;o.castShadow=o.receiveShadow=false;return o};
const olho=(pai,w,h,branco,iris,traco)=>{const abre=G(0,0,0,pai);gota(branco,w,h,.045,0,0,0,abre);const pup=G(0,0,0,abre);gota(iris,w*.66,h*.66,.03,0,0,.03,pup);gota(TINTA,w*.4,h*.44,.03,0,0,.045,pup);gota('#ffffff',w*.2,h*.2,.02,-w*.2,h*.26,.07,pup);const feliz=curva(traco,w*.85,.026,2.6,PI/2,pai);feliz.position.y=-w*.35;feliz.visible=false;return{abre,pup,feliz}};
const boca=(pai,w,c,dentro)=>{const riso=curva(c,w,.018,2.1,-PI/2,pai);riso.position.y=w*.75;const fala=gota(dentro,w*.75,w*.7,.03,0,0,0,pai);fala.visible=false;return{riso,fala,h:w*.7}};
const cilio=(c,pai,w)=>{const o=M(new T.CapsuleGeometry(.026,w,6,12),mat(c),0,0,.02,pai);o.rotation.z=PI/2;return o};
const ALTO=1.2; // escala dos personagens na sala

/* ---------- Arcano ---------- */
const A={k:'arcano',g:G(-1.95,0,0),casa:V(-1.95,0,0),pts:[[V(-2.75,0,-2.75),PI],[V(-1.5,0,-1.1),.7],[V(-3.4,0,-.9),-.9]],yaw:0,lift:0};
{
 A.g.scale.setScalar(ALTO);const g=A.c=G(0,0,0,A.g),rx=mat('#6a45c9'),rc=mat('#8a63ea'),es=mat('#43288f');
 M(torno([[.5,.02],[.54,.1],[.5,.36],[.38,.76],[.27,1.02],[.1,1.12]],40),rx,0,0,0,g);M(rosca(.535,.04,48),OURO,0,.08,0,g).rotation.x=PI/2;
 M(torno([[.555,.1],[.515,.36],[.395,.76],[.285,1.02]],12,-.3,.6),es,0,0,0,g);
 M(torno([[.45,.64],[.45,.72],[.36,.95],[.16,1.13]],40),rc,0,0,0,g);M(rosca(.452,.03,48),OURO,0,.66,0,g).rotation.x=PI/2;
 const h=A.cab=G(0,1.5,0,g),k=G(0,0,0,h);k.scale.set(1.08,1,1);
 M(esf(.56,36,28),rc,0,0,0,k);mecha([[0,.3,-.06],[0,.62,-.1],[.06,.82,-.2],[.22,.9,-.3],[.38,.8,-.34]],.36,rc,k,0,1.15);M(esf(.085,18,14),OURO,.4,.76,-.34,k);
 gota('#24103f',.43,.43,.43,0,0,.2,k);M(rosca(.375,.045,48),OURO,0,0,.42,k);
 A.olhos=[-1,1].map(l=>olho(face(k,.2,.43,l*.155,.03),.1,.145,'#f3e6ff','#a468ff','#e6d0ff'));A.boca=boca(face(k,.2,.435,0,-.2),.075,'#e6d0ff','#c79bff');
 A.sob=[-1,1].map(l=>cilio('#c9a5ff',face(k,.2,.45,l*.155,.235),.1));
 for(const l of[-1,1])halo('#b184ff',.5,.3,l*.16,.03,.64,h);
 M(esf(.1,20,14),OURO,0,.86,.4,g);gota(luz('#b88aff',.7),.06,.06,.05,0,.86,.48,g);
 const luva=mat('#fff0d8');A.d=braco(rc,luva,-1,g);A.e=braco(rc,luva,1,g);
 A.orb=G(0,1,0,g);A.cartas=[0,1,2].map(i=>{const c=carta(i);A.orb.add(c);return c});A.ang=0;A.raio=.95;
}
{ // mesa do Arcano
 const m=G(-1.95,0,1.32);m.scale.setScalar(.8);M(torno([[.74,.02],[.66,.4],[.72,.84],[.74,.88],[0,.88]],48),mat('#c2477c'),0,0,0,m);M(rosca(.73,.02,48),OURO,0,.87,0,m).rotation.x=PI/2;M(rosca(.735,.02,48),OURO,0,.05,0,m).rotation.x=PI/2;
 const l=A.livro=G(0,.9,.12,m);const pg=mat('#efe0bd');M(cx(.66,.03,.44),mat('#e0605e'),0,.005,0,l);for(const s of[-1,1]){const p=M(cx(.3,.035,.4),pg,s*.155,.03,0,l);p.rotation.z=s*.06}
 A.folha=G(0,.055,0,l);const f=M(new T.PlaneGeometry(.29,.38),new T.MeshStandardMaterial({color:'#fff3d4',side:T.DoubleSide}),.15,0,0,A.folha);f.rotation.x=-PI/2;
 for(let i=0;i<3;i++){const c=carta(i,.62);c.rotation.set(-PI/2,0,(i-1)*.3);c.position.set(-.5+i*.08,.89+i*.004,.32-i*.17);m.add(c)}
 vela(.5,.88,-.12,.26,m);vela(.58,.88,.08,.15,m);
}
/* ---------- Alquimista ---------- */
const Q={k:'alquimista',g:G(1.95,0,0),casa:V(1.95,0,0),pts:[[V(1.6,0,-2.75),PI],[V(2.3,0,-1.1),1.45],[V(1.5,0,-.9),-.6]],yaw:0,lift:0};
{
 Q.g.scale.setScalar(ALTO);const g=Q.c=G(0,0,0,Q.g),co=mat('#2f8f63'),cl=mat('#49b37e'),av=mat('#c97b43'),bo=mat('#5a3527');
 Q.pes=[-1,1].map(l=>{const p=G(l*.2,.26,0,g);M(cil(.1,.11,.26,16),bo,0,-.06,0,p);M(esf(.17,20,14),bo,0,-.16,.07,p).scale.set(.95,.6,1.35);return p});
 M(torno([[.4,.2],[.48,.22],[.48,.3],[.42,.52],[.34,.84],[.26,1.02],[.1,1.12]],40),co,0,0,0,g);
 M(torno([[.495,.3],[.436,.52],[.356,.84]],16,-.62,1.24),av,0,0,0,g);
 const b=M(cx(.28,.18,.05),mat('#e39a5c'),0,.5,.455,g);b.rotation.x=-.2;const f=M(esf(.05,14,10),OURO,0,.52,.49,g);f.scale.z=.5;
 M(torno([[.4,.8],[.38,.9],[.2,1.12]],40),cl,0,0,0,g);M(rosca(.4,.03,44),OURO,0,.81,0,g).rotation.x=PI/2;
 const h=Q.cab=G(0,1.5,0,g);M(esf(.5,32,24),mat('#2c5a45'),0,0,-.06,h);M(esf(.45,32,24),OSSO,0,0,.09,h);
 const bico=mat('#f0cf95'),bi=M(new T.ConeGeometry(.19,.44,28),bico,0,-.14,.67,h);bi.rotation.x=PI/2+.24;
 Q.jaw=G(0,-.23,.46,h);const bj=M(new T.ConeGeometry(.13,.3,24),mat('#e08a5a'),0,-.03,.13,Q.jaw);bj.rotation.x=PI/2+.3;
 for(const l of[-1,1])gota('#ff9f86',.075,.05,.02,0,0,0,face(h,.09,.452,l*.31,-.17));
 Q.olhos=[-1,1].map(l=>{const o=face(h,.09,.455,l*.205,.07);M(rosca(.165,.045,32),OURO,0,0,0,o);return olho(o,.15,.15,'#ffffff','#3fcf5f',TINTA)});
 Q.sob=[-1,1].map(l=>cilio('#2c5a45',face(h,.09,.5,l*.205,.3),.13));
 const ch=G(0,.37,-.04,h);ch.rotation.set(-.2,0,-.09);const fe=mat('#357a5a');M(torno([[.3,0],[.58,0],[.72,.06],[.74,.1],[.7,.11],[.56,.06],[.3,.06]],44),fe,0,0,0,ch);M(torno([[.41,.02],[.35,.2],[.36,.5],[.33,.56],[0,.58]],36),fe,0,0,0,ch);M(cil(.375,.42,.12,36),OURO,0,.11,0,ch);
 M(cil(.05,.05,.1,12),mat('#c97b43'),.33,.2,.2,ch);M(esf(.085,16,12),luz('#58e06a',.35),.33,.11,.2,ch);
 const lu=mat('#e39a5c');Q.d=braco(cl,lu,-1,g);Q.e=braco(cl,lu,1,g);
 Q.fr=frasco('#4fdc56',.95);const su=G(0,-.46,.05,Q.e);Q.sup=su;Q.fr.position.y=-.2;su.add(Q.fr);
}
const bolhas=[];
{ // bancada e caldeirão
 const m=G(1.95,0,1.32);m.scale.setScalar(.8);M(cx(1.75,.09,.72),MADEIRA,0,.84,0,m);for(const x of[-.78,.78])for(const z of[-.28,.28])M(cx(.1,.8,.1),ESCURA,x,.4,z,m);M(cx(1.6,.05,.55),ESCURA,0,.25,0,m);
 for(let i=0;i<5;i++){const c=['#b5533d','#5d7fb0','#c99a3e','#8f5aa8','#5fae5a'][i];M(cil(.075,.085,.24,16),mat(c),-.56+i*.28,.4,.08,m);M(cil(.03,.04,.09,12),OURO,-.56+i*.28,.56,.08,m)}
 Q.tripe=G(-.48,.89,.02,m);const an=M(rosca(.15,.018,24),OURO,0,.2,0,Q.tripe);an.rotation.x=PI/2;for(let i=0;i<3;i++){const a=i*2.1;const p=M(cil(.013,.013,.22,6),OURO,Math.cos(a)*.16,.1,Math.sin(a)*.16,Q.tripe)}
 const fg=M(new T.ConeGeometry(.05,.15,12),new T.MeshBasicMaterial({color:'#ffb75a'}),0,.09,0,Q.tripe);fg.castShadow=false;const hb=halo('#ff8a3a',.5,.6,0,.1,.05,Q.tripe);chamas.push([fg,hb,3]);
 Q.gr=frasco('#3fbf38',1.1);Q.gr.position.y=.21;Q.tripe.add(Q.gr);
 M(cx(.46,.04,.1),MADEIRA,.45,1.05,-.1,m);for(const x of[.24,.66])M(cx(.03,.2,.1),MADEIRA,x,.97,-.1,m);
 ['#e0644f','#6aa5ea','#f0c14d'].forEach((c,i)=>{const x=.32+i*.13;M(cil(.035,.035,.28,12,true),vidro('#fff'),x,1.04,-.1,m);M(cil(.03,.03,.14,12),luz(c,.7),x,.98,-.1,m)});
 M(torno([[0,0],[.1,0],[.15,.14],[.13,.14],[.09,.03],[0,.03]]),PEDRA,.1,.885,.18,m);const pi=M(cil(.02,.035,.26,10),OSSO,.14,1.02,.18,m);pi.rotation.z=-.5;
 vela(.76,.885,.16,.2,m);
 const k=Q.cald=G(3.2,0,-1.15);M(torno([[0,.14],[.3,.16],[.5,.4],[.48,.7],[.4,.82],[.46,.88],[.4,.88],[.36,.8]],36),mat('#5c4f78'),0,0,0,k);const li=M(cil(.385,.385,.02,30),luz('#3fae38',.5),0,.76,0,k);li.castShadow=false;for(let i=0;i<3;i++)M(cil(.04,.05,.22,8),ESCURA,Math.cos(i*2.1)*.3,.1,Math.sin(i*2.1)*.3,k);
 const fo=halo('#ff7a2c',1.1,.5,0,.1,.2,k);chamas.push([fo,fo,5]);
 for(let i=0;i<7;i++){const b=M(esf(.05,10,8),luz('#58cc4e',.5),0,.78,0,k);b.castShadow=false;bolhas.push([b,rnd()*2*PI,rnd()*.28,rnd()])}
}
const circA=circulo('#a678ff',-1.95,.55),circQ=circulo('#6fe267',1.95,.55),circZ=circulo('#5fb0ff',0,-1.15);

/* ---------- Vidente ---------- */
const Z={k:'vidente',g:G(0,0,-1.75),casa:V(0,0,-1.75),pts:[[V(0,0,-2.85),PI],[V(-.75,0,-2.45),-.5],[V(.6,0,-2.5),.5]],yaw:0,lift:0};
{
 Z.g.scale.setScalar(ALTO);const g=Z.c=G(0,0,0,Z.g),az=mat('#3f86dc'),cl=mat('#64aaf5'),pele=mat('#f5c5a2'),prata=mat('#f2f8ff');
 M(torno([[.52,.02],[.56,.1],[.46,.4],[.34,.78],[.25,1.02],[.1,1.12]],40),az,0,0,0,g);M(rosca(.555,.04,48),prata,0,.08,0,g).rotation.x=PI/2;
 M(torno([[.575,.1],[.475,.4],[.355,.78]],14,-.3,.6),mat('#2a5cae'),0,0,0,g);M(rosca(.36,.04,40),OURO,0,.74,0,g).rotation.x=PI/2;
 M(torno([[.45,.76],[.42,.88],[.18,1.13]],40),cl,0,0,0,g);M(rosca(.45,.03,48),prata,0,.77,0,g).rotation.x=PI/2;
 const h=Z.cab=G(0,1.5,0,g);M(esf(.47,36,28),pele,0,0,.06,h);gota(mat('#eeb08c'),.04,.035,.04,0,-.145,.51,h);
 for(const l of[-1,1])gota('#ff9c98',.07,.045,.02,0,0,0,face(h,.06,.47,l*.235,-.2));Z.boca=boca(face(h,.06,.475,0,-.26),.065,'#a03a50','#8c2c44');
 /* cabelo: topo, parte de trás e mechas grossas sobre os ombros */
 const ca=mat('#8c4a30',{side:T.DoubleSide}),cb=mat('#b5673f');
 M(new T.SphereGeometry(.515,36,18,0,PI*2,0,1.02),ca,0,0,.04,h);M(torno([[.5,-.6],[.55,-.2],[.53,.1],[.42,.33]],32,.95,PI*2-1.9),ca,0,0,0,h);
 for(const l of[-1,1]){mecha([[l*.04,.5,.16],[l*.34,.38,.3],[l*.5,.06,.27],[l*.5,-.28,.32],[l*.4,-.56,.44],[l*.48,-.82,.46]],.11,ca,h);mecha([[l*.02,.5,.22],[l*.26,.42,.38],[l*.43,.14,.36],[l*.43,-.18,.4],[l*.35,-.42,.5],[l*.42,-.64,.52]],.07,cb,h)}
 /* véu: aberto na frente, caindo pelas costas */
 M(torno([[.74,-.86],[.67,-.45],[.62,-.1],[.61,.12],[.52,.38],[.29,.56],[0,.61]],36,.82,PI*2-1.64),mat('#74b8ff',{side:T.DoubleSide}),0,0,0,h);
 const ti=M(rosca(.5,.032,44),OURO,0,.28,.03,h);ti.rotation.x=PI/2-.1;M(new T.OctahedronGeometry(.085),luz('#7fd0ff',.5),0,.33,.54,h).scale.y=1.4;
 /* venda com um olho desenhado, que pisca e sorri */
 M(new T.SphereGeometry(.482,40,10,0,PI*2,PI/2-.31,.56),mat('#ffffff',{side:T.DoubleSide}),0,0,.06,h);
 const traco=(c,f)=>{c.strokeStyle=c.fillStyle='#1d4fa8';c.lineCap=c.lineJoin='round';c.lineWidth=15;f(c)},arcoV=(c,y,q)=>{c.beginPath();c.moveTo(46,y);c.quadraticCurveTo(160,q,274,y);c.stroke()};
 Z.vista={aberta:tela(320,192,c=>traco(c,()=>{c.beginPath();c.moveTo(24,100);c.quadraticCurveTo(160,-40,296,100);c.quadraticCurveTo(160,226,24,100);c.closePath();c.fillStyle='#fff';c.fill();c.stroke();c.fillStyle='#4aa8ff';c.beginPath();c.arc(160,98,50,0,7);c.fill();c.fillStyle='#16306b';c.beginPath();c.arc(160,98,28,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(143,79,15,0,7);c.fill()})),fechada:tela(320,192,c=>traco(c,()=>arcoV(c,90,150))),feliz:tela(320,192,c=>traco(c,()=>arcoV(c,130,10)))};
 Z.visao=M(new T.SphereGeometry(.49,24,12,PI/2-.56,1.12,PI/2-.335,.62),new T.MeshBasicMaterial({map:Z.vista.aberta,transparent:true,depthWrite:false}),0,0,.06,h);Z.visao.castShadow=false;
 Z.olhos=[];Z.sob=[];Z.d=braco(cl,pele,-1,g);Z.e=braco(cl,pele,1,g);
 Z.estrelas=Array.from({length:14},()=>halo('#a9d5ff',.2,0,0,0,0,g));
}
{ // pedestal e bola de cristal
 const p=G(0,0,-.75);p.scale.setScalar(.85);M(torno([[.46,.02],[.46,.1],[.3,.18],[.16,.4],[.15,.72],[.3,.9],[.33,.98],[0,.98]],36),PEDRA,0,0,0,p);for(const[y,r]of[[.1,.46],[.97,.33]])M(rosca(r,.022,40),OURO,0,y,0,p).rotation.x=PI/2;
 const b=Z.bola=G(0,1.34,0,p);const v=M(esf(.31,36,26),new T.MeshStandardMaterial({color:'#8fcbff',transparent:true,opacity:.36,roughness:.04,metalness:.15,depthWrite:false}),0,0,0,b);v.renderOrder=2;
 Z.nucleo=M(esf(.12,20,14),luz('#2f8de8',.5),0,0,0,b);Z.nucleo.castShadow=false;Z.nevoa=[0,1,2].map(i=>halo(['#6fbcff','#b9a4ff','#8ff0ff'][i],.42,.4,0,0,0,b));Z.aura=halo('#3d8fe0',1.15,.2,0,0,-.2,b);
 for(let i=0;i<5;i++){const a=i*PI*2/5+.3,c=M(new T.OctahedronGeometry(.075),luz('#5fb0ff',.5),Math.cos(a)*.62,.12,Math.sin(a)*.5,p);c.scale.y=2;c.rotation.z=(i%2-.5)*.4}
}

/* ---------- nichos: dois dormem, o da Vidente ficou vazio ---------- */
const dorme=[];
const nicho=(x,nome,cor,sub='em breve')=>{
 const g=G(x,4,-3.75),arco=(w,h)=>{const s=new T.Shape();s.moveTo(-w,0);s.lineTo(w,0);s.lineTo(w,h-w);s.absarc(0,h-w,w,0,PI);s.closePath();return s};
 const s=arco(.98,2.5);s.holes.push(arco(.8,2.32));M(new T.ExtrudeGeometry(s,{depth:.7,bevelSize:.03,bevelThickness:.03,bevelSegments:2,curveSegments:28}),PEDRA,0,0,-.1,g);
 M(new T.ShapeGeometry(arco(.82,2.34),28),mat('#4a2d60'),0,0,-.08,g);M(cx(2.16,.14,1),PEDRA,0,-.07,.3,g);
 const t=tela(512,128,c=>{c.fillStyle='#170d12';c.fillRect(0,0,512,128);c.strokeStyle='#d9ad5b';c.lineWidth=6;c.strokeRect(5,5,502,118);c.textAlign='center';c.fillStyle='#f0dcb4';c.font='600 62px "Grenze Gotisch",serif';c.fillText(nome,256,62);c.fillStyle='#c9b5a6';c.font='38px "Alegreya Sans",sans-serif';c.fillText(sub,256,105)});
 const p=M(new T.PlaneGeometry(1.36,.34),new T.MeshBasicMaterial({map:t,toneMapped:false}),0,-.19,.86,g);p.castShadow=false;p.rotation.x=-.12;
 halo(cor,2.3,.26,0,1,.05,g);const f=G(0,0,.28,g);f.scale.setScalar(.92);if(sub==='em breve')dorme.push(f);return f};
{
 let f=nicho(-2.2,'Vidente','#4a8ed0','acordada');for(const[x,h]of[[-.45,.3],[-.3,.17],[.42,.24]])vela(x,0,.1,h,f);for(let i=0;i<4;i++){const c=M(new T.OctahedronGeometry(.1+i%2*.05),luz('#5fb0ff',.5),-.12+i*.13,.14,-.1+i%2*.16,f);c.scale.y=1.9;c.rotation.z=(i-1.5)*.16}
 f=nicho(0,'Ampulheta','#d0a03c');for(const y of[.1,1.72]){M(cil(.52,.52,.1,32),OURO,0,y,0,f)}for(let i=0;i<4;i++)M(cil(.03,.03,1.6,8),OURO,Math.cos(i*PI/2+.78)*.44,.9,Math.sin(i*PI/2+.78)*.44,f);M(torno([[.38,.16],[.39,.4],[.25,.72],[.05,.91],[.25,1.1],[.39,1.42],[.38,1.66]],36),vidro('#f3e3b0'),0,0,0,f);const ar=mat('#d8b04e',{emissive:'#80591a',emissiveIntensity:.2});M(new T.ConeGeometry(.33,.34,28),ar,0,.33,0,f);M(new T.ConeGeometry(.22,.3,28),ar,0,1.06,0,f).rotation.x=PI;for(const l of[-1,1]){const o=M(esf(.04),chapa(TINTA),l*.12,1.4,.38,f);o.visible=false;curva(TINTA,.07,.02,2.6,-PI/2,G(l*.13,1.42,.37,f))}
 f=nicho(2.2,'Selo','#c94a43');const fe=mat('#b9a9c9'),fd=mat('#8f7ca6');M(torno([[.4,0],[.36,.5],[.46,1.1],[.36,1.36],[.14,1.42]],32),fd,0,0,0,f);for(const l of[-1,1]){M(esf(.21,20,14),fe,l*.47,1.2,0,f).scale.y=.8;M(cil(.1,.12,.6,16),fd,l*.52,.82,.06,f)}M(cil(.2,.24,.46,24),fe,0,1.6,.02,f);M(esf(.2,24,12),fe,0,1.83,.02,f).scale.y=.6;M(cx(.34,.17,.06),mat('#3a2547'),0,1.63,.21,f);for(const l of[-1,1])curva('#ff9d8a',.045,.015,2.6,-PI/2,G(l*.08,1.65,.23,f));const se=M(cil(.16,.16,.06,24),mat('#ef5350'),0,1.0,.43,f);se.rotation.x=PI/2;M(rosca(.1,.014,6),mat('#f0b4a8'),0,1.0,.47,f);
}

/* ---------- partículas e objetos que voam ---------- */
const ESTRELA=tela(64,64,c=>{c.translate(32,32);c.fillStyle=c.strokeStyle='#fff';c.lineJoin='round';c.lineWidth=7;c.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,q=i%2?11:25;c[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.fill();c.stroke()}),NUVEM=tela(64,64,c=>{c.fillStyle='#fff';c.beginPath();c.arc(32,32,30,0,7);c.fill()});
const LETRAZ=tela(64,64,c=>{c.lineWidth=15;c.lineJoin=c.lineCap='round';for(const[k,w]of[[TINTA,20],['#fff',10]]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(16,14);c.lineTo(48,14);c.lineTo(16,50);c.lineTo(48,50);c.stroke()}});
const sonos=dorme.flatMap((f,i)=>[0,1,2].map(j=>{const z=new T.Sprite(new T.SpriteMaterial({map:LETRAZ,transparent:true,depthWrite:false}));z.f=j/3+i*.15;f.add(z);return z}));
const pts=Array.from({length:110},()=>{const s=halo('#fff',.1,0,0,-5,0,S);s.material.blending=T.NormalBlending;s.vida=0;return s});let pi=0;
const solta=(x,y,z,c,o={})=>{if(calmo)return;const p=pts[pi=(pi+1)%pts.length];p.position.set(x,y,z);p.material.color.set(c);p.material.map=o.f<.5?NUVEM:ESTRELA;p.material.rotation=Math.random()*6;p.v=[(Math.random()-.5)*(o.e??.4),o.vy??.7,(Math.random()-.5)*(o.e??.4)];p.vida=p.tot=o.t??1.4;p.tam=o.s??.14;p.forca=o.f??.9};
const GFOLHA=new T.PlaneGeometry(.2,.28),MFOLHA=new T.MeshStandardMaterial({color:'#f3e6c6',emissive:'#7d6a44',emissiveIntensity:.5,side:T.DoubleSide});
const poeira=Array.from({length:26},()=>{const s=halo('#ffcf8a',.05,.5,(Math.random()-.5)*9,Math.random()*6,(Math.random()-.5)*6,S);s.f=Math.random()*9;return s});
const voos=[];const lanca=(o,a,b,cor,fim)=>{if(calmo){fim?.();return}S.add(o);voos.push({o,a,b,cor,fim,t:0})};
const estouro=(x,y,z,c,n=16)=>{for(let i=0;i<n;i++)solta(x,y,z,c,{e:2.2,vy:.4+Math.random()*1.4,t:1,s:.2})};

/* ---------- vida ---------- */
let foco=OC.quem(),yaw=0,pit=.17,zoom=1,fx=0,mx=0,my=0,larg=1,alt=1;
const est={arcano:'Parado',alquimista:'Parado',vidente:'Parado'},cham={arcano:false,alquimista:false,vidente:false};
const TODOS=[A,Q,Z],QUEM={arcano:A,alquimista:Q,vidente:Z},COR={arcano:'#bd98ff',alquimista:'#8bf07f',vidente:'#84c1ff'};
for(const p of TODOS){p.pose={dx:-.3,dz:-.16,ex:-.3,ez:.16,hx:0,hy:0};p.alvo=p.casa;p.virar=0;p.esp=4+Math.random()*5;p.tf=0;p.festa=0;p.passo=0;p.oi=0;p.mo=0;p.mv=0}
function muda(k,e,chamado=false){
 const ant=est[k];if(ant===e&&chamado===cham[k])return;est[k]=e;const p=QUEM[k];if(ant!==e){p.tf=0;p.mv-=2.4}
 if(e==='Parado'&&ant!=='Parado'){p.festa=calmo?0:1.3;estouro(p.g.position.x,2,p.g.position.z+.4,COR[k])}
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
/* acena quando é escolhido e comemora de braços para cima quando termina */
const gesto=(p,n,dt,t,ocup)=>{if(p.festa>0){p.festa-=dt;const b=Math.sin(t*16)*.2;Object.assign(n,{dx:-.2,ex:-.2,dz:-2.35+b,ez:2.35+b,hx:-.12});return Math.abs(Math.sin(p.festa*7.2))*.34}
 if(p.oi>0){p.oi-=dt;if(!ocup){n.dx=-.2;n.dz=-2.2+Math.sin(t*13)*.35;n.hx=-.05}}return 0};
/* amassa e estica como borracha; volta com uma mola */
const borracha=(p,dt,t,mov,s0)=>{if(calmo){p.c.scale.set(1,1,1);return}p.mv+=(-170*p.mo-9*p.mv)*dt;p.mo+=p.mv*dt;const q=Math.max(-.3,Math.min(.3,p.mo))+Math.sin(t*2.4+s0)*.014+(mov?(Math.abs(Math.sin(p.passo))-.5)*.13:0)+Math.max(0,p.lift-.02)*(p.festa>0?.35:0);p.c.scale.set(1-q*.55,1+q,1-q*.55)};
/* olhos, sobrancelhas e boca conforme o estado */
const rosto=(p,e,dt,t,s0)=>{const pis=!calmo&&(t+s0)%3.7<.13,fel=p.festa>0||p.oi>.25&&e==='Parado',fala=e==='Respondendo',pensa=e==='Pensando'||e==='Pesquisando',at=foco===p.k&&!p.mov;
 const ox=at&&!pensa?mx*.35:pensa?.28*Math.sin(t*1.3):Math.sin(t*.7+s0)*.3,oy=pensa?.34:at?my*.3:e==='Trabalhando'?-.3:0;
 for(const o of p.olhos){o.feliz.visible=fel;o.abre.visible=!fel;o.abre.scale.y=amort(o.abre.scale.y,pis?.06:fala?1.06:1,calmo?99:38,dt);o.pup.position.x=amort(o.pup.position.x,ox*.11,9,dt);o.pup.position.y=amort(o.pup.position.y,oy*.11,9,dt)}
 p.sob.forEach((b,i)=>{const l=i?1:-1;b.position.y=amort(b.position.y,fel?.06:pensa?(i?.08:-.015):fala?.03+Math.sin(t*5)*.025:0,9,dt);b.rotation.z=amort(b.rotation.z,PI/2+(pensa?l*.12-.12:e==='Trabalhando'?l*.03:-l*.14),9,dt)});
 const ab=fel?.95:fala||e==='Trabalhando'&&p===Z?Math.abs(Math.sin(t*9)*.7+Math.sin(t*14.3)*.4):0;
 if(p.boca){p.boca.fala.visible=ab>.12;p.boca.riso.visible=ab<=.12;p.boca.fala.scale.y=p.boca.h*Math.min(1,ab+.1)}
 if(p.jaw)p.jaw.rotation.x=amort(p.jaw.rotation.x,ab*.5,22,dt);
 if(p.vista){const m=fel?p.vista.feliz:pis?p.vista.fechada:p.vista.aberta;if(p.visao.material.map!==m)p.visao.material.map=m;p.visao.rotation.y=amort(p.visao.rotation.y,ox*.22,9,dt);p.visao.rotation.x=amort(p.visao.rotation.x,-oy*.1,9,dt)}};

function vive(dt,t){
 const s=Math.sin;
 { // Arcano
  const{e,mov}=anda(A,dt,t),at=foco==='arcano'&&!mov;let n={dx:-.35+s(t*1.1)*.04,dz:-.18,ex:-.35-s(t*1.1)*.04,ez:.18,hx:at?-my*.15:.04,hy:at?mx*.45:s(t*.5)*.3},r=.95,v=.6,y=.95,l=0;
  if(mov)n={...n,dx:-.3+s(A.passo)*.3,ex:-.3-s(A.passo)*.3,hy:0};
  else if(e==='Pensando'){n={dx:-1.55+s(t*2)*.12,dz:-.5,ex:-1.55-s(t*2)*.12,ez:.5,hx:.12,hy:0};r=1.05;v=3.2;y=1.15;l=.26+s(t*2.6)*.09;if(Math.random()<dt*16)solta(-1.95+(Math.random()-.5)*2,.1,.6+(Math.random()-.5)*1.6,'#a678ff',{vy:1.1,e:.2,s:.17,t:1.7})}
  else if(e==='Respondendo'){n={dx:-1.25+s(t*3.2)*.3,dz:-.35+s(t*1.6)*.2,ex:-1.1+s(t*2.6+1)*.35,ez:.3,hx:.2+s(t*2)*.06,hy:s(t*1.3)*.2};r=1;v=1.5;y=1;l=.04+Math.abs(s(t*4.5))*.05;if(Math.random()<dt*9)solta(-1.95+(Math.random()-.5)*.5,.85,1.45,'#ffd98a',{vy:.9,e:.5,s:.13})}
  else if(e.startsWith('Esperando')){n={dx:-.95,dz:.32,ex:-.95,ez:-.32,hx:0,hy:s(t*.9)*.1};v=.9;y=1.05}
  {const j=gesto(A,n,dt,t,e!=='Parado');if(A.festa>0){r=1.15;v=5;y=1.1;l=j}}
  pose(A,n,dt);A.lift=amort(A.lift,l,A.festa>0?22:5,dt);A.c.position.y=A.lift+(mov?Math.abs(s(A.passo))*.12:0);A.c.rotation.z=mov?s(A.passo)*.09:s(t*1.2)*.018;borracha(A,dt,t,mov,0);rosto(A,e,dt,t,0);
  A.ang+=dt*(A.vel=amort(A.vel??.5,v,3,dt));A.raio=amort(A.raio,r,3,dt);A.orb.position.y=amort(A.orb.position.y,y,3,dt);
  A.cartas.forEach((c,i)=>{const a=A.ang+i*PI*2/3;c.position.set(s(a)*A.raio,s(t*1.4+i*2)*.1,Math.cos(a)*A.raio);c.rotation.set(0,e==='Pensando'?t*3+i:s(a)*.5,s(t+i)*.12)});
  const fl=e==='Respondendo'||e==='Pensando';A.virada=fl?((A.virada??0)+dt*(e==='Respondendo'?1.5:.6))%1.25:amort(A.virada??0,0,5,dt);A.folha.rotation.z=Math.min(1,A.virada)*PI*.97;}
 { // Alquimista
  const{e,mov}=anda(Q,dt,t),at=foco==='alquimista'&&!mov,trab=!mov&&(e==='Respondendo'||e==='Trabalhando');let n={dx:-.3+s(t*1.2)*.05,dz:-.15,ex:-1.05+s(t*1.2)*.04,ez:.12,hx:at?-my*.15:.05,hy:at?mx*.45:s(t*.6+2)*.35},l=0,ent=0;
  if(mov)n={...n,dx:-.2+s(Q.passo)*.5,hy:0};
  else if(e==='Pensando'){n={dx:-1.75+s(t*5)*.06,dz:.3,ex:-1.15,ez:.12,hx:.04+s(t*1.4)*.08,hy:s(t*1.1)*.35};if(Math.random()<dt*5)solta(1.57,1.25,1.34,'#8bf07f',{vy:.6,e:.2,s:.12})}
  else if(trab){const c=t%3.4;if(c<1.7){ent=s(c/1.7*PI);n={dx:-1.1+s(t*9)*.12,dz:.1+Math.cos(t*9)*.14,ex:-1.45-ent*.2,ez:-.28*ent,hx:.28,hy:-.25}}else n={dx:-1.25+s(t*11)*.16,dz:.05+Math.cos(t*11)*.18,ex:-1.5+s(t*13)*.12,ez:.15+s(t*17)*.08,hx:.2,hy:s(t*2)*.3};
   if(Math.random()<dt*9)solta(1.57+(Math.random()-.5)*.15,1.25,1.34,Math.random()<.25?'#ffd98a':'#8bf07f',{vy:.7+Math.random()*.5,e:1.1,s:.15,t:1.3});if(ent>.6&&Math.random()<dt*30)solta(1.72,1.4,1.2,'#9df291',{vy:-.7,e:.05,s:.1,t:.4})}
  {const j=gesto(Q,n,dt,t,e!=='Parado');if(Q.festa>0)l=j;else if(trab)l=Math.abs(s(t*7))*.05}
  pose(Q,n,dt,trab?12:7);Q.lift=amort(Q.lift,l,22,dt);Q.c.position.y=Q.lift+(mov?Math.abs(s(Q.passo))*.12:0);Q.c.rotation.z=mov?s(Q.passo)*.1:trab?s(t*7)*.035:s(t*1.3+2)*.018;borracha(Q,dt,t,mov,2);rosto(Q,e,dt,t,2);
  Q.pes.forEach((p,i)=>p.rotation.x=amort(p.rotation.x,mov?s(Q.passo+i*PI)*.6:(e==='Pensando'&&i?-Math.max(0,s(t*7))*.22:0),14,dt));
  Q.sup.rotation.set(-Q.pose.ex,0,-Q.pose.ez+ent*1.35);
  const f=trab?1.1+s(t*9)*.5:.45;Q.gr.liq.material.emissiveIntensity=amort(Q.gr.liq.material.emissiveIntensity,f,8,dt);Q.tripe.rotation.z=trab?s(t*31)*.018:0;
  const vb=trab?2.3:.6;for(const b of bolhas){b[3]+=dt*vb*.6;if(b[3]>1){b[3]=0;b[1]=Math.random()*7;b[2]=Math.random()*.3}b[0].position.set(Math.cos(b[1])*b[2],.75+b[3]*.1,s(b[1])*b[2]);b[0].scale.setScalar(.3+b[3]*1.1)}
  if(Math.random()<dt*(trab?7:1.5))solta(3.2+(Math.random()-.5)*.4,.95,-1.15,'#6fcf68',{vy:.6,e:.2,s:.4,t:2.2,f:.35})}
 { // Vidente
  const{e,mov}=anda(Z,dt,t),at=foco==='vidente'&&!mov,busca=!mov&&(e==='Pesquisando'||e==='Pensando'),fala=!mov&&(e==='Respondendo'||e==='Trabalhando');
  let n={dx:-1.12+s(t*1.1)*.07,dz:.06+s(t*.8)*.06,ex:-1.12-s(t*1.1)*.07,ez:-.06-s(t*.8)*.06,hx:at?.08-my*.12:.16,hy:at?mx*.4:s(t*.45)*.22},l=0,y=1.3,br=.5,est_=0,g=.5;
  if(mov)n={...n,dx:-.3+s(Z.passo)*.25,ex:-.3-s(Z.passo)*.25,hx:0,hy:0};
  else if(busca){n={dx:-1.75+s(t*1.8)*.14,dz:-.5+s(t*2.3)*.1,ex:-1.75-s(t*1.8)*.14,ez:.5-s(t*2.3)*.1,hx:-.12+s(t*1.2)*.05,hy:s(t*.9)*.12};l=.16+s(t*1.7)*.05;y=1.42+s(t*2)*.04;br=.95;est_=1;g=3;
   if((Z.pag=(Z.pag??.2)-dt)<0){Z.pag=.5;const a=(Math.random()<.5?-1:1)*(1+Math.random()*2.8);lanca(M(GFOLHA,MFOLHA),V(a,.7+Math.random()*2.2,-3.3),V(0,1.25,-.75),'#a9d5ff',()=>estouro(0,1.25,-.75,'#84c1ff',4))}}
  else if(fala){const c=t*1.7;n={dx:-1.35+s(c)*.22,dz:-.1+Math.cos(c)*.3,ex:-1.35+s(c+PI)*.22,ez:.1+Math.cos(c)*.3,hx:.2+s(t*1.6)*.06,hy:s(t*1.1)*.22};y=1.36+s(t*2.4)*.04;br=.8;l=Math.abs(s(t*4.2))*.05;est_=.55;g=1.6;if(Math.random()<dt*12)solta((Math.random()-.5)*.4,1.35,-.5,'#a9d5ff',{vy:.9,e:.6,s:.14})}
  {const j=gesto(Z,n,dt,t,e!=='Parado');if(Z.festa>0){l=j;y=1.42;br=.95;est_=1}}
  if(Z.chega>0){ // acorda: desce do nicho até o posto
   Z.chega=Math.max(0,Z.chega-dt/3.2);const q=1-Z.chega,u=q*q*(3-2*q);Z.g.position.set(-2.2*(1-u),4.02*(1-u)+s(u*PI)*.5,-3.45+(1.7*u));Z.yaw=0;n.dx=n.ex=-1.1;n.dz=-.9;n.ez=.9;est_=1;if(Math.random()<dt*22)solta(Z.g.position.x,Z.g.position.y+.2,Z.g.position.z,'#84c1ff',{e:.9,vy:-.3,s:.24});if(!Z.chega){Z.g.position.copy(Z.casa);estouro(0,1.4,-1.2,'#84c1ff',26)}}
  pose(Z,n,dt);Z.lift=amort(Z.lift,l,Z.festa>0?22:6,dt);Z.c.position.y=Z.lift+(mov?Math.abs(s(Z.passo))*.1:0);Z.c.rotation.z=mov?s(Z.passo)*.08:s(t*1.1+4)*.02;borracha(Z,dt,t,mov,4);rosto(Z,e,dt,t,1.2);
  Z.bola.position.y=amort(Z.bola.position.y,y,3,dt);Z.giro=(Z.giro??0)+dt*(Z.vg=amort(Z.vg??.5,g,3,dt));Z.nevoa.forEach((m,i)=>{const a=Z.giro*(1+i*.3)+i*2.1;m.position.set(s(a)*.13,Math.cos(a*1.3)*.1,Math.cos(a)*.13)});
  const M1=Z.nucleo.material;M1.emissiveIntensity=amort(M1.emissiveIntensity,br+s(t*5)*.2,4,dt);Z.aura.material.opacity=amort(Z.aura.material.opacity,.1+br*.07,4,dt);
  Z.ce=amort(Z.ce??0,est_,3,dt);Z.estrelas.forEach((p,i)=>{const a=Z.giro*.6+i*PI*2/14,r=1.05+(i%3)*.16;p.position.set(s(a)*r,1.45+s(a*2+i)*.42,Math.cos(a)*r);p.material.opacity=Z.ce*(.6+s(t*4+i*1.7)*.35)})}
 const liga=(c,k,l)=>{const b=est[k]!=='Parado';c.material.opacity=amort(c.material.opacity,b?.95:foco===k?.45:.14,4,dt);c.rotation.z+=dt*(b?.7:.08);l.intensity=amort(l.intensity,b?2.6+s(t*5)*.5:foco===k?1.4:.7,5,dt)};
 liga(circA,'arcano',luzA);liga(circQ,'alquimista',luzQ);liga(circZ,'vidente',luzZ);
 for(const[f,b,o]of chamas){const q=1+s(t*11+o)*.1+s(t*23+o*2)*.07;if(f!==b)f.scale.y=1.9*q;b.material.opacity=.5*q}luzVela.intensity=9+s(t*9)*1+s(t*21)*.7;
 for(const z of sonos){const q=(t*.28+z.f)%1;z.position.set(.3+q*.35+s(q*9)*.05,1.75+q*.6,.45);z.scale.setScalar(.12+q*.16);z.material.opacity=calmo?.8:s(q*PI)}
 dorme.forEach((f,i)=>{const q=s(t*1.5+i)*.022;f.scale.set(.92*(1-q*.6),.92*(1+q),.92*(1-q*.6));f.rotation.y=s(t*.25+i*2)*.06});
 for(const p of pts)if(p.vida>0){p.vida-=dt;p.position.x+=p.v[0]*dt;p.position.y+=p.v[1]*dt;p.position.z+=p.v[2]*dt;const q=Math.max(0,p.vida/p.tot);p.material.opacity=q*p.forca;p.scale.setScalar(p.tam*(1.5-q*.5))}
 for(const p of poeira){p.position.y+=dt*.08;p.position.x+=s(t*.4+p.f)*dt*.08;if(p.position.y>6.5)p.position.y=0;p.material.opacity=.25+s(t+p.f)*.2}
 for(let i=voos.length;i--;){const w=voos[i];w.t+=dt/1.15;const q=Math.min(1,w.t),u=q*q*(3-2*q);w.o.position.lerpVectors(w.a,w.b,u);w.o.position.y+=s(u*PI)*1.3;w.o.rotation.y+=dt*9;if(Math.random()<dt*17)solta(w.o.position.x,w.o.position.y,w.o.position.z,w.cor,{vy:.05,e:.5,s:.2,t:.8});if(q>=1){S.remove(w.o);voos.splice(i,1);w.fim?.()}}
}

/* ---------- câmera e etiquetas ---------- */
const tags={arcano:document.getElementById('n-arcano'),alquimista:document.getElementById('n-alquimista'),vidente:document.getElementById('n-vidente')},v3=V(0,0,0);
function camera(dt){
 fx=amort(fx,foco==='arcano'?-.2:foco==='alquimista'?.2:0,2.5,dt);const tg=Math.tan(19*PI/180),d=Math.max(3.8/(tg*cam.aspect),3.8/tg)*zoom,ty=2.85-(1-zoom)*2.6,y=yaw+(calmo?0:mx*.05);
 cam.position.set(fx+d*Math.sin(y)*Math.cos(pit),ty+d*Math.sin(pit),-.2+d*Math.cos(y)*Math.cos(pit));cam.lookAt(fx,ty,-.2);S.fog.near=d+3;S.fog.far=d+20;
 cam.updateMatrixWorld();for(const p of TODOS){v3.set(p.g.position.x,p.g.position.y+(p===Z?2.66:3.02)+p.lift*ALTO,p.g.position.z).project(cam);const e=tags[p.k],w=e.offsetWidth/2+6;e.style.visibility=p.chega>0?'hidden':'';e.style.transform=`translate(-50%,-100%) translate(${Math.max(w,Math.min(larg-w,(v3.x+1)/2*larg)).toFixed(1)}px,${Math.max(e.offsetHeight+4,(1-v3.y)/2*alt).toFixed(1)}px)`}}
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

contorna(S);caixa.prepend(el);caixa.classList.add('tres');
const ro=new ResizeObserver(mede);ro.observe(caixa);mede();if(!calmo)ciclo();
/* na primeira visita com a Vidente, ela acorda e desce do nicho */
let viu=true;try{viu=!!localStorage.getItem('oc-vidente');localStorage.setItem('oc-vidente','1')}catch{}
if(!viu&&!calmo){Z.chega=1;Z.g.position.set(-2.2,4.02,-3.45)}
return{estado:muda,foco(k){if(foco!==k&&k!==undefined){const p=QUEM[k];p.oi=calmo?0:1.5;p.mv+=2.2}foco=k;if(calmo)pinta()}};
}

if(T&&OC){const pronto=document.fonts?Promise.race([Promise.all([document.fonts.load('600 56px "Grenze Gotisch"'),document.fonts.load('30px "Alegreya Sans"')]),new Promise(r=>setTimeout(r,2500))]).catch(()=>{}):Promise.resolve();
 pronto.then(()=>{try{OC.liga(cria())}catch(e){console.warn('Sala 3D indisponível, usando os desenhos 2D.',e);caixa.classList.remove('tres');document.getElementById('tela3d')?.remove()}})}
}
