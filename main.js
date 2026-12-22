/* Loja, acompanhamento e planner da Lotus Bloom.
   Pedidos, preços e estoque ficam no banco (nuvem.js); o planner fica neste navegador ("lotus-loja"). */
import {banco,temFirebase} from './nuvem.js';
import {calculaVitrine,paraTela} from './precos.js';
import PADRAO from './precos-padrao.json';

/* preços da vitrine: os que o painel publicou; se não chegarem em 3 segundos, os últimos conhecidos */
window.LB_PRECOS=PADRAO;
try{const s=await Promise.race([banco.doc('vitrine/precos').get(),new Promise((ok,no)=>setTimeout(no,3000))]);if(s.exists)window.LB_PRECOS=paraTela(s.data())}catch(e){}

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const R=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const brl=n=>Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const pad=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,today=iso(new Date());
const LBP=Object.assign({atualizado:'',produtos:{}},window.LB_PRECOS),preco=(k,c='essencial')=>(LBP.produtos[k]||{})[c]??null;
const dias=n=>{const x=new Date();x.setDate(x.getDate()+n);return iso(x)};
/* pedido inventado, só para testar o acompanhamento; não aparece no painel */
const EX={id:'LB-EXEMPLO',item:'Caderno A6',valor:preco('cadernoA6'),etapa:1,data:dias(-5),resumo:[['Miolo','Pautado'],['Folhas','80 folhas'],['Encadernação','Wire-o 3/4" branco'],['Acabamento','Essencial']],obs:''};
const DEF={orders:[],posts:[],habits:[],books:[],days:{},week:{},balance:{},xp:0,goal:8,mode:null};
let S=structuredClone(DEF),canSave=true;
try{Object.assign(S,JSON.parse(localStorage.getItem('lotus-loja')||'{}'));localStorage.setItem('lotus-loja-t','1')}catch(e){canSave=false}
S.orders=S.orders.filter(o=>o.v===2);
const save=()=>{try{localStorage.setItem('lotus-loja',JSON.stringify(S))}catch(e){canSave=false}};
const day=()=>S.days[today]??={water:0,sleep:null,done:[],diary:'',energy:0};
$$('[data-storage]').forEach(e=>e.textContent=canSave?'O que você registrar no planner fica salvo só neste navegador.':'Demonstração: este ambiente não salva o que for digitado.');

