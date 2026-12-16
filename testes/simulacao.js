/* Simula as funções do claude.ai (respostas, banco e usuário) para testar a página localmente.
   Abra /teste       sala 3D
   Abra /teste?2d    sem WebGL, para ver os desenhos 2D
   Mensagens especiais: "falhe" provoca um erro, "nega" recusa a permissão,
   no Arcano, "site" chama o Alquimista e "pesquis" chama a Vidente.
   No console, window.lento = 5000 atrasa as respostas. */
if(location.search=='?2d')HTMLCanvasElement.prototype.getContext=()=>null;
const W=ms=>new Promise(r=>setTimeout(r,ms));const store=new Map();let subs=[];
const snap=()=>({metadata:{fromCache:false},docs:[...store].map(([id,v])=>({id,data:()=>Object.freeze(JSON.parse(v))}))});
const fire=()=>subs.forEach(f=>f(snap()));window.calls=[];window.store=store;
const sample=async(input,o)=>{calls.push({input,web:o.webSearch,tools:!!o.tools});await W(window.lento||700);const q=input.at(-1).content;
 if(q.includes('falhe'))throw{code:'upstream_error',message:'x'};
 if(q.includes('nega'))throw{code:'not_granted',message:'x'};
 const usa=(n,t)=>o.tools?.find(x=>x.name===n)?.execute({tarefa:t},{signal:o.signal});
 await Promise.all([q.includes('site')&&usa('chamar_alquimista','Criar um site simples em HTML'),q.toLowerCase().includes('pesquis')&&usa('chamar_vidente','Pesquisar referências atuais')]);
 const full=q.includes('Tarefa:')?'Fórmula pronta.\n\n```html\n<h1>Olá, mundo</h1>\n<p>'+'linha longa '.repeat(20)+'</p>\n```\n\nNão executei o código.':'O plano tem **três** passos:\n\n1. Definir o objetivo\n2. Construir\n3. Conferir\n\n| Etapa | Quem |\n|---|---|\n| Código | Alquimista |\n\n<img src=x onerror="window.xss=1"> [mau](javascript:alert(1)) [bom](https://example.com)';
 for(let i=20;i<full.length+20;i+=20){await W(25);if(o.signal?.aborted)throw{code:'cancelled',text:full.slice(0,i)};o.onText({text:full.slice(0,i)})}
 return{text:full,truncated:false,sources:o.webSearch?[{url:'https://example.com',title:'Fonte <b>'}]:undefined}};
sample.limits=async()=>({tools:{maxCount:5},webSearch:true});
const db={collection:p=>({onSnapshot(f){subs.push(f);setTimeout(()=>f(snap()),50)},doc:id=>({async set(v){store.set(id,JSON.stringify(v));await W(20);fire()},async delete(){store.delete(id);fire()}})})};
window.claude={use:async n=>({sample,db,user:{id:async()=>'u1'}}[n])};