/* céu, sol e lua */
const hills='<svg class="hills" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40C200 0 400 10 620 34S1000 40 1200 10V90H0Z"/><path d="M0 62C240 24 460 40 700 56S1040 50 1200 36V90H0Z"/><path d="M0 72C260 56 520 80 760 70S1060 60 1200 68V90H0Z"/></svg>';
const clouds=(top)=>[0,1,2].map(i=>`<i class="cloud" style="top:${top+i*38}px;left:0;animation-duration:${42+i*13}s;animation-delay:-${11+i*17}s;scale:${1-i*.2};opacity:${.85-i*.2}"></i>`).join('');
const stars=Array.from({length:22},(_,i)=>`<i style="left:${(i*47+9)%97}%;top:${(i*29+7)%88}%;animation-delay:-${i%7}s"></i>`).join('');
$$('[data-scene]').forEach(sc=>{sc.insertAdjacentHTML('afterbegin',`<div class="skyband">${clouds(44)}<div class="stars">${stars}</div><div class="modes"><button data-mode="day">Dia</button><button data-mode="night">Noite</button><button data-mode="">Auto</button></div><button class="orb"></button></div>`);sc.insertAdjacentHTML('beforeend',hills)});
$$('[data-divider]').forEach(d=>{d.className='divider';d.innerHTML=hills+'<i class="cloud" style="left:0;animation-delay:-25s"></i>'});
const byHour=()=>{const h=new Date().getHours();return h>=5&&h<8?'dawn':h<17&&h>=8?'day':h>=17&&h<19?'dusk':'night'};
const POS={dawn:[14,78],day:[34,42],dusk:[84,74],night:[62,44]};
function sky(name,move=true){document.documentElement.dataset.sky=name;const night=name==='night';
 $$('.orb').forEach(o=>{o.classList.toggle('moon',night);o.setAttribute('aria-label',night?'Lua: tocar muda para o dia':'Sol: tocar muda para a noite');if(move){o.style.left=POS[name][0]+'%';o.style.top=POS[name][1]+'%'}});
 $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',(S.mode||'')===b.dataset.mode))}
function setMode(m){S.mode=m||null;save();sky(S.mode||byHour())}
$$('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
$$('.orb').forEach(o=>{let start=null,moved=false;
 o.onpointerdown=e=>{e.preventDefault();o.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY];moved=false};
 o.onpointermove=e=>{if(!start)return;if(Math.hypot(e.clientX-start[0],e.clientY-start[1])<6&&!moved)return;moved=true;o.classList.add('drag');
  const r=o.parentElement.getBoundingClientRect(),x=Math.min(92,Math.max(8,(e.clientX-r.left)/r.width*100)),y=Math.min(86,Math.max(30,(e.clientY-r.top)/r.height*100));
  o.style.left=x+'%';o.style.top=y+'%';sky(y>72?'night':y>60?'dusk':'day',false)};
 o.onpointerup=()=>{if(!start)return;start=null;o.classList.remove('drag');const cur=document.documentElement.dataset.sky;
  setMode(moved?(cur==='night'?'night':cur==='dusk'?'dusk':'day'):(cur==='night'?'day':'night'))};
 o.onpointercancel=()=>{start=null;o.classList.remove('drag');sky(S.mode||byHour())};
 o.onclick=e=>{if(e.detail===0)setMode(document.documentElement.dataset.sky==='night'?'day':'night')}});
if(!R)addEventListener('pointermove',e=>{const x=(e.clientX/innerWidth-.5)*14;$$('.scene .hills').forEach(h=>h.style.translate=x+'px 0')},{passive:true});
const hi=()=>{const h=new Date().getHours();return h<12?'Bom dia':h<18?'Boa tarde':'Boa noite'};
const longDate=new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
$('#hello').textContent=`${hi()}. ${longDate[0].toUpperCase()+longDate.slice(1)}, papelaria feita à mão em Taquarituba.`;
$('#greet').textContent=`${hi()}, Leticia`;
$('#arch').onclick=()=>{const b=$('#bloom'),n=b.cloneNode(true);b.replaceWith(n)};

/* navegação e abas */
const PUB=[['loja','Loja'],['montar','Monte seu caderno'],['acompanhar','Acompanhar'],['entrar','Entrar']],INT=[['painel','Painel'],['planner','Planner 2027'],['identidade','Identidade'],['loja','Ver a loja'],['sair','Sair']];
let dentro=false,sabe=false,querPainel=false;
const INTERNAS=['painel','planner','identidade'],pedida=location.hash.slice(1);
function menu(id){const L=dentro&&INTERNAS.includes(id)?INT:PUB.map(x=>x[0]==='entrar'&&dentro?['painel','Painel']:x);
 $('#nav').className=L===INT?'int':'pub';$('#nav').innerHTML=L.map(([k,t])=>`<button data-go="${k}" class="${k===id?'on':''}"${k===id?' aria-current="page"':''}>${t}</button>`).join('')}
function go(id,grava=true){
 if(id==='sair'){banco.sair();id='loja'}
 if(!$('main>section#'+CSS.escape(id))||(id==='recebido'&&!ultimo))id='loja';
 if(INTERNAS.includes(id)&&!dentro)id='entrar';
 $$('main>section').forEach(s=>s.classList.toggle('on',s.id===id));menu(id);
 $('#rodape').style.display=id==='montar'||INTERNAS.includes(id)?'none':'';
 if(id==='montar'){abreMontador();medeTopo()}
 if(id==='painel'){medeTopo();const q=$('#gestao');if(!q.getAttribute('src'))q.src='painel.html'}
 if(grava&&location.hash!=='#'+id)try{history.replaceState(null,'','#'+id)}catch(e){}
 scrollTo({top:0,behavior:'instant'})}
const medeTopo=()=>document.documentElement.style.setProperty('--topo',$('header').offsetHeight+'px');addEventListener('resize',medeTopo);
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]'),r=e.target.closest('[data-rola]');if(g)go(g.dataset.go);else if(r)$('#'+r.dataset.rola).scrollIntoView()});
addEventListener('hashchange',()=>go(location.hash.slice(1)||'loja',false));
if(!temFirebase){$('#bEntrar').textContent='Entrar na demonstração';$('#eMsg').textContent='O Firebase ainda não está ligado: por enquanto, os dados ficam só neste navegador.'}
$('#bEntrar').onclick=async()=>{querPainel=true;$('#eMsg').textContent='';try{await banco.entrar()}catch(e){querPainel=false;$('#eMsg').textContent='O login não foi concluído. Tente de novo.'}};
banco.aoMudar((ok,msg)=>{const estava=dentro;dentro=ok;const aqui=$('main>section.on')?.id;
 if(msg)$('#eMsg').textContent=msg;
 if(ok&&!estava)vigia();
 if(!ok&&estava){$('#gestao').removeAttribute('src');desliga();paraVigia()}
 if(ok&&(querPainel||(!sabe&&INTERNAS.includes(pedida))))go(querPainel?'painel':pedida);else if(!ok&&INTERNAS.includes(aqui))go('entrar');else menu(aqui||'loja');
 querPainel=false;sabe=true});

/* montador 3D, numa página própria dentro do quadro */
let ultimo=null,pronto=false,aAbrir=null;
function abreMontador(cfg){const q=$('#quadro');if(cfg)aAbrir=cfg;if(!q.getAttribute('src')){pronto=false;q.src='montador.html'}else if(pronto&&aAbrir)manda()}
const manda=()=>{$('#quadro').contentWindow.postMessage({tipo:'abrir',...aAbrir},'*');aAbrir=null};
addEventListener('message',e=>{if(e.source!==$('#quadro').contentWindow||!e.data)return;
 if(e.data.tipo==='pronto'){pronto=true;if(aAbrir)manda()}
 if(e.data.tipo==='pedido'){const p=e.data,t=x=>String(x??'').slice(0,1500);
  novoPedido({id:t(p.codigo),cliente:t(p.cliente),fone:t(p.fone),obs:t(p.obs),nome:t(p.item),item:t(p.item)+(p.qtd>1?` (${+p.qtd} unidades)`:''),qtd:Math.max(1,+p.qtd||1),tam:t(p.tam),lux:!!p.lux,valor:typeof p.valor==='number'?p.valor:null,consulta:!!p.consulta,
   resumo:(p.resumo||[]).map(([a,b])=>[t(a),t(b)]),linhas:(p.linhas||[]).map(l=>({t:t(l.t),v:typeof l.v==='number'?l.v:null})),img:/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.img)?p.img:''});
  $('#quadro').removeAttribute('src')}});

/* o painel roda no quadro e pede os dados a esta página, que é quem fala com o banco */
const COLS=/^(pedidos|insumos|produtos|equipamentos|config|fotos)(\/[\w.-]+)?$/,falha=e=>String((e&&(e.code||e.message))||e||'erro');
let paradas=[];const desliga=()=>{paradas.forEach(f=>{try{f&&f()}catch(e){}});paradas=[]};
addEventListener('message',async e=>{const q=$('#gestao').contentWindow,m=e.data;if(!q||e.source!==q||!m||m.tipo!=='nuvem'||!dentro)return;
 const diz=r=>q.postMessage({tipo:'nuvem',id:m.id,sub:m.sub,...r},'*'),db=banco;
 if(m.op==='ligar'){desliga();return diz({ok:true})}
 if(!COLS.test(m.path))return diz({erro:'sem acesso'});
 try{
  if(m.op==='ouvir'){const ref=m.col?db.collection(m.path):db.doc(m.path);
   paradas.push(ref.onSnapshot(s=>diz({cache:!!(s.metadata&&s.metadata.fromCache),...(m.col?{docs:s.docs.map(x=>x.data())}:{doc:s.exists?s.data():null})}),x=>diz({erro:falha(x)})));return}
  const ref=db.doc(m.path);
  if(m.op==='set')await ref.set(m.data);else if(m.op==='delete'){await ref.delete();const [c,id]=m.path.split('/');if(c==='pedidos')await Promise.all(['fotos/','acompanhar/'].map(x=>db.doc(x+id).delete()))}else if(m.op==='get'){const s=await ref.get();return diz({doc:s.exists?s.data():null})}
  diz({ok:true})}catch(x){diz({erro:falha(x)})}});

/* pedidos vindos da loja: entram em "Novo" no painel, no formato dele. O número (#) é dado pelo painel. */
const norma=c=>String(c).trim().toUpperCase();
const PID={'A5':'prod-agenda-a5','A6':'prod-caderno-a6-sem-caneta','B5/Colegial':'prod-caderno-colegial'};
/* parte sorteada do código: 10 letras e números, sem os que confundem (0, O, 1, I, L) */
const sorteio=()=>[...crypto.getRandomValues(new Uint8Array(10))].map((n,i)=>(i===5?'-':'')+'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[n%31]).join('');
const paraAcomp=p=>{const v=p.items.reduce((t,i)=>t+i.qty*i.price,0)+(p.ship||0)-(p.disc||0);
 return{id:p.id,item:p.items.map(i=>(i.qty>1?i.qty+' x ':'')+i.name).join(', ').slice(0,200),valor:v>0?Math.round(v*100)/100:null,consulta:!!p.loja.consulta,resumo:p.loja.resumo,data:p.created,status:p.status}};
let fila=Promise.resolve();
const sobe=()=>fila=fila.then(async()=>{
 for(const o of S.orders.filter(o=>!o.subiu)){const q=o.qtd||1,pid=o.valor!=null&&PID[o.tam]||null;
  const p={id:o.id,num:0,client:o.cliente.slice(0,120),phone:(o.fone||'').slice(0,40),created:o.data,due:o.prazo,status:'novo',
   items:[{pid,name:(o.nome||o.item).replace(/ · (Luxo|Essencial)$/,pid?'':'$&').slice(0,200),qty:q,price:o.valor==null?0:Math.round(o.valor/q*100)/100,acab:o.lux?'luxo':'essencial',specs:{},det:''}],
   ship:0,disc:0,paid:0,notes:(o.obs||'').slice(0,1500),ded:null,loja:{codigo:o.id,resumo:o.resumo.map(([t,v])=>({t,v})),consulta:!!o.consulta,foto:!!o.img},_u:Date.now()};
  await banco.grava([['pedidos/'+o.id,p],['acompanhar/'+o.id,paraAcomp(p)],...(o.img?[['fotos/'+o.id,{id:o.id,img:o.img}]]:[])]);
  o.subiu=true;save()}});
async function novoPedido(o){o.id=o.id.split('-').slice(0,2).join('-')+'-'+sorteio();
 S.orders.unshift({v:2,etapa:0,data:today,prazo:dias(15),...o});save();ultimo=o.id;
 $('#rCod').textContent=o.id;$('#rTxt').textContent=(o.valor==null?'O valor vai ser fechado na conversa.':`Valor estimado: ${brl(o.valor)}${o.consulta?' mais os itens a consultar':''}.`)+' O ateliê confirma tudo antes de pedir o sinal.';
 $('#rMsg').textContent='Enviando...';go('recebido');
 try{await sobe();$('#rMsg').textContent=''}catch(e){fila=Promise.resolve();$('#rMsg').textContent='O pedido ainda não chegou ao ateliê. Confira a internet e recarregue a página para enviar de novo.'}}
sobe().catch(()=>{fila=Promise.resolve()});

/* com o painel aberto: numera pedidos novos, atualiza o acompanhamento e publica os preços da vitrine */
let vigias=[];const paraVigia=()=>{vigias.forEach(f=>f());vigias=[]};
function vigia(){paraVigia();const feito={},C={},erro=()=>{};let pub='',numerando=Promise.resolve();
 vigias.push(banco.collection('pedidos').onSnapshot(s=>{if(s.metadata.fromCache)return;const L=s.docs.map(x=>x.data());
  let n=L.reduce((m,x)=>Math.max(m,x.num||0),0);
  L.filter(p=>!p.num).sort((a,b)=>(a._u||0)-(b._u||0)).forEach(p=>{p.num=++n;p._u=Date.now();numerando=numerando.then(()=>banco.doc('pedidos/'+p.id).set(p)).catch(erro)});
  L.filter(p=>p.loja).forEach(p=>{const a=paraAcomp(p),t=JSON.stringify(a);if(feito[p.id]===t)return;feito[p.id]=t;banco.doc('acompanhar/'+p.id).set(a).catch(erro)})},erro));
 const publica=()=>{if(!C.produtos||!C.insumos)return;$('#importa').hidden=C.produtos.length>0;if(!C.produtos.length)return;
  const v=calculaVitrine(C.produtos,C.insumos),t=JSON.stringify(v);if(t===pub)return;pub=t;window.LB_PRECOS=paraTela(v);banco.doc('vitrine/precos').set({...v,atualizado:new Date().toLocaleDateString('pt-BR')}).catch(erro)};
 ['produtos','insumos'].forEach(c=>vigias.push(banco.collection(c).onSnapshot(s=>{if(s.metadata.fromCache)return;C[c]=s.docs.map(x=>x.data());publica()},erro)))}
$('#impDados').onchange=async e=>{const m=$('#impMsg');try{const j=JSON.parse(await e.target.files[0].text()),L=[];
  for(const c of ['config','equipamentos','insumos','produtos','pedidos'])for(const [id,d] of Object.entries(j[c]||{}))L.push([c+'/'+id,d]);
  if(!L.length)throw 0;m.textContent='Importando...';await banco.grava(L);m.textContent=''}catch(x){m.textContent=x&&x.code?'O banco recusou a importação: '+x.code:'Este arquivo não é o dados-do-atelie.json.'}e.target.value=''};

$('#rCopia').onclick=()=>copy(ultimo,$('#rMsg'),'Código copiado.');
$('#rVer').onclick=()=>{$('#bCod').value=ultimo;go('acompanhar');busca()};
async function busca(){const k=norma($('#bCod').value),r=$('#bRes');let o=k===EX.id?EX:S.orders.find(x=>norma(x.id)===k);
 if(k!==EX.id&&/^[\w-]+$/.test(k)){r.innerHTML='<p class="ped">Procurando...</p>';
  try{await fila.catch(()=>{});const s=await banco.doc('acompanhar/'+k).get();
   if(s.exists){const p=s.data();o={id:k,item:p.item,data:p.data,valor:p.valor,consulta:p.consulta&&p.status==='novo',resumo:p.resumo.map(x=>[x.t,x.v]),obs:o&&o.obs,img:o&&o.img,etapa:Math.max(0,['novo','producao','pronto','entregue'].indexOf(p.status))}}
   else if(o&&o.subiu)o=null}catch(e){if(!o){r.innerHTML='<p class="ped">Não consegui consultar agora. Tente de novo em alguns instantes.</p>';return}}
  if(norma($('#bCod').value)!==k)return}
 if(!o){r.innerHTML='<p class="ped">Não encontrei esse código. Confira se digitou igual ao que apareceu no envio.</p>';return}
 const e=o.etapa||0;
 r.innerHTML=`<div class="ped"><h3>${esc(o.item)}</h3><p class="muted">Pedido ${esc(o.id)} · enviado em ${d(o.data)}</p>
 <ol class="trilha">${STAGES.map((s,i)=>`<li class="${i<e?'foi':i===e?'ja':''}"${i===e?' aria-current="step"':''}>${s}</li>`).join('')}</ol>
 ${detalhe(o)}</div>`}
$('#fBusca').onsubmit=e=>{e.preventDefault();busca()};
$('#bEx').textContent='LB-EXEMPLO';$('#bEx').onclick=()=>{$('#bCod').value='LB-EXEMPLO';busca()};

/* abas */
$$('[data-tabs]').forEach(t=>{const bs=[...t.children];const pick=b=>{bs.forEach(x=>{x.setAttribute('aria-pressed',x===b);$('#'+x.dataset.pane).classList.toggle('on',x===b)});if(b.dataset.pane==='p-equ')rings(true)};bs.forEach(b=>b.onclick=()=>pick(b));setTimeout(()=>pick(bs[0]))});

/* vitrine */
const apartir=(k)=>preco(k)==null?'valor fechado <b>na encomenda</b>':`a partir de <b>${brl(preco(k))}</b>`;
$('#pData').textContent=LBP.atualizado?', cadastro de '+LBP.atualizado:'';
/* [nome, descrição, preço, abrir o montador com..., ou peça do formulário] */
const prods=[
 ['Agenda 2027','Agenda A5 com nome na capa. O miolo pode ser um dia por página, dois dias ou de atendimentos.',apartir('agendaA5')+(preco('agendaA5','luxo')!=null?`<br>acabamento Luxo por <b>${brl(preco('agendaA5','luxo'))}</b>`:''),{size:'A5',tpl:'doisc',lux:false}],
 ['Caderno A6','O tamanho de bolsa: para anotar, presentear e levar para todo lugar.',apartir('cadernoA6'),{size:'A6',tpl:null,lux:false}],
 ['Caderno colegial','Capa dura com cantoneiras, elástico e tassel já no preço.',apartir('colegial'),{size:'B5/Colegial',tpl:'diaria',lux:false}],
 ['Calendário e caderneta','Calendário com as suas fotos e caderneta de saúde infantil com nome na capa.','valor fechado <b>na encomenda</b>','Calendário personalizado']];
$('#products').innerHTML=prods.map((p,i)=>`<div class="card rv"><div class="thumb t${i%3+1}"><img src="/img/logo.png" alt=""></div><h3>${p[0]}</h3><p>${p[1]}</p><p class="price">${p[2]}</p>${typeof p[3]==='string'?`<button data-pick="${p[3]}">Quero esse</button>`:`<button data-monta="${i}">Montar o meu</button>`}</div>`).join('');
$$('[data-monta]').forEach(b=>b.onclick=()=>{aAbrir=prods[+b.dataset.monta][3];go('montar')});
const pieces=['Agenda 2027 Sob Medida','Agenda 2027 Do Zero','Bloco personalizado','Caderneta de saúde infantil','Calendário personalizado','Tags e lembrancinhas'];
const colors=[['Ameixa','#3f2a52'],['Lavanda','#75619d'],['Glicínia','#beaedb'],['Lilás claro','#e2daf1'],['Milho','#eedaa5'],['Framboesa','#9e3b4f'],['Papel','#f7f3ec']];
let pick={piece:pieces[4],color:1};
$('#pieces').innerHTML=pieces.map(p=>`<button type="button" data-piece="${p}">${p}</button>`).join('');
$('#colors').innerHTML=colors.map((c,i)=>`<button type="button" class="swatch" data-color="${i}" style="background:${c[1]}" aria-label="${c[0]}"></button>`).join('');
function cover(){const [cn,hex]=colors[pick.color],nm=$('#name').value.trim(),c=$('#cover');
 $$('[data-piece]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.piece===pick.piece));$$('[data-color]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.color===pick.color));
 c.style.background=hex;c.style.color=[0,1,5].includes(pick.color)?'#f7f3ec':'#3f2a52';c.querySelector('img').style.filter=[0,1,5].includes(pick.color)?'drop-shadow(0 0 8px rgba(247,243,236,.8))':'none';
 $('#cvPiece').textContent=pick.piece;$('#cvName').textContent=nm||'seu nome';$('#colorName').textContent='Cor escolhida: '+cn;
 c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop')}
document.addEventListener('click',e=>{const t=e.target.closest('[data-piece],[data-color],[data-pick]');if(!t)return;
 if(t.dataset.color)pick.color=+t.dataset.color;else pick.piece=t.dataset.piece||t.dataset.pick;cover();if(t.dataset.pick)$('#outras').scrollIntoView()});
$('#name').oninput=cover;cover();
$('#fOutras').onsubmit=e=>{e.preventDefault();const cl=$('#oCliente').value.trim();if(!cl)return $('#oCliente').focus();
 const x=new Date();novoPedido({id:`LB-${pad(x.getDate())}${pad(x.getMonth()+1)}-${Math.random().toString(36).slice(2,5).toUpperCase()}`,cliente:cl,fone:$('#oFone').value.trim(),item:pick.piece,valor:null,consulta:true,
  resumo:[['Nome na capa',$('#name').value.trim()||'A definir'],['Cor da capa',colors[pick.color][0]],['Tema',$('#theme').value.trim()||'A combinar']],obs:''});e.target.reset();cover()};
async function copy(text,out,msg){try{await navigator.clipboard.writeText(text);out.textContent=msg}catch(e){out.textContent='Não consegui copiar. Selecione o texto e copie.'}setTimeout(()=>out.textContent='',3500)}
const steps=['Monte o caderno em 3D ou escolha outra peça, com nome, cor e tema.','Envie o pedido pelo site. Você recebe um código para acompanhar.','O ateliê confirma o valor final e a prévia da capa. O sinal é de 50% via Pix e a peça entra na fila da semana.','Pronta a peça, a retirada em Taquarituba é gratuita. Outras formas de entrega são combinadas na conversa.'];
const step=n=>{[...$('#path').children].forEach((b,i)=>{b.classList.toggle('on',i<=n);b.setAttribute('aria-current',i===n)});$('#stepText').textContent=steps[n]};
[...$('#path').children].forEach((b,i)=>b.onclick=()=>step(i));step(0);
$('#palette').innerHTML=[['Ameixa','#3F2A52'],['Lavanda','#75619D'],['Glicínia','#BEAEDB'],['Milho','#EEDAA5'],['Papel','#F7F3EC'],['Café','#3A2D34'],['Framboesa','#9E3B4F'],['Terracota','#C47A55'],['Mostarda','#D4A84B']].map(([n,h],i)=>`<button class="card rv" data-hex="${h}" style="background:${h};color:${[0,1,5,6].includes(i)?'#f7f3ec':'#3a2d34'};flex-direction:column;border-radius:24px;min-height:110px">${n}<small>${h}</small></button>`).join('');
$$('[data-hex]').forEach(b=>b.onclick=()=>copy(b.dataset.hex,$('#palMsg'),b.dataset.hex+' copiado.'));

/* entradas e contadores, uma vez só */
function count(el){const end=+el.dataset.count;if(R)return;const t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/1000),v=Math.round(end*(1-(1-k)**3));el.textContent=v;if(end===5&&el.closest('.card').querySelector('.cap'))$$('#cap i').forEach((x,i)=>x.classList.toggle('on',i<v));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
if(R)$$('#cap i').forEach(x=>x.classList.add('on'));
const io=new IntersectionObserver(es=>es.filter(e=>e.isIntersecting).forEach((e,i)=>{e.target.style.transitionDelay=i*75+'ms';e.target.classList.add('in');setTimeout(()=>e.target.style.transitionDelay='',700+i*75);e.target.querySelectorAll('[data-count]').forEach(count);io.unobserve(e.target)}),{threshold:.15});
$$('.rv').forEach(e=>io.observe(e));

/* etapas do pedido, na ordem do painel */
const STAGES=['Pedido recebido','Em produção','Pronto para retirar','Entregue'];
const valorTxt=o=>o.valor==null?'a consultar':brl(o.valor)+(o.consulta?' + itens a consultar':'');
function detalhe(o){const L=[...(o.resumo||[]),['Observação',o.obs],['Valor',valorTxt(o)]].filter(x=>x[1]);
 return `${o.img?`<img src="${o.img}" alt="Imagem do caderno montado, frente e costas">`:''}<dl class="lista">${L.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`}
const empty=t=>`<p class="card">${t}</p>`;
const d=s=>s?s.split('-').reverse().join('/'):'sem data';
const ideias=()=>$('#l-posts').innerHTML=S.posts.map((p,i)=>`<div class="row"><div>${esc(p.texto)}<br><small>${d(p.data)}</small></div><button data-del="posts" data-i="${i}">Excluir</button></div>`).join('')||empty('Nenhuma ideia guardada.');
$$('form[data-add]').forEach(f=>f.onsubmit=e=>{e.preventDefault();S[f.dataset.add].push(Object.fromEntries(new FormData(f)));save();f.reset();ideias();planner(f.dataset.add)});
document.addEventListener('click',e=>{const t=e.target.closest('[data-del]');if(!t)return;
 if(!t.dataset.certeza){t.dataset.certeza=1;t.textContent='Confirmar exclusão';return}S[t.dataset.del].splice(+t.dataset.i,1);save();ideias()});
$('#export').onclick=()=>copy(JSON.stringify({...S,orders:[]}),$('#bkMsg'),'Backup copiado. Cole num arquivo de texto e guarde.');
$('#import').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!Array.isArray(j.habits))throw 0;S=Object.assign(structuredClone(DEF),j,{orders:S.orders});save();ideias();garden();shelf();week();$('#bkMsg').textContent='Backup carregado.'}catch(x){$('#bkMsg').textContent='Este arquivo não é um backup do planner.'}};

/* planner */
const PC=['#beaedb','#9e3b4f','#eedaa5','#75619d'];
function flower(c){const petal=(a,closed,i,front)=>`<path class="petal" d="M45 48C33 36 36 18 45 12C54 18 57 36 45 48Z" fill="${c}" opacity="${front?1:.75}" style="--o:${a}deg;--r:${a*.12}deg;--on:${i*110}ms;--off:${(5-i)*55}ms"/>`;
 return `<svg viewBox="0 0 90 100" aria-hidden="true"><path d="M45 48V96" stroke="#7d9573" stroke-width="4"/><path d="M45 82Q25 82 20 68Q40 66 45 82M45 74Q65 74 70 60Q50 58 45 74" fill="#98ad8c"/>${[-72,72,-42,42,-14,14].map((a,i)=>petal(a,0,i,i>3)).join('')}<circle cx="45" cy="44" r="6" fill="#d4a84b"/></svg>`}
function garden(){const done=day().done;
 $('#garden').innerHTML=S.habits.map((h,i)=>{h.id??=Date.now()+'-'+i;return `<button class="plant" data-h="${esc(h.id)}" aria-pressed="${done.includes(h.id)}">${flower(PC[i%4])}<span>${esc(h.nome)}</span></button>`}).join('')||empty('Seu jardim espera a primeira semente.');
 save();bloomCount();
 $$('.plant').forEach(b=>b.onclick=()=>{const id=b.dataset.h,dd=day(),had=dd.done.includes(id),lv=Math.floor(S.xp/50);
  dd.done=had?dd.done.filter(x=>x!==id):[...dd.done,id];S.xp=Math.max(0,S.xp+(had?-10:10));b.setAttribute('aria-pressed',!had);b.classList.toggle('sway',!had);save();bloomCount();progress();
  if(!had&&Math.floor(S.xp/50)>lv&&!R)for(let i=0;i<18;i++){const p=document.createElement('i');p.className='fall';p.style.left=(i*5.4+3)+'vw';p.style.animationDelay=(i%5)*60+'ms';document.body.append(p);setTimeout(()=>p.remove(),1600)}})}
const bloomCount=()=>{const n=S.habits.filter(h=>day().done.includes(h.id)).length;$('#bloomCount').textContent=S.habits.length?`${n} de ${S.habits.length} em flor`:'Plante o primeiro hábito logo abaixo.'};
let treeN=-1;
function progress(){const lv=Math.floor(S.xp/50)+1,n=Math.min(36,S.xp/10);$('#lvl').textContent=`Nível ${lv} · ${S.xp} XP`;$('#xpbar').style.width=(S.xp%50)*2+'%';
 const leaves=Array.from({length:n},(_,i)=>{const a=i*2.4,r=12+Math.sqrt(i)*11;return `<circle class="${i>=treeN&&treeN>=0?'leaf':''}" style="transform-origin:${150+Math.cos(a)*r}px ${90+Math.sin(a)*r*.75}px" cx="${150+Math.cos(a)*r}" cy="${90+Math.sin(a)*r*.75}" r="${i%5===4?7:11}" fill="${i%5===4?'#beaedb':'#8aa37c'}"/>`}).join('');treeN=n;
 $('#tree').innerHTML=`<path d="M0 170Q80 130 160 165T300 155V220H0Z" style="fill:var(--h2)"/>${[30,65,240,275].map(x=>`<path d="M${x} 130L${x+16} 172H${x-16}Z" style="fill:var(--h3)"/>`).join('')}<path d="M144 185L147 100H153L156 185Z" fill="#8a6651"/>${leaves}`}
function water(add){const dd=day();if(add){dd.water=Math.max(0,Math.min(S.goal,dd.water+add));save()}$('#water').style.height=Math.min(100,dd.water/S.goal*92)+'%';$('#cups').textContent=`${dd.water} de ${S.goal} copos`;
 if(add>0&&!R)for(let i=0;i<5;i++){const b=document.createElement('i');b.className='bubble';b.style.left=18+i*16+'%';b.style.animationDelay=i*40+'ms';$('#glass').append(b);setTimeout(()=>b.remove(),900)}}
$('#glass').onclick=()=>water(1);$('#less').onclick=()=>water(-1);$('#goal').value=S.goal;$('#goal').onchange=e=>{S.goal=Math.min(20,Math.max(1,+e.target.value||8));save();water()};
let hv=day().sleep,shown=hv??0,anim;
function drawMoon(h){const a=Math.PI*(1-h/12);$('#moon').setAttribute('transform',`translate(${150+120*Math.cos(a)},${140-110*Math.sin(a)})`);$('#night').setAttribute('fill',`hsl(268 32% ${22+h*2}%)`)}
function hoursText(h){$('#hours').textContent=h==null?'Arraste a lua para registrar':`${String(h).replace('.',',')} h de sono`;$('#arc').setAttribute('aria-valuenow',h??0)}
const fromEvent=e=>{const m=new DOMPoint(e.clientX,e.clientY).matrixTransform($('#arc').getScreenCTM().inverse()),a=Math.atan2(Math.max(0,140-m.y)/110,(m.x-150)/120);return Math.round((1-a/Math.PI)*24)/2};
function tween(to){cancelAnimationFrame(anim);const from=shown,t0=performance.now();const f=t=>{const k=R?1:Math.min(1,(t-t0)/350);shown=from+(to-from)*(1-(1-k)**3);drawMoon(shown);if(k<1)anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)}
const setSleep=h=>{day().sleep=hv=h;save();hoursText(h)};
let dragging=false,dragMoved=false;
$('#arc').onpointerdown=e=>{e.preventDefault();$('#arc').setPointerCapture(e.pointerId);dragging=true;dragMoved=false;const h=fromEvent(e);tween(h);setSleep(h)};
$('#arc').onpointermove=e=>{if(!dragging)return;cancelAnimationFrame(anim);shown=fromEvent(e);drawMoon(shown);hoursText(shown)};
$('#arc').onpointerup=e=>{if(!dragging)return;dragging=false;shown=fromEvent(e);drawMoon(shown);setSleep(shown)};$('#arc').onpointercancel=()=>dragging=false;
$('#arc').onkeydown=e=>{const s={ArrowRight:.5,ArrowUp:.5,ArrowLeft:-.5,ArrowDown:-.5}[e.key];if(!s)return;e.preventDefault();const h=Math.min(12,Math.max(0,(hv??0)+s));tween(h);setSleep(h)};
function week(){const mon=new Date();mon.setDate(mon.getDate()-(mon.getDay()+6)%7);
 $('#week').innerHTML=Array.from({length:7},(_,i)=>{const x=new Date(mon);x.setDate(mon.getDate()+i);const k=iso(x),v=S.week[k]||[];return `<div class="card" style="margin:10px 0"><h3>${x.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'short'})}${k===today?' · hoje':''}</h3><div class="form">${[0,1,2].map(j=>`<input data-w="${k}" data-j="${j}" aria-label="Prioridade ${j+1}" placeholder="Prioridade ${j+1}" value="${esc(v[j]||'')}">`).join('')}</div></div>`}).join('');
 $$('[data-w]').forEach(i=>i.oninput=()=>{(S.week[i.dataset.w]??=[])[i.dataset.j]=i.value;save()})}
function shelf(fresh){$('#shelf').innerHTML=S.books.map((b,i)=>`<button class="book ${b.p>=100?'done':''} ${fresh&&i===S.books.length-1?'new':''}" data-b="${i}" style="height:${120+(i*37)%40}px;width:${34+(i*13)%14}px;background:${['#75619d','#3f2a52','#9e3b4f','#c47a55'][i%4]}" aria-label="${esc(b.titulo)}, ${b.p||0}% lido">${esc(b.titulo)}<i style="height:${b.p||0}%"></i></button>`).join('')||'<p class="muted">A estante está vazia.</p>';
 $$('[data-b]').forEach(el=>el.onclick=()=>{const b=S.books[el.dataset.b];b.p=b.p>=100?0:(b.p||0)+25;save();el.querySelector('i').style.height=b.p+'%';el.classList.toggle('done',b.p>=100);el.setAttribute('aria-label',`${b.titulo}, ${b.p}% lido`)})}
const AREAS=[['Saúde','#75619d'],['Trabalho','#9e3b4f'],['Ateliê','#d4a84b'],['Estudos','#beaedb'],['Vida pessoal','#c47a55']];
function rings(fromZero){AREAS.forEach(([n],i)=>{const c=$('#r'+i),len=2*Math.PI*(100-i*18);const set=()=>c.style.strokeDashoffset=len*(1-(S.balance[n]||0)/10);if(fromZero){c.style.transition='none';c.style.strokeDashoffset=len;void c.getBoundingClientRect();c.style.transition=R?'none':`stroke-dashoffset .9s var(--ease) ${i*90}ms`;setTimeout(set,20)}else{c.style.transitionDelay='0ms';set()}})}
$('#rings').innerHTML=AREAS.map(([n,c],i)=>{const r=100-i*18,len=2*Math.PI*r;return `<circle cx="110" cy="110" r="${r}" fill="none" stroke="${c}" stroke-width="13" opacity=".18"/><circle id="r${i}" cx="110" cy="110" r="${r}" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round" transform="rotate(-90 110 110)" stroke-dasharray="${len}" stroke-dashoffset="${len}"/>`}).join('');
$('#sliders').innerHTML=AREAS.map(([n,c])=>`<label><span style="color:${c}">●</span> ${n}: <output>${S.balance[n]||0}</output>/10<input type="range" min="0" max="10" value="${S.balance[n]||0}" data-a="${n}"></label>`).join('');
$$('[data-a]').forEach(i=>i.oninput=()=>{S.balance[i.dataset.a]=+i.value;i.parentElement.querySelector('output').textContent=i.value;save();rings()});
let timer=null;
const rest=t=>{clearTimeout(timer);timer=null;$('#breath').style.transform='';$('#phase').textContent=t;$('#breathe').textContent='Começar'};
$('#breathe').onclick=()=>{if(timer)return rest('Quando quiser, comece.');$('#breathe').textContent='Parar';let n=0;const P=[['Inspire',1],['Segure',1],['Expire',.6]];const f=()=>{const [t,s]=P[n++%3];$('#phase').textContent=t;if(!R)$('#breath').style.transform=`scale(${s})`;timer=setTimeout(f,4000)};f()};
$('#diary').value=day().diary;$('#diary').oninput=e=>{day().diary=e.target.value;save()};
const energy=()=>{$('#energy').innerHTML=[1,2,3,4,5].map(n=>`<button aria-pressed="${day().energy===n}" data-e="${n}">${n}</button>`).join('');$$('[data-e]').forEach(b=>b.onclick=()=>{day().energy=+b.dataset.e;save();energy()})};
function planner(k){if(k==='habits')garden();if(k==='books')shelf(true)}
sky(S.mode||byHour());setInterval(()=>{if(!S.mode)sky(byHour())},300000);
ideias();garden();progress();water();drawMoon(shown);hoursText(hv);week();shelf();energy();
medeTopo();go(location.hash.slice(1)||'loja',false);
