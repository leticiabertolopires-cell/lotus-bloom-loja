(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement;
const THREE=window.THREE;

/* ================= dimensões do caderno (unidades 3D) ================= */
const W=2.8,H=3.8,TB=0.035,TBLOCK=0.25,GAP=0.012,N=4;
const BLOCK_TOP=TB+TBLOCK, FZ0=BLOCK_TOP+GAP, FZ1=FZ0+TB, T=FZ1, ZM=T/2;
const PW=W-0.07, PH=H-0.12;
const CAM_D=13, D2R=Math.PI/180;

/* ================= dados ================= */
const COVERS=[['#6b2f5f','Ameixa'],['#a98bd0','Lilás'],['#8d6db8','Lavanda'],['#d98ba8','Rosa'],['#2f3a6b','Azul-noite'],['#4f7a65','Verde'],['#efe2c8','Creme'],['#7c2d3a','Vinho'],['#26232b','Grafite']];
const RINGS=[['#d4a94a','Dourado'],['#c9ced6','Prata'],['#d9a08c','Rosé'],['#2a2a30','Preto'],['#f4f1ec','Branco'],['#7a3d6e','Ameixa'],['#b99bd9','Lilás'],['#e58fb0','Rosa'],['#6fa3d8','Azul'],['#7fb99a','Verde']];
const NAMECOLS=[['#ffffff','Branco'],['#e8cf8f','Dourado'],['#2a2a30','Preto'],['#6b2f5f','Ameixa']];
const PAPERS=[['#fffdf9','Branco'],['#f6eedc','Creme'],['#efe8f6','Lilás',1],['#fbe6ee','Rosa',1],['#e3f1e8','Menta',1]];
const SIZES=[{k:'A7',w:74,h:105},{k:'A6',w:105,h:148},{k:'B6',w:125,h:176},{k:'A5',w:148,h:210},{k:'B5/Colegial',w:176,h:250},{k:'Universitário',w:200,h:275}];
const PATS=[['liso','Liso'],['pautado','Pautado'],['quadriculado','Quadriculado'],['pontilhado','Pontilhado'],['semanal','Semanal']];
/* ===== Preços e disponibilidade vêm de precos.js, gerado do cadastro do Ateliê. O que não tem preço lá aparece como "a consultar" ===== */
const TAM_ANTIGO={B5:'B5/Colegial',B4:'Universitário'};   // projetos salvos com os nomes antigos
const LBP=Object.assign({atualizado:'',produtos:{},adicionais:{},disponivel:{},wire:[]},window.LB_PRECOS);
const LUXO_PADRAO=(LBP.produtos.agendaA5||{}).luxoInclui||[],LUXO_PADRAO_TXT=(LBP.produtos.agendaA5||{}).luxoTxt||[];   // o que o Luxo leva quando o modelo não tem Luxo próprio no cadastro
const lista=a=>a.length>1?a.slice(0,-1).join(', ')+' e '+a[a.length-1]:a.join('');

const PATS_A6=['liso','pautado','pontilhado'];   // miolos do Caderno A6 no cadastro



const FNAME={elastic:'Elástico de fechamento',corner:'Cantoneiras metálicas',round:'Cantos arredondados',ribbon:'Fita marcadora',edge:'Borda colorida nas folhas',paper:'Papel colorido',foil:'Nome em vinil adesivo dourado',frame:'Moldura em vinil adesivo dourado',pocket:'Bolso interno',pen:'Porta-caneta',divider:'Divisórias coloridas com aba',tassel:'Tassel',charm:'Chaveiro ou pingente no wire-o',label:'Etiqueta com nome na contracapa',magnet:'Fecho magnético',ribbon2:'Segunda fita marcadora'};
const KITS=[['sticker','Cartela de adesivos'],['mark','Marcador de página'],['card','Cartão de agradecimento'],['box','Caixa de presente']];
const QTY_TIERS=[];   // sem desconto automático: acima de 5 a Leh consulta;    // quantidade mínima → desconto (valores de exemplo)
const PRAZOS=[[1,'7 a 15 dias']];
const QTY_MAX_AUTO=5;
const prazo=()=>S.qty>QTY_MAX_AUTO?'7 a 15 dias, a confirmar conforme a quantidade':'7 a 15 dias';
const qtyDisc=()=>(QTY_TIERS.find(t=>S.qty>=t[0])||[0,0])[1];
const ELW={thin:.08,med:.15,wide:.26};
const PIX={key:'',name:'',city:''};   // chave Pix da Leh (vazio = bloco de pagamento escondido)
const FKEYS=['elastic','magnet','corner','round','ribbon','ribbon2','pen','tassel','charm','pocket','divider','label','foil','frame','edge','paper'];
const FCOL={
  elastic:[['#f4f1ec','Branco'],['#2a2a30','Preto'],['#6b2f5f','Ameixa'],['#d4a94a','Dourado'],['#e58fb0','Rosa'],['#2f3a6b','Azul-noite']],
  corner:[['#d4a94a','Dourada'],['#c9ced6','Prata'],['#d9a08c','Rosé']],
  ribbon:[['#d98ba8','Rosa'],['#6b2f5f','Ameixa'],['#d4a94a','Dourado'],['#2f3a6b','Azul-noite'],['#4f7a65','Verde']],
  edge:[['#d4a94a','Dourada'],['#c9ced6','Prata'],['#d9a08c','Rosé'],['#b99bd9','Lilás']],
  foil:[['#d4a94a','Dourado']],
  frame:[['#d4a94a','Dourado']],
  pen:[['#f4f1ec','Branco'],['#2a2a30','Preto'],['#6b2f5f','Ameixa'],['#d4a94a','Dourado'],['#e58fb0','Rosa'],['#2f3a6b','Azul-noite']],
  divider:[['rainbow','Pastel variado'],['#e58fb0','Rosa'],['#b99bd9','Lilás'],['#7fb99a','Menta'],['#6fa3d8','Azul'],['#d4a94a','Dourado']],
  tassel:[['#6b2f5f','Ameixa'],['#b99bd9','Lilás'],['#e58fb0','Rosa'],['#d4a94a','Dourado'],['#f4f1ec','Branco'],['#2a2a30','Preto']],
  charm:[['#d4a94a','Dourado'],['#c9ced6','Prata'],['#d9a08c','Rosé']],
  magnet:[['#f4f1ec','Branco'],['#2a2a30','Preto'],['#6b2f5f','Ameixa'],['#d98ba8','Rosa'],['#2f3a6b','Azul-noite']],
  ribbon2:[['#d4a94a','Dourado'],['#d98ba8','Rosa'],['#6b2f5f','Ameixa'],['#2f3a6b','Azul-noite'],['#4f7a65','Verde']]
};
const LEH_WA='';  // número da Leh com DDI, ex.: 5514999999999 (vazio = o WhatsApp pede para escolher o contato)
const YEAR=2027;
const NAMEFONTS=[['Parisienne','Cursiva','Parisienne, cursive',1,''],['Dancing','Romântica','"Dancing Script", cursive',.92,'700 '],['Cinzel','Clássica','Cinzel, serif',.6,'600 '],['Playfair','Elegante','"Playfair Display", serif',.72,'italic 600 '],['Montserrat','Moderna','Montserrat, sans-serif',.58,'600 ']];
const NAMEPOS=[['alto','Alto',-.22],['mid','Meio',0],['baixo','Baixo',.2]];
const TEXTURES=[['satin','Acetinado'],['matte','Fosco'],['gloss','Brilho'],['linen','Linho'],['leather','Couro sintético'],['spot','Verniz localizado']];
const TEXP={gloss:1,linen:1,leather:1,spot:1};   // capas com valor a consultar
const TEXM={satin:{g:150,cc:.3,ccr:.4,r:.5},matte:{g:235,cc:0,ccr:.6,r:.92},gloss:{g:35,cc:1,ccr:.04,r:.18},linen:{g:215,cc:0,ccr:.6,r:.85,bump:'linen',bs:1.5},leather:{g:185,cc:.12,ccr:.5,r:.7,bump:'leather',bs:2.2},spot:{g:225,cc:0,ccr:.5,r:.9}};
const ICONS=[['none','Nenhum'],['heart','Coração'],['star','Estrela'],['flower','Flor'],['lotus','Lótus'],['moon','Lua'],['sun','Sol'],['butterfly','Borboleta'],['crown','Coroa'],['mono','Monograma']];
const FRAMES=[['double','Linha dupla'],['single','Linha simples'],['dotted','Pontilhada'],['corners','Cantos'],['oval','Oval'],['arch','Arco']];
const LINCOLS=[['#ffffff','Branco'],['#f6e3ec','Rosa-claro'],['#e9def5','Lilás-claro'],['#dcefe4','Menta'],['#f6ecd2','Creme'],['#6b2f5f','Ameixa'],['#2f3a6b','Azul-noite'],['#26232b','Grafite']];
const LINPATS=[['liso','Liso'],['dots','Bolinhas'],['stripes','Listras'],['flowers','Florzinhas'],['hearts','Corações']];
const STEPS={
  1:{open:false,view:{rx:10,ry:-24}},
  2:{open:false,view:{rx:10,ry:-24}},
  3:{open:true, view:{rx:20,ry:-3}},
  4:{open:false,view:{rx:12,ry:-34}},
  5:{open:false,view:{rx:8,ry:64}},
  6:{open:false,view:{rx:10,ry:-24}}
};
const HINTS={
  1:'Compare os tamanhos · arraste para girar',
  2:'Arraste para girar · role para dar zoom',
  3:'Clique nas páginas ou use as setas para folhear · arraste para girar',
  4:'Veja os acabamentos de todos os lados · arraste para girar',
  5:'Arraste para ver as argolas de todos os ângulos',
  6:'Seu caderno pronto · arraste para girar'
};
const BADGES={1:'Passo 1 · Tamanho',2:'Passo 2 · Capa',3:'Passo 3 · Miolo',4:'Passo 4 · Acabamentos',5:'Passo 5 · Argolas',6:'Passo 6 · Orçamento'};

const S={step:1,open:false,spread:0,rx:10,ry:-24,zoom:1,pages:Array(2*N+1).fill('pautado'),all:true,tpl:null,
  paper:PAPERS[0][0],size:'A5',sheets:80,
  fin:{elastic:false,corner:false,round:false,ribbon:false,edge:false,paper:false,foil:false,frame:false,pocket:false,pen:false,divider:false,tassel:false,charm:false,label:false,magnet:false,ribbon2:false},
  fc:{elastic:'#f4f1ec',corner:'#d4a94a',ribbon:'#d98ba8',edge:'#d4a94a',foil:'#d4a94a',frame:'#d4a94a',pen:'#f4f1ec',divider:'rainbow',charm:'#d4a94a',tassel:'#6b2f5f',magnet:'#f4f1ec',ribbon2:'#d4a94a'},
  esc:{},ringType:'wire',dia:'3/4',holeMode:'full',holeN:4,nameFont:'Parisienne',namePos:'mid',nameSize:1,extra:'',extraPos:'bottom',extraFont:'Dancing',extraCol:'#ffffff',icon:'none',iconPos:'top',frameStyle:'double',texture:'satin',backImg:null,backEl:null,backName:'',liningMode:'auto',liningCol:'#f6e3ec',liningPat:'liso',owner:'',imgZoom:1,imgX:0,imgY:0,elW:'med',cornerN:'4',divN:3,charmShape:'heart',qty:1,lux:false,kits:{sticker:false,mark:false,card:false,box:false},pdfName:'',pdfCount:0,pdfPages:[],year:2027,month:1,wk:0,secOn:false,sections:[{pat:'pautado',sheets:40},{pat:'pontilhado',sheets:0}],ring:'#f4f1ec',name:'',ini:true,nameCol:'#ffffff',backArt:true,cover:COVERS[0][0],fit:'cover',img:null,imgName:'',imgEl:null};

/* ================= WebGL ================= */
const stage=$('#stage'), glc=$('#gl');
let renderer;
try{
  renderer=new THREE.WebGLRenderer({canvas:glc,antialias:true,alpha:true,preserveDrawingBuffer:true});
}catch(e){
  stage.insertAdjacentHTML('beforeend','<div class="hint" style="bottom:50%">Seu navegador não conseguiu iniciar o 3D. Tente outro navegador.</div>');
  return;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.35;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(28,1,0.1,100); camera.position.set(0,0,CAM_D);

function makeEnv(){
  const pm=new THREE.PMREMGenerator(renderer), es=new THREE.Scene();
  es.add(new THREE.Mesh(new THREE.BoxGeometry(24,24,24),new THREE.MeshBasicMaterial({color:0x8e8298,side:THREE.BackSide})));
  const panel=(x,y,z,w,h,c,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m);};
  panel(-7,8,9,9,6,0xffffff,5); panel(9,3,7,4,9,0xfff0dc,4); panel(0,10,-3,12,3,0xe6defa,3); panel(-9,-2,2,3,8,0xffffff,2.5); panel(0,-9,3,14,4,0x9a8aa8,1.5);
  const t=pm.fromScene(es,0.04).texture; pm.dispose(); return t;
}
scene.environment=makeEnv();
scene.add(new THREE.HemisphereLight(0xffffff,0xd8cce4,0.7));
const key=new THREE.DirectionalLight(0xfff3e4,2.1); key.position.set(-4,6,9); key.castShadow=true;
key.shadow.mapSize.set(2048,2048); Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:30});
key.shadow.bias=-0.0004; key.shadow.normalBias=0.012; scene.add(key);

const turn=new THREE.Group(), shiftG=new THREE.Group(), book=new THREE.Group();
scene.add(turn); turn.add(shiftG); shiftG.add(book); book.position.z=-ZM;

/* ---------- canvases e texturas ---------- */
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const MAXA=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const newTex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=MAXA;return t;};
const CW=896,CH=1216, PXW=512,PXH=692;
const cvFront=cv(CW,CH), cvBack=cv(CW,CH), cvLin=cv(CW,CH), cvMetal=cv(CW,CH);
const texFront=newTex(cvFront), texBack=newTex(cvBack), texLin=newTex(cvLin);
const texMetal=new THREE.CanvasTexture(cvMetal);texMetal.anisotropy=MAXA;
const cvPages=Array.from({length:2*N+1},()=>cv(PXW,PXH)), texPages=cvPages.map(newTex);
const cvEdge=cv(8,512), texEdge=newTex(cvEdge);
texEdge.wrapS=texEdge.wrapT=THREE.RepeatWrapping; texEdge.repeat.set(1,1/TBLOCK);

const mk={
  front:new THREE.MeshPhysicalMaterial({map:texFront,metalnessMap:texMetal,roughnessMap:texMetal,metalness:1,roughness:1,clearcoat:.3,clearcoatRoughness:.4,envMapIntensity:.7}),
  back:new THREE.MeshPhysicalMaterial({map:texBack,roughness:.5,clearcoat:.3,clearcoatRoughness:.4,side:THREE.BackSide,envMapIntensity:.6}),
  lining:new THREE.MeshStandardMaterial({map:texLin,roughness:.8,side:THREE.BackSide,envMapIntensity:.4}),
  liningBack:new THREE.MeshStandardMaterial({color:'#e8dcec',roughness:.85}),
  boardEdge:new THREE.MeshStandardMaterial({color:'#4b2745',roughness:.75}),
  paperCap:new THREE.MeshStandardMaterial({color:'#fffdf9',roughness:.95}),
  edge:new THREE.MeshStandardMaterial({map:texEdge,color:'#ffffff',roughness:.92}),
  ring:new THREE.MeshStandardMaterial({color:S.ring,metalness:.5,roughness:.3,envMapIntensity:1.1}),
  elC:new THREE.MeshStandardMaterial({color:'#f4f1ec',roughness:.92,transparent:true,side:THREE.DoubleSide}),
  elO:new THREE.MeshStandardMaterial({color:'#f4f1ec',roughness:.92,transparent:true,opacity:0,side:THREE.DoubleSide}),
  corner:new THREE.MeshStandardMaterial({color:'#d4a94a',metalness:1,roughness:.28,side:THREE.DoubleSide,envMapIntensity:1.3}),
  ribbon:new THREE.MeshStandardMaterial({color:'#d98ba8',roughness:.35,side:THREE.DoubleSide}),
  pen:new THREE.MeshStandardMaterial({color:'#f4f1ec',roughness:.9}),
  ribbon2:new THREE.MeshStandardMaterial({color:'#d4a94a',roughness:.35,side:THREE.DoubleSide}),
  flC:new THREE.MeshStandardMaterial({color:'#f4f1ec',roughness:.85,transparent:true,side:THREE.DoubleSide}),
  flO:new THREE.MeshStandardMaterial({color:'#f4f1ec',roughness:.85,transparent:true,opacity:0,side:THREE.DoubleSide}),
  mag:new THREE.MeshStandardMaterial({color:'#d4a94a',metalness:1,roughness:.25,transparent:true,envMapIntensity:1.3})
};

/* ---------- utilitários de desenho ---------- */
const FM='Montserrat, sans-serif', FC='"Cinzel Decorative", serif', FP='Parisienne, cursive';
const PLUM='#6b2f5f', GOLD='#c9a24d', MUTED='#9a8aa0', INK='#5b4a62', LINE='rgba(110,95,150,.30)', DOTC='rgba(110,95,150,.55)', HEADF='#f1e8f0';
const ls=(c,v)=>{if('letterSpacing' in c)c.letterSpacing=v+'px';};
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
/* ---- furação da Mimo Binding 2: wire-o = furo retangular, passo 2:1 (12,7 mm); disco = furo cogumelo, passo 25,4 mm ---- */
const DIAMM={'5/8':15.9,'3/4':19.1,'7/8':22.2,'1':25.4,'1.1/8':28.6};
/* tamanho das argolas pela quantidade de folhas: 3/4" até 140, 1" até 200 e 1.1/8" até 250 (papel 75 g) */
const WIRE_MAX=[[140,'3/4'],[200,'1'],[250,'1.1/8']],DISCO_MAX=[[40,'12'],[100,'18'],[150,'25'],[250,'35']];
const diaAuto=()=>{const L=S.ringType==='wire'?WIRE_MAX:DISCO_MAX;return (L.find(x=>folhas()<=x[0])||L[L.length-1])[1];};
const diaTxt=()=>S.ringType==='wire'?S.dia+'"':S.dia+' mm';
const wireCores=()=>LBP.wire.filter(x=>x[0]===S.dia).map(x=>x[1]);
const wireTem=()=>wireCores().includes(nameOf(RINGS,S.ring));
const sizeObj=()=>SIZES.find(x=>x.k===S.size);
const pitchMm=()=>S.ringType==='wire'?12.7:25.4;
const ringCount=()=>Math.max(2,Math.floor(sizeObj().h/pitchMm()));
const ringPitch=()=>pitchMm()*H/sizeObj().h;
const holeY=i=>{const n=ringCount(),p=ringPitch(),m=(H-n*p)/2;return m+p*(i+.5);};  // posição na grade completa, a partir da base
const maxEnds=()=>Math.floor((ringCount()-1)/2);
const endsN=()=>Math.max(1,Math.min(S.holeN,maxEnds()));
const ends=()=>S.holeMode==='ends'&&maxEnds()>=1;
function holeList(){ // alturas dos furos realmente feitos: grade completa, ou só as pontas (vão no meio)
  const N=ringCount(),idx=[];
  if(ends()){const n=endsN();for(let i=0;i<n;i++)idx.push(i);for(let i=N-n;i<N;i++)idx.push(i);}
  else for(let i=0;i<N;i++)idx.push(i);
  return idx.map(holeY);
}
const ringDiaMm=()=>S.ringType==='wire'?DIAMM[S.dia]:+S.dia;
const ringR=()=>Math.min(.3,Math.max(.1,ringDiaMm()/2*H/sizeObj().h*1.25));
const ringSig=()=>[S.ringType,S.dia,S.size,S.holeMode,S.holeN,S.fin.charm?S.charmShape+S.fc.charm:'',S.fin.tassel?S.fc.tassel:''].join('|');
const structSig=()=>[S.fin.round,S.elW,S.cornerN,S.fin.divider?S.divN+S.fc.divider:''].join('|');
function drawHole(c,x,y,ux,dir){
  c.fillStyle='rgba(22,8,26,.82)';
  if(S.ringType==='wire'){rr(c,x-.04*ux,y-.027*ux,.08*ux,.054*ux,.009*ux);c.fill();}
  else{ // cogumelo: cabeça redonda + haste que vai até a borda
    c.beginPath();c.arc(x,y,.05*ux,0,7);c.fill();
    c.fillRect(dir<0?x-.12*ux:x,y-.02*ux,.12*ux,.04*ux);
  }
}
const RC=()=>S.fin.round?0.26:0.05, RP=()=>S.fin.round?0.22:0.04;
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function drawFit(c,img,w,h,fit,z,px,py){
  z=z==null?S.imgZoom:z;px=px==null?S.imgX:px;py=py==null?S.imgY:py;
  const k=(fit==='contain'?Math.min:Math.max)(w/img.width,h/img.height)*z;
  const dw=img.width*k,dh=img.height*k;
  const ox=px*Math.max(Math.abs(dw-w)/2,w*.08),oy=py*Math.max(Math.abs(dh-h)/2,h*.08);
  c.drawImage(img,(w-dw)/2+ox,(h-dh)/2+oy,dw,dh);
}
function holes(c,w,h,xf,dir){
  const ux=w/W;
  holeList().forEach(y0=>drawHole(c,xf*w,(1-y0/H)*h,ux,dir));
}

/* ---------- texturas de capa ---------- */
function foilGrad(c,w,h,col){const g=c.createLinearGradient(0,h*.2,w,h*.8);g.addColorStop(0,mix(col,'#ffffff',.6));g.addColorStop(.3,col);g.addColorStop(.62,mix(col,'#000000',.28));g.addColorStop(1,mix(col,'#ffffff',.4));return g;}
function drawNameText(c,w,h,fill,shadow,withIni){
  const nm=S.name.trim();if(!nm)return;
  const cx=w*0.5,fnt=NAMEFONTS.find(f=>f[0]===S.nameFont)||NAMEFONTS[0],dy=(NAMEPOS.find(p=>p[0]===S.namePos)||NAMEPOS[1])[2];
  if(S.ini&&withIni){
    c.textAlign='center';c.font=`600 ${w*.664}px Cinzel, serif`;
    c.fillStyle=mix(S.cover,'#000000',.38);c.globalAlpha=.85;c.fillText(nm[0].toUpperCase(),cx,h*(0.43+dy)+w*.664*0.35);c.globalAlpha=1;
  }
  c.textAlign='center';c.font=`${fnt[4]}${w*(50/280)*fnt[3]*S.nameSize}px ${fnt[2]}`;
  if(shadow){c.shadowColor='rgba(0,0,0,.28)';c.shadowBlur=6;c.shadowOffsetY=2;}
  c.fillStyle=fill;c.fillText(nm,cx,h*(0.5+dy),w*.72);c.shadowColor='transparent';
}
function drawFrame(c,w,h,fill){
  c.strokeStyle=fill;c.lineJoin='round';c.lineCap='round';c.setLineDash([]);
  const x=w*.15,y=h*.045,fw=w*.78,fh=h*.91,st=S.frameStyle;
  const arch=(i,lw)=>{c.lineWidth=lw;const x0=x+i,x1=x+fw-i,r=(x1-x0)/2,y0=y+fh-i,yt=y+i+r;c.beginPath();c.moveTo(x0,y0);c.lineTo(x0,yt);c.arc(x0+r,yt,r,Math.PI,0);c.lineTo(x1,y0);c.closePath();c.stroke();};
  const oval=(i,lw)=>{c.lineWidth=lw;c.beginPath();c.ellipse(x+fw/2,y+fh/2,fw/2-i,fh/2-i,0,0,Math.PI*2);c.stroke();};
  if(st==='single'){c.lineWidth=6;rr(c,x,y,fw,fh,26);c.stroke();}
  else if(st==='dotted'){c.lineWidth=9;c.setLineDash([1,18]);rr(c,x,y,fw,fh,26);c.stroke();c.setLineDash([]);}
  else if(st==='corners'){
    const L=w*.16;c.lineWidth=7;
    [[x,y,1,1],[x+fw,y,-1,1],[x,y+fh,1,-1],[x+fw,y+fh,-1,-1]].forEach(([cx,cy,sx,sy])=>{
      c.beginPath();c.moveTo(cx,cy+sy*L);c.lineTo(cx,cy);c.lineTo(cx+sx*L,cy);c.stroke();
      c.lineWidth=2.5;c.beginPath();c.moveTo(cx+sx*16,cy+sy*(L-10));c.lineTo(cx+sx*16,cy+sy*16);c.lineTo(cx+sx*(L-10),cy+sy*16);c.stroke();c.lineWidth=7;
    });
  }
  else if(st==='oval'){oval(0,7);oval(16,2.5);}
  else if(st==='arch'){arch(0,7);arch(16,2.5);}
  else{c.lineWidth=7;rr(c,x,y,fw,fh,26);c.stroke();c.lineWidth=2.5;rr(c,x+16,y+16,fw-32,fh-32,16);c.stroke();}
}
function drawIcon(c,kind,x,y,r,fill){
  c.save();c.translate(x,y);c.fillStyle=fill;c.strokeStyle=fill;c.lineJoin='round';c.lineCap='round';
  if(kind==='heart'){c.beginPath();c.moveTo(0,r*.9);c.bezierCurveTo(-r*1.5,-r*.1,-r*.8,-r*1.1,0,-r*.35);c.bezierCurveTo(r*.8,-r*1.1,r*1.5,-r*.1,0,r*.9);c.fill();}
  else if(kind==='star'){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr_=i%2?r*.45:r;c[i?'lineTo':'moveTo'](Math.cos(a)*rr_,Math.sin(a)*rr_);}c.closePath();c.fill();}
  else if(kind==='flower'){for(let i=0;i<8;i++){c.save();c.rotate(i*Math.PI/4);c.beginPath();c.ellipse(0,-r*.62,r*.2,r*.42,0,0,Math.PI*2);c.fill();c.restore();}c.beginPath();c.arc(0,0,r*.22,0,Math.PI*2);c.fill();}
  else if(kind==='lotus'){
    c.translate(0,r*.7);
    [[0,1.7,.34],[-.56,1.45,.3],[.56,1.45,.3],[-1.1,1.1,.26],[1.1,1.1,.26]].forEach(([a,len,wd])=>{c.save();c.rotate(a);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-r*wd*1.5,-r*len*.5,0,-r*len);c.quadraticCurveTo(r*wd*1.5,-r*len*.5,0,0);c.fill();c.restore();});
    c.lineWidth=r*.1;c.beginPath();c.moveTo(-r*.95,r*.22);c.quadraticCurveTo(0,r*.5,r*.95,r*.22);c.stroke();
  }
  else if(kind==='moon'){const d=r*.45,ri=r*.8,a=Math.acos((r*r-ri*ri+d*d)/(2*d*r)),b=Math.atan2(Math.sin(a)*r,Math.cos(a)*r-d);c.beginPath();c.arc(0,0,r,a,-a,false);c.arc(d,0,ri,-b,b,true);c.closePath();c.fill();}
  else if(kind==='sun'){c.beginPath();c.arc(0,0,r*.5,0,Math.PI*2);c.fill();c.lineWidth=r*.14;for(let i=0;i<12;i++){const a=i*Math.PI/6;c.beginPath();c.moveTo(Math.cos(a)*r*.75,Math.sin(a)*r*.75);c.lineTo(Math.cos(a)*r*1.08,Math.sin(a)*r*1.08);c.stroke();}}
  else if(kind==='butterfly'){
    [[-1,-.4,.55,.45,-.45],[1,-.4,.55,.45,.45],[-1,.42,.4,.33,.35],[1,.42,.4,.33,-.35]].forEach(([sx,sy,rx,ry,rot])=>{c.beginPath();c.ellipse(sx*r*.55,sy*r,rx*r,ry*r,rot*(sx<0?1:1),0,Math.PI*2);c.fill();});
    c.beginPath();c.ellipse(0,0,r*.09,r*.6,0,0,Math.PI*2);c.fill();c.lineWidth=r*.06;c.beginPath();c.moveTo(0,-r*.55);c.quadraticCurveTo(-r*.2,-r*.9,-r*.4,-r*.95);c.moveTo(0,-r*.55);c.quadraticCurveTo(r*.2,-r*.9,r*.4,-r*.95);c.stroke();
  }
  else if(kind==='crown'){c.beginPath();[[-1,.55],[-1,-.45],[-.5,.1],[0,-.8],[.5,.1],[1,-.45],[1,.55]].forEach(([px,py],i)=>c[i?'lineTo':'moveTo'](px*r,py*r));c.closePath();c.fill();c.fillRect(-r,r*.68,r*2,r*.22);}
  else if(kind==='mono'){
    const L=((S.name||S.owner||'L').trim()[0]||'L').toUpperCase();
    c.lineWidth=r*.12;c.beginPath();c.arc(0,0,r*1.15,0,Math.PI*2);c.stroke();c.lineWidth=r*.04;c.beginPath();c.arc(0,0,r*.96,0,Math.PI*2);c.stroke();
    c.textAlign='center';c.textBaseline='middle';c.font=`600 ${r*1.25}px Cinzel, serif`;c.fillText(L,0,r*.06);
  }
  c.restore();
}
function drawExtra(c,w,h,fill,shadow){
  const t=S.extra.trim();if(!t)return;
  const fnt=NAMEFONTS.find(f=>f[0]===S.extraFont)||NAMEFONTS[0];
  c.save();c.textAlign='center';c.font=`${fnt[4]}${w*(50/280)*fnt[3]*.42}px ${fnt[2]}`;
  if(shadow){c.shadowColor='rgba(0,0,0,.28)';c.shadowBlur=5;c.shadowOffsetY=2;}
  c.fillStyle=fill;c.fillText(t,w*.5,h*(S.extraPos==='top'?.115:.895),w*.66);c.restore();
}
function paintIcon(c,w,h,fill,shadow){
  if(S.icon==='none')return;
  c.save();if(shadow){c.shadowColor='rgba(0,0,0,.28)';c.shadowBlur=5;c.shadowOffsetY=2;}
  drawIcon(c,S.icon,w*.5,h*(S.iconPos==='top'?.2:.8),w*.075,fill);c.restore();
}
/* padrões de textura (linho e couro) */
const texCache={};
function patCanvas(kind,bump){
  const key=kind+bump;if(texCache[key])return texCache[key];
  const n=96,c=cv(n,n),x=c.getContext('2d');let seed=kind==='linen'?7:3;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  if(bump){x.fillStyle='#808080';x.fillRect(0,0,n,n);}
  if(kind==='linen'){
    for(let i=0;i<n;i+=2){
      const a=.35+rnd()*.65;
      x.fillStyle=bump?`rgba(255,255,255,${a*.55})`:`rgba(0,0,0,${a*.16})`;x.fillRect(i,0,1,n);
      const b=.35+rnd()*.65;x.fillStyle=bump?`rgba(0,0,0,${b*.5})`:`rgba(255,255,255,${b*.12})`;x.fillRect(0,i+1,n,1);
    }
  }else{
    for(let i=0;i<150;i++){
      const px=rnd()*n,py=rnd()*n,r=3+rnd()*4;
      for(const dx of[-n,0,n])for(const dy of[-n,0,n]){
        const g=x.createRadialGradient(px+dx,py+dy,0,px+dx,py+dy,r);
        if(bump){g.addColorStop(0,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');}
        else{g.addColorStop(0,'rgba(255,255,255,.07)');g.addColorStop(.75,'rgba(0,0,0,.0)');g.addColorStop(1,'rgba(0,0,0,.22)');}
        x.fillStyle=g;x.beginPath();x.arc(px+dx,py+dy,r,0,7);x.fill();
      }
    }
  }
  return texCache[key]=c;
}
const bumpTex={};
function getBump(kind){
  if(!bumpTex[kind]){const t=new THREE.CanvasTexture(patCanvas(kind,true));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(CW/96,CH/96);t.anisotropy=MAXA;bumpTex[kind]=t;}
  return bumpTex[kind];
}
function applyTexMat(){
  const t=TEXM[S.texture]||TEXM.satin;
  mk.front.clearcoat=mk.back.clearcoat=t.cc;mk.front.clearcoatRoughness=mk.back.clearcoatRoughness=t.ccr;mk.back.roughness=t.r;
  const bm=t.bump?getBump(t.bump):null;
  if(mk.front.bumpMap!==bm){mk.front.bumpMap=mk.back.bumpMap=bm;mk.front.needsUpdate=mk.back.needsUpdate=true;}
  mk.front.bumpScale=mk.back.bumpScale=t.bs||1;
}
function paintTexture(c,w,h){
  if(S.texture!=='linen'&&S.texture!=='leather')return;
  const pc=patCanvas(S.texture,false);
  c.save();c.globalAlpha=S.texture==='linen'?1:1;c.fillStyle=c.createPattern(pc,'repeat');c.fillRect(0,0,w,h);c.restore();
}
function paintDeco(c,w,h,pass){
  const any=S.name.trim()||S.extra.trim()||S.icon!=='none',foilOn=S.fin.foil&&any;
  if(pass==='color'){
    const g=foilOn?foilGrad(c,w,h,S.fc.foil):null;
    drawNameText(c,w,h,g||S.nameCol,!foilOn,true);
    drawExtra(c,w,h,g||S.extraCol,!foilOn);
    paintIcon(c,w,h,g||S.nameCol,!foilOn);
    if(S.fin.frame)drawFrame(c,w,h,foilGrad(c,w,h,S.fc.frame));
  }else if(pass==='spot'){
    const f='rgb(0,10,0)';
    drawNameText(c,w,h,f,false,false);drawExtra(c,w,h,f,false);paintIcon(c,w,h,f,false);
    if(S.fin.frame)drawFrame(c,w,h,f);
  }else{ // foil
    const f='rgb(0,60,190)';
    if(foilOn){drawNameText(c,w,h,f,false,false);drawExtra(c,w,h,f,false);paintIcon(c,w,h,f,false);}
    if(S.fin.frame)drawFrame(c,w,h,f);
  }
}
function drawFront(){
  const c=cvFront.getContext('2d'),w=CW,h=CH,T=TEXM[S.texture]||TEXM.satin;
  c.fillStyle=S.cover;c.fillRect(0,0,w,h);
  if(S.imgEl)drawFit(c,S.imgEl,w,h,S.fit);
  else{ // marca d'água quando ainda não há imagem
    c.textAlign='center';c.fillStyle='rgba(232,207,147,.9)';
    c.font=`700 ${w*.085}px ${FC}`;c.fillText('Lotus Bloom',w*.46,h*.5);
    c.font=`${w*.07}px ${FP}`;c.fillText('sua capa aqui',w*.46,h*.5+w*.1);
  }
  paintTexture(c,w,h);
  paintDeco(c,w,h,'color');
  holes(c,w,h,0.12/W,-1);
  texFront.needsUpdate=true;
  // mapa de metal: verde = rugosidade, azul = metalizado
  const m=cvMetal.getContext('2d');m.fillStyle=`rgb(0,${T.g},0)`;m.fillRect(0,0,w,h);
  if(S.texture==='spot')paintDeco(m,w,h,'spot');
  paintDeco(m,w,h,'foil');
  texMetal.needsUpdate=true;
  applyTexMat();
}
function drawPocket(c,w,h){
  const x=w*.1,y=h*.55,pw=w*.74,ph=h*.4;
  c.save();c.shadowColor='rgba(0,0,0,.38)';c.shadowBlur=22;c.shadowOffsetY=7;c.fillStyle=mix(S.cover,'#ffffff',.5);rr(c,x,y,pw,ph,26);c.fill();c.restore();
  const g=c.createLinearGradient(0,y,0,y+ph*.25);g.addColorStop(0,'rgba(0,0,0,.18)');g.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=g;rr(c,x,y,pw,ph*.25,26);c.fill();
  c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=3;c.setLineDash([12,9]);rr(c,x+16,y+16,pw-32,ph-32,18);c.stroke();c.setLineDash([]);
  c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=3;c.beginPath();c.moveTo(x+14,y+2);c.lineTo(x+pw-14,y+2);c.stroke();
}
function drawBackOuter(){
  const c=cvBack.getContext('2d'),w=CW,h=CH;
  c.fillStyle=S.cover;c.fillRect(0,0,w,h);
  if(S.backEl)drawFit(c,S.backEl,w,h,'cover',1,0,0);
  else if(S.imgEl&&S.backArt)drawFit(c,S.imgEl,w,h,S.fit);
  paintTexture(c,w,h);
  if(S.fin.label){
    const nm=(S.owner||S.name).trim()||'Seu nome',lw=w*.4,lh=h*.07,x=w*.3,y=h*.86;
    c.fillStyle='rgba(255,255,255,.93)';rr(c,x,y,lw,lh,10);c.fill();c.strokeStyle='rgba(120,90,130,.55)';c.lineWidth=2;rr(c,x+5,y+5,lw-10,lh-10,7);c.stroke();
    c.fillStyle=PLUM;c.textAlign='center';c.font=`${lh*.58}px ${FP}`;c.fillText(nm,x+lw/2,y+lh*.68,lw*.86);
  }
  holes(c,w,h,1-0.12/W,1);
  texBack.needsUpdate=true;
}
const lum=h=>{const n=parseInt(h.slice(1),16);return (.299*(n>>16)+.587*((n>>8)&255)+.114*(n&255))/255;};
function drawLinPat(c,w,h){
  const k=S.liningPat;if(k==='liso')return;
  const col=mix(S.liningCol,lum(S.liningCol)>.6?'#000000':'#ffffff',lum(S.liningCol)>.6?.14:.22),g=70;
  c.save();c.fillStyle=col;c.strokeStyle=col;
  if(k==='stripes'){for(let x=-g;x<w+g;x+=g*.75){c.fillRect(x,0,g*.3,h);}}
  else for(let r=0,y=g/2;y<h+g;y+=g*.8,r++)for(let x=(r%2?g/2:0);x<w+g;x+=g){
    if(k==='dots'){c.beginPath();c.arc(x,y,9,0,7);c.fill();}
    else if(k==='hearts'){drawIcon(c,'heart',x,y,11,col);}
    else{drawIcon(c,'flower',x,y,12,col);}
  }
  c.restore();
}
function drawLining(){
  const c=cvLin.getContext('2d'),w=CW,h=CH;
  c.fillStyle=mix(S.cover,'#ffffff',.78);c.fillRect(0,0,w,h);
  if(S.liningMode==='custom'){c.fillStyle=S.liningCol;c.fillRect(0,0,w,h);drawLinPat(c,w,h);}
  else if(S.imgEl&&S.backArt){c.fillStyle=S.cover;c.fillRect(0,0,w,h);drawFit(c,S.imgEl,w,h,S.fit);}
  if(S.fin.pocket)drawPocket(c,w,h);
  holes(c,w,h,1-0.12/W,1);
  texLin.needsUpdate=true;
}
function drawEdge(){
  const c=cvEdge.getContext('2d'),foil=S.fin.edge;
  c.fillStyle=foil?S.fc.edge:S.paper;c.fillRect(0,0,8,512);
  for(let y=0;y<512;y+=4){c.fillStyle=foil?'rgba(0,0,0,.22)':'rgba(120,105,90,.30)';c.fillRect(0,y,8,1.6);}
  texEdge.needsUpdate=true;
  mk.edge.metalness=foil?.85:0; mk.edge.roughness=foil?.28:.92; mk.edge.needsUpdate=true;
  mk.paperCap.color.set(S.paper);
}
function applyCover(){
  root.style.setProperty('--cover',S.cover);
  drawFront();drawBackOuter();drawLining();
  mk.boardEdge.color.set(mix(S.cover,'#000000',.45));
  mk.liningBack.color.set(S.liningMode==='custom'?S.liningCol:mix(S.cover,'#ffffff',.78));
  needs=true;
}

/* ---------- miolos prontos: páginas desenhadas em canvas ---------- */
function Pen(c,side){this.c=c;this.side=side;const pl=side==='R'?24:14,pr=side==='R'?14:24;this.x=pl;this.w=272-pl-pr;this.y=22;this.bot=342;}
Pen.prototype={
  t(s,x,y,font,col,al='left',mw){const c=this.c;c.font=font;c.fillStyle=col;c.textAlign=al;c.textBaseline='alphabetic';if(mw)c.fillText(s,x,y,mw);else c.fillText(s,x,y);},
  hl(y,x0=this.x,x1=this.x+this.w,col=LINE,wd=1){const c=this.c;c.strokeStyle=col;c.lineWidth=wd;c.beginPath();c.moveTo(x0,y+.5);c.lineTo(x1,y+.5);c.stroke();},
  h4(title,sm=''){
    this.t(title,this.x,this.y+10,`700 11px ${FC}`,PLUM);
    if(sm==='wk')this.wk(); else if(sm)this.t(sm,this.x+this.w,this.y+9,`500 7px ${FM}`,MUTED,'right');
    this.hl(this.y+15,this.x,this.x+this.w,GOLD,1.5); this.y+=22;
  },
  wk(){const c=this.c,L=wkOrder().map(x=>DL[x]);for(let i=0;i<7;i++){const cx=this.x+this.w-4.5-(6-i)*11;c.strokeStyle=LINE;c.lineWidth=1;c.beginPath();c.arc(cx,this.y+6,4.5,0,7);c.stroke();this.t(L[i],cx,this.y+8,`500 5.5px ${FM}`,MUTED,'center');}},
  lab(s){this.y+=3;ls(this.c,.7);this.t(s.toUpperCase(),this.x,this.y+6,`700 6.8px ${FM}`,PLUM);ls(this.c,0);this.y+=10;},
  ln(n=1,p=15){for(let i=0;i<n;i++){this.hl(this.y+p-2);this.y+=p;}},
  ck(n,texts=[],p=16){
    const c=this.c;
    for(let i=0;i<n;i++){
      const y=this.y;c.strokeStyle=PLUM;c.lineWidth=1;rr(c,this.x+.5,y+p-10.5,7,7,2);c.stroke();
      let x0=this.x+12;
      if(texts[i]){this.t(texts[i],x0,y+p-3,`500 7.5px ${FM}`,INK);c.font=`500 7.5px ${FM}`;x0+=c.measureText(texts[i]).width+5;}
      this.hl(y+p-2,x0);this.y+=p;
    }
  },
  hr(h,p=15){this.t(h+'h',this.x,this.y+p-3,`500 6.5px ${FM}`,MUTED);this.hl(this.y+p-2,this.x+18);this.y+=p;},
  fields(list,p=21){for(const s of list){this.t(s,this.x,this.y+p-4,`600 7px ${FM}`,PLUM);const c=this.c;c.font=`600 7px ${FM}`;const x0=this.x+c.measureText(s).width+6;this.hl(this.y+p-2,x0);const o=(S.owner||S.name).trim();if(s==='Nome'&&o)this.t(o,x0+4,this.y+p-4,`15px ${FP}`,PLUM,'left',this.x+this.w-x0-6);this.y+=p;}},
  tbl(cols,rows,fr,first=[],rh=15){
    const c=this.c,tot=fr.reduce((a,b)=>a+b,0),xs=[this.x];fr.forEach(f=>xs.push(xs[xs.length-1]+this.w*f/tot));
    const y0=this.y,hh=13,hgt=hh+rows*rh;
    c.fillStyle=HEADF;c.fillRect(this.x,y0,this.w,hh);
    c.strokeStyle=LINE;c.lineWidth=1;
    for(let r=0;r<=rows+1;r++){const y=r===0?y0:r===1?y0+hh:y0+hh+(r-1)*rh;c.beginPath();c.moveTo(this.x,y+.5);c.lineTo(this.x+this.w,y+.5);c.stroke();}
    xs.forEach(x=>{c.beginPath();c.moveTo(x+.5,y0);c.lineTo(x+.5,y0+hgt);c.stroke();});
    cols.forEach((s,i)=>this.t(s,xs[i]+4,y0+9,`600 6.5px ${FM}`,INK));
    first.forEach((s,r)=>this.t(s,xs[0]+4,y0+hh+r*rh+Math.min(rh-4,10),`500 6.5px ${FM}`,INK));
    this.y+=hgt+6;
  },
  cal(cell=33,yy=S.year,mo=S.month-1){
    const c=this.c,cw=this.w/7,L=wkOrder().map(x=>DL[x]),y0=this.y,h=12+6*cell;
    c.fillStyle=HEADF;c.fillRect(this.x,y0,this.w,12);c.strokeStyle=LINE;c.lineWidth=1;
    L.forEach((s,i)=>this.t(s,this.x+cw*i+cw/2,y0+9,`600 6.5px ${FM}`,INK,'center'));
    for(let r=0;r<=7;r++){const y=r===0?y0:y0+12+(r-1)*cell;c.beginPath();c.moveTo(this.x,y+.5);c.lineTo(this.x+this.w,y+.5);c.stroke();}
    for(let i=0;i<=7;i++){c.beginPath();c.moveTo(this.x+cw*i+.5,y0);c.lineTo(this.x+cw*i+.5,y0+h);c.stroke();}
    const off=(new Date(yy,mo,1).getDay()-S.wk+7)%7,dim=new Date(yy,mo+1,0).getDate();
    for(let d=1;d<=dim;d++){const k=off+d-1;this.t(String(d),this.x+cw*(k%7)+3,y0+12+Math.floor(k/7)*cell+9,`500 6.5px ${FM}`,INK);}
    this.y+=h+6;
  },
  hab(n,start,rows=10,cell=17){
    const c=this.c,nw=50,cw=(this.w-nw)/n,y0=this.y,h=12+rows*cell;
    c.strokeStyle=LINE;c.lineWidth=1;
    for(let i=0;i<n;i++)this.t(String(start+i),this.x+nw+cw*i+cw/2,y0+9,`500 5.5px ${FM}`,INK,'center');
    for(let r=0;r<=rows+1;r++){const y=r===0?y0:y0+12+(r-1)*cell;c.beginPath();c.moveTo(this.x,y+.5);c.lineTo(this.x+this.w,y+.5);c.stroke();}
    c.beginPath();c.moveTo(this.x+.5,y0);c.lineTo(this.x+.5,y0+h);c.stroke();
    for(let i=0;i<=n;i++){const x=this.x+nw+cw*i;c.beginPath();c.moveTo(x+.5,y0);c.lineTo(x+.5,y0+h);c.stroke();}
    this.y+=h+6;
  },
  boxes(items,gap=5){
    const c=this.c,n=items.length,bh=(this.bot-this.y-gap*(n-1))/n;
    items.forEach(it=>{
      const o=typeof it==='string'?{t:it}:it;
      c.strokeStyle=LINE;c.lineWidth=1;rr(c,this.x+.5,this.y+.5,this.w-1,bh-1,4);c.stroke();
      this.t(o.t,this.x+6,this.y+10,`700 7px ${FM}`,PLUM);
      if(o.ck){const sy=this.y,sx=this.x;this.y=sy+12;this.x=sx+6;this.w-=12;this.ck(o.ck);this.x=sx;this.w+=12;this.y=sy;}
      this.y+=bh+gap;
    });
  },
  box(title,h){
    const c=this.c;c.strokeStyle=LINE;c.lineWidth=1;rr(c,this.x+.5,this.y+.5,this.w-1,h-1,4);c.stroke();
    if(title)this.t(title,this.x+6,this.y+10,`700 7px ${FM}`,PLUM);this.y+=h+5;
  },
  who(){const c=this.c;c.fillStyle='#f7efb4';rr(c,this.x+4,this.y,this.w-8,54,10);c.fill();this.t('Pertence a',this.x+16,this.y+22,`500 8px ${FM}`,'#8a7a5a');const o=(S.owner||S.name).trim();if(o)this.t(o,this.x+this.w/2,this.y+44,`24px ${FP}`,PLUM,'center',this.w-30);this.y+=59;}
};
function intro(P,t,sm,yr=true){
  const cx=P.x+P.w/2;P.y=40;
  P.t(t,cx,P.y+18,`700 21px ${FC}`,PLUM,'center');P.y+=24;
  if(yr){P.t(String(S.year),cx,P.y+28,`700 30px ${FM}`,'#e08a1e','center');P.y+=36;}
  P.t(sm,cx,P.y+20,`22px ${FP}`,GOLD,'center');P.y+=30;
  P.t('♥',cx,P.y+8,`10px ${FM}`,'#e48a9b','center');P.y+=20;
  P.who();P.lab('Minhas metas');P.ck(5);
}
const DN=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],DL=['D','S','T','Q','Q','S','S'];
const MN=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const wkOrder=()=>[0,1,2,3,4,5,6].map(i=>(i+S.wk)%7);
const p2=n=>String(n).padStart(2,'0');
const dm=d=>p2(d.getDate())+'/'+p2(d.getMonth()+1);
function weekDays(k){const base=new Date(S.year,S.month-1,1),off=(base.getDay()-S.wk+7)%7;return [...Array(7)].map((_,i)=>new Date(S.year,S.month-1,1-off+7*k+i));}
const DATED=['agenda','semanal','mensal','habitos'];
const REAIS=window.MIOLOS||{};
const OFERTA=[...Object.keys(REAIS),'semanal','mensal'];   // miolos prontos oferecidos agora (a Leh: agenda e planner)
const TPLS={
  agenda:{name:'Agenda diária',sub:'Um dia por página',note:'Sugestão: 120 folhas (cerca de 240 dias)',
    draw(P,i){
      if(i===0)return intro(P,'Agenda','um dia por página');
      const d=new Date(S.year,S.month-1,i);
      P.h4(`${DN[d.getDay()]} · ${dm(d)}`,'wk');P.lab('Prioridades');P.ck(3);P.lab('Horários');
      for(let h=7;h<=17;h++)P.hr(h);P.lab('Anotações');P.ln(3);
    }},
  semanal:{name:'Planner semanal',sub:'Semana em duas páginas',note:'Sugestão: 80 folhas (cerca de 40 semanas)',
    draw(P,i){
      if(i===0)return intro(P,'Planner','semana a semana');
      const k=Math.floor((i-1)/2),wd=weekDays(k),lab=x=>`${DN[x.getDay()]} ${p2(x.getDate())}`;
      if(i%2===1){P.h4('Semana',`${dm(wd[0])} a ${dm(wd[6])}`);return P.boxes(wd.slice(0,4).map(lab));}
      P.boxes([...wd.slice(4).map(lab),{t:'Prioridades da semana',ck:3},'Notas']);
    }},
  mensal:{name:'Planner mensal',sub:'Calendário e metas do mês',note:'Sugestão: 60 folhas (um ano de meses)',
    draw(P,i){
      if(i===0)return intro(P,'Planner','mês a mês');
      if(i%2===1){const mm=S.month-1+(i-1)/2,yy=S.year+Math.floor(mm/12),mo=mm%12;P.h4(MN[mo],String(yy));P.cal(33,yy,mo);P.lab('Datas importantes');P.ln(4);return;}
      P.h4('Metas do mês');P.ck(5);P.lab('Compromissos e prazos');P.ln(5);P.lab('Para lembrar');P.box('',58);P.lab('Notas');P.ln(4);
    }},
  caderneta:{name:'Caderneta infantil',sub:'Saúde, vacinas e crescimento',note:'Sugestão: 40 a 60 folhas',
    draw(P,i){
      const V1=['BCG','Hepatite B','Pentavalente','VIP (pólio)','Rotavírus','Pneumocócica 10V','Meningocócica C','Febre amarela'];
      const V2=['Tríplice viral','Hepatite A','Varicela','DTP (reforço)','VOP (reforço)','HPV','Influenza (anual)','Outras'];
      const vc=['Vacina','Dose','Data','Local / lote'],vw=[1.6,.7,.9,1.2];
      switch(i){
        case 0:{const cx=P.x+P.w/2;P.t('Caderneta da criança',cx,52,`700 17px ${FC}`,PLUM,'center');P.t('cuidados e crescimento',cx,80,`22px ${FP}`,GOLD,'center');P.y=104;
          P.fields(['Nome','Nascimento','Peso ao nascer','Altura ao nascer','Tipo sanguíneo','Pediatra','Contato de emergência'],24);P.lab('Alergias e observações');P.ln(2);break;}
        case 1:P.h4('Vacinas','1');P.tbl(vc,8,vw,V1,24);break;
        case 2:P.h4('Vacinas','2');P.tbl(vc,8,vw,V2,24);P.lab('Observações');P.ln(3);break;
        case 3:P.h4('Crescimento','peso e altura');P.tbl(['Idade','Peso','Altura','P. cefálico'],12,[1.1,1,1,1],['Nascimento','1 mês','2 meses','3 meses','4 meses','6 meses','9 meses','12 meses','18 meses','2 anos','3 anos','4 anos'],22);break;
        case 4:P.h4('Marcos do desenvolvimento');P.ck(10,['Sorriu','Sustentou a cabeça','Rolou','Sentou sem apoio','Engatinhou','Ficou em pé','Primeiros passos','Primeiras palavras','Comeu sozinho','Tirou a fralda'],22);P.lab('Anotações');P.ln(3);break;
        case 5:P.h4('Consultas');P.tbl(['Data','Motivo','Peso','Observações'],11,[.9,1.6,.7,1.6],[],25);break;
        case 6:P.h4('Remédios e alergias');P.tbl(['Remédio','Dose','Início','Fim'],7,[1.6,1,.8,.8],[],24);P.lab('Alergias');P.ln(3);P.lab('Anotações');P.ln(3);break;
        case 7:P.h4('Primeiras vezes');P.ck(8,['Primeiro banho','Primeiro sorriso','Primeiro dente','Primeira papinha','Primeiro aniversário','Primeira viagem','Primeiro dia de escola','Primeira palavra'],26);break;
        default:P.h4('Lembranças');P.box('',170);P.lab('Uma mensagem para o futuro');P.ln(5);
      }
    }},
  pdf:{name:'Meu PDF',sub:'Envie o seu próprio miolo',
    get note(){return S.pdfCount?`Seu PDF “${S.pdfName}”: ${S.pdfCount} páginas, cerca de ${Math.ceil(S.pdfCount/2)} folhas. Escolha a quantidade de folhas compatível`:'Envie um PDF para ver as primeiras páginas no caderno';},
    draw(P,i){
      const c=P.c,im=S.pdfPages[i];
      if(im){const k=Math.min(272/im.width,368/im.height),dw=im.width*k,dh=im.height*k;c.fillStyle='#fff';c.fillRect(0,0,272,368);c.drawImage(im,(272-dw)/2,(368-dh)/2,dw,dh);}
      else{c.textAlign='center';c.font=`600 12px ${FM}`;c.fillStyle=PLUM;c.fillText('Envie seu PDF',136,170);c.font=`500 8px ${FM}`;c.fillStyle=MUTED;c.fillText(S.pdfCount?'Esta página está fora da prévia':'e veja as páginas aqui',136,186);}
    }},
  habitos:{name:'Hábitos e metas',sub:'Acompanhe o mês',note:'Sugestão: 40 folhas',
    draw(P,i){
      if(i===0)return intro(P,'Hábitos','um dia de cada vez',false);
      const mm=S.month-1+Math.floor((i-1)/2),mo=mm%12,dim=new Date(S.year+Math.floor(mm/12),mo+1,0).getDate();
      if(i%2===1){P.h4('Hábitos · '+MN[mo],'dias 1 a 16');P.hab(16,1,10,19);P.lab('Como me senti');P.ln(3);return;}
      P.h4('Hábitos · '+MN[mo],`dias 17 a ${dim}`);P.hab(dim-16,17,10,19);P.lab('Reflexão do mês');P.ln(4);
    }}
};
/* miolos reais: páginas em imagem, carregadas só quando o miolo é escolhido */
const pgFile=(m,p)=>`miolos/${m.cod}-${String(p).padStart(3,'0')}.webp`;
const real=()=>S.tpl&&TPLS[S.tpl]&&TPLS[S.tpl].real||null;
const folhas=()=>real()?real().folhas:S.sheets;
const realImgs={};let realVer=0;
async function loadReal(k){
  if(realImgs[k])return;const m=REAIS[k],L=realImgs[k]=[];let falhou=0;
  await Promise.all(m.no3d.map(async(p,i)=>{
    try{const r=await fetch(pgFile(m,p));if(!r.ok)throw 0;const u=URL.createObjectURL(await r.blob()),im=new Image();im.src=u;await im.decode();L[i]=im;}
    catch(e){falhou++;}
  }));
  if(falhou){delete realImgs[k];realFail[k]=1;}else delete realFail[k];
  realVer++;sync();
}
const realFail={};
Object.entries(REAIS).forEach(([k,m])=>{
  TPLS[k]={name:m.name,sub:m.sub,real:m,
    get note(){return `${m.total} páginas (${m.folhas} folhas, frente e verso)`+(!(m.tam||[m.medida||'A5']).includes(S.size)?`. O arquivo é ${(m.tam||[m.medida||'A5']).join(' e ')}: em ${S.size}, a Leh confirma se dá para adaptar`:'');},
    draw(P,i){
      const c=P.c,im=realImgs[k]&&realImgs[k][i];
      if(im){const q=Math.min(272/im.width,368/im.height),dw=m.estica?272:im.width*q,dh=m.estica?368:im.height*q;c.save();c.globalCompositeOperation='multiply';for(let n=0;n<2;n++)c.drawImage(im,(272-dw)/2,(368-dh)/2,dw,dh);c.restore();}
      else{c.textAlign='center';c.font=`500 9px ${FM}`;c.fillStyle=MUTED;c.fillText(realFail[k]?'Não consegui carregar esta página':'Carregando a página…',136,184);}
    }};
});
function pattern(c,k){
  c.save();c.strokeStyle=LINE;c.fillStyle=DOTC;c.lineWidth=1;
  if(k==='pautado'){for(let y=40;y<350;y+=22){c.beginPath();c.moveTo(0,y+.5);c.lineTo(272,y+.5);c.stroke();}}
  else if(k==='quadriculado'){for(let x=8;x<272;x+=16){c.beginPath();c.moveTo(x+.5,0);c.lineTo(x+.5,368);c.stroke();}for(let y=8;y<368;y+=16){c.beginPath();c.moveTo(0,y+.5);c.lineTo(272,y+.5);c.stroke();}}
  else if(k==='pontilhado'){for(let x=8;x<272;x+=16)for(let y=8;y<368;y+=16){c.beginPath();c.arc(x,y,1.1,0,7);c.fill();}}
  else if(k==='semanal'){const bh=(368-34)/7;for(let i=0;i<=7;i++){const y=34+i*bh;c.beginPath();c.moveTo(0,y+.5);c.lineTo(272,y+.5);c.stroke();}}
  c.restore();
}
function drawPage(canvas,idx,tpl,pat){
  const c=canvas.getContext('2d'),side=idx%2===0?'R':'L',K=canvas.width/272;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
  c.save();c.scale(K,K);
  const r=S.fin.round?22:4;
  // cantos arredondados do lado da borda externa
  c.beginPath();
  if(side==='R'){c.moveTo(0,0);c.lineTo(272-r,0);c.arcTo(272,0,272,r,r);c.lineTo(272,368-r);c.arcTo(272,368,272-r,368,r);c.lineTo(0,368);}
  else{c.moveTo(272,0);c.lineTo(r,0);c.arcTo(0,0,0,r,r);c.lineTo(0,368-r);c.arcTo(0,368,r,368,r);c.lineTo(272,368);}
  c.closePath();c.clip();
  c.fillStyle=S.paper;c.fillRect(0,0,272,368);
  if(tpl)TPLS[tpl].draw(new Pen(c,side),idx); else pattern(c,pat);
  // sombra da lombada
  const g=c.createLinearGradient(side==='R'?0:272,0,side==='R'?26:246,0);g.addColorStop(0,'rgba(0,0,0,.16)');g.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=g;c.fillRect(side==='R'?0:246,0,26,368);
  // furos da encadernação
  const hx=side==='R'?0.14/PW*272:272-0.14/PW*272,ux=272/PW;
  holeList().forEach(y0=>{const yb=-H/2+y0;drawHole(c,hx,(PH/2-yb)/PH*368,ux,side==='R'?-1:1);});
  if(!(tpl&&TPLS[tpl].real)){c.font=`500 10px ${FM}`;c.fillStyle=MUTED;c.textAlign=side==='R'?'right':'left';c.fillText(String(idx+1),side==='R'?256:16,357);}
  c.restore();
}
function paintPages(){
  cvPages.forEach((cnv,i)=>{drawPage(cnv,i,S.tpl,S.pages[i]);texPages[i].needsUpdate=true;});
  drawEdge();
  $$('#chips .chip').forEach(c=>c.classList.toggle('on',c.dataset.pat===visiblePattern()));
  needs=true;
}
function visiblePattern(){const idx=S.spread<=0?0:(S.spread>=N?2*N:2*S.spread);return S.pages[idx];}

/* ---------- geometria ---------- */
function rrShape(x0,x1,y0,y1,rl,rr_){
  const s=new THREE.Shape();
  s.moveTo(x0+rl,y0);s.lineTo(x1-rr_,y0);s.absarc(x1-rr_,y0+rr_,rr_,-Math.PI/2,0,false);
  s.lineTo(x1,y1-rr_);s.absarc(x1-rr_,y1-rr_,rr_,0,Math.PI/2,false);
  s.lineTo(x0+rl,y1);s.absarc(x0+rl,y1-rl,rl,Math.PI/2,Math.PI,false);
  s.lineTo(x0,y0+rl);s.absarc(x0+rl,y0+rl,rl,Math.PI,Math.PI*1.5,false);
  return s;
}
function faceGeom(shape,x1,hh,mirror){
  const g=new THREE.ShapeGeometry(shape,14),pos=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<pos.count;i++){let u=pos.getX(i)/x1;if(mirror)u=1-u;uv.setXY(i,u,(pos.getY(i)+hh/2)/hh);}
  uv.needsUpdate=true;return g;
}
function elasticGeom(zTop,w=0.15){
  const t=0.014,r=0.05,x=W-0.42,y0=-H/2,y1=H/2,pts=[];
  const arc=(cy,cz,a0,a1)=>{for(let i=0;i<=8;i++){const a=a0+(a1-a0)*i/8;pts.push({y:cy+r*Math.cos(a),z:cz+r*Math.sin(a),ny:Math.cos(a),nz:Math.sin(a)});}};
  arc(y1-r,r,-Math.PI/2,0);arc(y1-r,zTop-r,0,Math.PI/2);arc(y0+r,zTop-r,Math.PI/2,Math.PI);arc(y0+r,r,Math.PI,Math.PI*1.5);
  const rails=(ox,k)=>pts.map(p=>[x+ox,p.y+p.ny*t*k,p.z+p.nz*t*k]);
  const strips=[[rails(-w/2,1),rails(w/2,1)],[rails(-w/2,0),rails(w/2,0)],[rails(-w/2,1),rails(-w/2,0)],[rails(w/2,1),rails(w/2,0)]];
  const P=[],I=[];
  strips.forEach(([A,B])=>{
    const base=P.length/3,n=A.length;
    for(let i=0;i<n;i++){P.push(...A[i],...B[i]);}
    for(let i=0;i<n;i++){const j=(i+1)%n;const a=base+i*2,b=a+1,c2=base+j*2,d=c2+1;I.push(a,b,c2,b,d,c2);}
  });
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g;
}
function flapGeom(zTop,frontLen){
  const t=0.016,wy=0.6,b=W-0.55,sh=new THREE.Shape();
  sh.moveTo(b,-t);sh.lineTo(W+t,-t);sh.lineTo(W+t,zTop+t);sh.lineTo(W-frontLen,zTop+t);sh.lineTo(W-frontLen,zTop);sh.lineTo(W,zTop);sh.lineTo(W,0);sh.lineTo(b,0);sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:wy,bevelEnabled:false});g.rotateX(Math.PI/2);g.translate(0,wy/2,0);return g;
}
function cornerGeom(L,r){
  const s=new THREE.Shape();s.moveTo(L,0);s.lineTo(r,0);s.absarc(r,r,r,-Math.PI/2,-Math.PI,true);s.lineTo(0,L);s.closePath();
  return new THREE.ExtrudeGeometry(s,{depth:0.012,bevelEnabled:true,bevelSize:0.004,bevelThickness:0.004,bevelSegments:2,curveSegments:10});
}

/* ---------- montagem do caderno ---------- */
const P={cover:0,leaf:[0,0,0,0]};
const B={leaves:[],pick:[],fp:null,elC:null,elO:null,corners:[],ribbon:null,rings:null};
const SEG=18;
function updateLeaf(lf,p){
  const th=Math.PI*p,c=Math.sin(Math.PI*p)*0.9,ds=PW/SEG,pos=lf.gF.attributes.position;
  let X=0,Z=0;
  for(let ix=0;ix<=SEG;ix++){
    const s=ix*ds,ph=th-c*(s/PW);
    if(ix>0){const pm=th-c*((s-ds/2)/PW);X+=Math.cos(pm)*ds;Z+=Math.sin(pm)*ds;}
    const px=X-lf.dz*Math.sin(ph),pz=ZM+Z+lf.dz*Math.cos(ph);
    pos.setXYZ(ix,px,PH/2,pz);pos.setXYZ(SEG+1+ix,px,-PH/2,pz);
  }
  pos.needsUpdate=true;lf.gF.computeVertexNormals();lf.gF.computeBoundingSphere();lf.gF.computeBoundingBox();lf.last=p;
}
function build(){
  while(book.children.length){const ch=book.children[0];book.remove(ch);ch.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  B.leaves=[];B.pick=[];B.corners=[];
  const rc=RC(),rp=RP();
  const bShape=()=>rrShape(0,W,-H/2,H/2,0.02,rc), pShape=()=>rrShape(0,PW,-PH/2,PH/2,0.01,rp);
  const sh=m=>{m.castShadow=true;m.receiveShadow=true;return m;};
  const ext=(s,d)=>new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:14});
  const pageMat=(i,back)=>new THREE.MeshStandardMaterial({map:texPages[i],roughness:.92,side:back?THREE.BackSide:THREE.FrontSide,alphaTest:.5});

  // contracapa
  const back=new THREE.Group();
  back.add(sh(new THREE.Mesh(ext(bShape(),TB),mk.boardEdge)));
  const bo=new THREE.Mesh(faceGeom(bShape(),W,H,true),mk.back);bo.position.z=-0.0008;bo.receiveShadow=true;back.add(bo);
  const bi=new THREE.Mesh(faceGeom(bShape(),W,H,false),mk.liningBack);bi.position.z=TB+0.0008;bi.receiveShadow=true;back.add(bi);
  const pen=new THREE.Mesh(new THREE.TorusGeometry(.11,.034,10,28),mk.pen);pen.scale.set(1,1,.55);pen.position.set(W+.085,H*.2,TB/2);pen.castShadow=true;back.add(pen);B.pen=pen;
  book.add(back);

  // bloco de folhas
  const block=sh(new THREE.Mesh(ext(pShape(),TBLOCK),[mk.paperCap,mk.edge]));block.position.z=TB;book.add(block);
  const bf=new THREE.Mesh(faceGeom(pShape(),PW,PH,false),pageMat(2*N,false));bf.position.z=BLOCK_TOP+0.0004;bf.receiveShadow=true;bf.userData.dir='next';book.add(bf);B.pick.push(bf);

  // folhas que viram
  for(let i=0;i<N;i++){
    const gF=new THREE.PlaneGeometry(PW,PH,SEG,1),uvB=gF.attributes.uv.clone();
    for(let k=0;k<uvB.count;k++)uvB.setX(k,1-uvB.getX(k));
    const gB=new THREE.BufferGeometry();gB.setAttribute('position',gF.attributes.position);gB.setAttribute('normal',gF.attributes.normal);gB.setAttribute('uv',uvB);gB.setIndex(gF.index);
    const mF=new THREE.Mesh(gF,pageMat(2*i,false)),mB=new THREE.Mesh(gB,pageMat(2*i+1,true));
    mF.userData.dir='next';mB.userData.dir='prev';
    [mF,mB].forEach(m=>{m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;book.add(m);B.pick.push(m);});
    const lf={gF,mF,mB,dz:(BLOCK_TOP+0.0012*(N-i))-ZM,last:-1};
    B.leaves.push(lf);updateLeaf(lf,P.leaf[i]);
  }

  // capa frontal (articula no eixo das argolas)
  const fp=new THREE.Group();fp.position.z=ZM;const fb=new THREE.Group();fb.position.z=FZ0-ZM;fp.add(fb);
  fb.add(sh(new THREE.Mesh(ext(bShape(),TB),mk.boardEdge)));
  const fo=new THREE.Mesh(faceGeom(bShape(),W,H,false),mk.front);fo.position.z=TB+0.0008;fo.receiveShadow=true;fb.add(fo);
  const fi=new THREE.Mesh(faceGeom(bShape(),W,H,true),mk.lining);fi.position.z=-0.0008;fi.userData.dir='prev';fb.add(fi);B.pick.push(fi);
  book.add(fp);B.fp=fp;

  // cantoneiras
  const L=0.3,rr_=Math.min(rc,L*0.9);
  [[1,fb,TB+0.0008,1],[-1,fb,TB+0.0008,1],[1,back,-0.0008,-1],[-1,back,-0.0008,-1]].slice(0,S.cornerN==='2'?2:4).forEach(([sy,par,z,sz])=>{
    const m=new THREE.Mesh(cornerGeom(L,Math.max(.001,rr_)),mk.corner);
    m.position.set(W-0.0,sy*H/2,z);m.scale.set(-1,-sy,sz);m.castShadow=true;par.add(m);B.corners.push(m);
  });

  // elástico (fechado envolve tudo; aberto envolve só contracapa + bloco)
  const EW=ELW[S.elW]||.15;
  B.elC=new THREE.Mesh(elasticGeom(T+0.001,EW),mk.elC);B.elO=new THREE.Mesh(elasticGeom(BLOCK_TOP+0.004,EW),mk.elO);
  B.flC=new THREE.Mesh(flapGeom(T,.6),mk.flC);B.flO=new THREE.Mesh(flapGeom(BLOCK_TOP,.1),mk.flO);
  B.mag=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.022,28),mk.mag);B.mag.rotation.x=Math.PI/2;B.mag.position.set(W-.6+.12,0,T+.016+.011);
  [B.elC,B.elO,B.flC,B.flO,B.mag].forEach(m=>{m.castShadow=true;m.receiveShadow=true;book.add(m);});

  // fita marcadora
  const rs=new THREE.Shape();rs.moveTo(-0.03,0);rs.lineTo(0.03,0);rs.lineTo(0.03,-0.5);rs.lineTo(0,-0.43);rs.lineTo(-0.03,-0.5);rs.closePath();
  const rib=new THREE.Mesh(new THREE.ShapeGeometry(rs),mk.ribbon);rib.position.set(W*0.56,-H/2+0.02,ZM-0.02);rib.rotation.x=-0.1;rib.castShadow=true;book.add(rib);B.ribbon=rib;
  const rib2=new THREE.Mesh(new THREE.ShapeGeometry(rs),mk.ribbon2);rib2.position.set(W*0.44,-H/2+0.02,ZM-0.03);rib2.rotation.x=-0.08;rib2.castShadow=true;book.add(rib2);B.ribbon2=rib2;
  if(S.fin.divider){ // divisórias com aba, escalonadas na lateral do bloco
    const n=S.divN,pal=['#e58fb0','#b99bd9','#7fb99a','#6fa3d8','#e8cf8f'];
    for(let k=0;k<n;k++){
      const col=S.fc.divider==='rainbow'?pal[k%pal.length]:S.fc.divider;
      const m=new THREE.Mesh(new THREE.BoxGeometry(.2,.5,.012),new THREE.MeshStandardMaterial({color:col,roughness:.6}));
      m.position.set(PW+.05,PH/2-.45-k*((PH-1.1)/Math.max(1,n-1)),TB+(k+1)/(n+1)*TBLOCK);m.castShadow=true;m.receiveShadow=true;book.add(m);
    }
  }

  buildRings();applyFinish();
}
function buildRings(){
  if(B.rings){book.remove(B.rings);B.rings.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  const g=new THREE.Group();g.position.z=ZM;
  const ys=holeList(),wire=S.ringType==='wire',R=ringR();
  let geo;
  if(wire){geo=new THREE.TorusGeometry(R,0.0155,12,48);geo.rotateX(Math.PI/2);}
  else{const pr=[[0,-.04],[R*.78,-.04],[R*.93,-.035],[R,-.02],[R,.02],[R*.93,.035],[R*.78,.04],[0,.04]].map(a=>new THREE.Vector2(a[0],a[1]));geo=new THREE.LatheGeometry(pr,40);}
  ys.forEach(y0=>{
    const y=-H/2+y0;
    const offs=wire?[-0.03,0.03]:[0];
    offs.forEach(o=>{const m=new THREE.Mesh(geo,mk.ring);m.position.set(wire?0:-0.02,y+o,0);m.castShadow=true;m.receiveShadow=true;g.add(m);});
  });
  if(S.fin.charm&&ys.length){
    const yt=-H/2+Math.max(...ys),cm=new THREE.MeshStandardMaterial({color:S.fc.charm,metalness:1,roughness:.25,envMapIntensity:1.3}),sh=new THREE.Shape();
    if(S.charmShape==='star'){for(let i=0;i<10;i++){const r=i%2?0.045:0.1,a=Math.PI/2+i*Math.PI/5,px=Math.cos(a)*r,py=Math.sin(a)*r;if(i)sh.lineTo(px,py);else sh.moveTo(px,py);}sh.closePath();}
    else{sh.moveTo(0,-.09);sh.bezierCurveTo(-.15,.02,-.1,.11,0,.05);sh.bezierCurveTo(.1,.11,.15,.02,0,-.09);}
    const cmesh=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2}),cm);
    cmesh.position.set(-R-.04,yt-.2,-.01);cmesh.castShadow=true;g.add(cmesh);
    const ch=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.12,6),cm);ch.position.set(-R-.04,yt-.07,0);g.add(ch);
  }
  if(S.fin.tassel&&ys.length>1){
    const o=ys.slice().sort((a,b)=>b-a),yt=-H/2+o[Math.min(o.length-1,S.fin.charm?3:1)],x0=-R-.04;
    const fio=new THREE.MeshStandardMaterial({color:S.fc.tassel,roughness:.75}),pt=(ge,y,mt)=>{const q=new THREE.Mesh(ge,mt||fio);q.position.set(x0,y,0);q.castShadow=true;g.add(q);};
    pt(new THREE.CylinderGeometry(.007,.007,.16,6),yt-.08);pt(new THREE.SphereGeometry(.042,14,12),yt-.18);
    pt(new THREE.CylinderGeometry(.036,.036,.022,16),yt-.215,new THREE.MeshStandardMaterial({color:'#d4a94a',metalness:1,roughness:.3}));
    pt(new THREE.CylinderGeometry(.034,.06,.3,18),yt-.375);
  }
  book.add(g);B.rings=g;needs=true;
}
function applyFinish(){
  if(!B.elC)return;
  B.elC.visible=B.elO.visible=!!S.fin.elastic;
  mk.elC.color.set(S.fc.elastic);mk.elO.color.set(S.fc.elastic);
  B.corners.forEach(m=>m.visible=!!S.fin.corner);mk.corner.color.set(S.fc.corner);
  B.ribbon.visible=!!S.fin.ribbon;mk.ribbon.color.set(S.fc.ribbon);
  B.pen.visible=!!S.fin.pen;mk.pen.color.set(S.fc.pen);
  B.ribbon2.visible=!!S.fin.ribbon2;mk.ribbon2.color.set(S.fc.ribbon2);
  mk.flC.color.set(S.fc.magnet);mk.flO.color.set(S.fc.magnet);
  mk.ring.color.set(S.ring);const white=S.ring==='#f4f1ec';mk.ring.metalness=white?.12:.55;mk.ring.roughness=white?.38:.3;
  drawEdge();needs=true;
}

/* ================= animação ================= */
const tweens=[];
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
function tween(obj,k,to,dur,delay=0){
  for(let i=tweens.length-1;i>=0;i--)if(tweens[i].obj===obj&&tweens[i].k===k)tweens.splice(i,1);
  tweens.push({obj,k,from:obj[k],to,dur,delay,t0:performance.now()});needs=true;
}
const cur={rx:S.rx,ry:S.ry,sc:1,shift:-W/2};
let tShift=-W/2,dragging=false,needs=true,last=performance.now();
const render=()=>{needs=true;};
function targetScale(){
  const sw=stage.clientWidth,sh=stage.clientHeight;
  const bw=S.open?W*100*2.3:W*100*1.9;
  const base=Math.min(sw/bw,sh/(H*100*1.32));
  const z=SIZES.find(x=>x.k===S.size);
  const sOld=base*S.zoom*Math.pow(z.h/210,.5)/1.15;
  const visH=2*CAM_D*Math.tan(camera.fov*Math.PI/360);
  return sOld*100/(sh/visH);
}
function resize(){
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();needs=true;
}
function apply(){
  turn.rotation.set(-cur.rx*D2R,cur.ry*D2R,0,'XYZ');turn.scale.setScalar(cur.sc);shiftG.position.x=cur.shift;
  B.leaves.forEach((lf,i)=>{if(Math.abs(P.leaf[i]-lf.last)>1e-5)updateLeaf(lf,P.leaf[i]);});
  B.fp.rotation.y=-Math.PI*P.cover;
  const f=1-Math.min(1,Math.max(0,P.cover/0.14));
  mk.elC.opacity=f;mk.elO.opacity=1-f;B.elC.visible=S.fin.elastic&&f>0.01;B.elO.visible=S.fin.elastic&&f<0.99;
  mk.elC.depthWrite=f>.99;mk.elO.depthWrite=f<.01;
  mk.flC.opacity=f;mk.flO.opacity=1-f;mk.mag.opacity=f;
  B.flC.visible=!!S.fin.magnet&&f>0.01;B.flO.visible=!!S.fin.magnet&&f<0.99;B.mag.visible=!!S.fin.magnet&&f>0.01;
  mk.flC.depthWrite=f>.99;mk.flO.depthWrite=f<.01;
}
function loop(now){
  requestAnimationFrame(loop);
  const dt=Math.min(.05,(now-last)/1000);last=now;let moving=false;
  for(let i=tweens.length-1;i>=0;i--){
    const tw=tweens[i],e=now-tw.t0-tw.delay;moving=true;if(e<0)continue;
    const u=Math.min(1,e/tw.dur);tw.obj[tw.k]=tw.from+(tw.to-tw.from)*ease(u);if(u>=1)tweens.splice(i,1);
  }
  const k=dragging?1:1-Math.exp(-dt*5),ts=targetScale();
  [['rx',S.rx],['ry',S.ry],['sc',ts],['shift',tShift]].forEach(([n,t])=>{const d=t-cur[n];if(Math.abs(d)>1e-4){cur[n]+=d*k;moving=true;}else cur[n]=t;});
  if(moving||needs){apply();renderer.render(scene,camera);needs=false;}
}
function settle(){
  tweens.forEach(tw=>{tw.obj[tw.k]=tw.to;});tweens.length=0;
  cur.rx=S.rx;cur.ry=S.ry;cur.sc=targetScale();cur.shift=tShift;apply();renderer.render(scene,camera);
}

/* ---------- aberturas e passos ---------- */
let tok=0;
function later(fn,ms,t){setTimeout(()=>{if(t===tok)fn();},Math.max(0,ms));}
function setLeaf(i,flipped,delay){tween(P.leaf,i,flipped?1:0,950,delay);}
function setCover(open){tween(P,'cover',open?1:0,1150,0);}
function setSpread(s){
  const cur_=S.spread;if(s===cur_)return;
  B.leaves.forEach((_,i)=>{
    let d=0;
    if(s>cur_&&i>=cur_&&i<s)d=(i-cur_)*110;
    if(s<cur_&&i>=s&&i<cur_)d=(cur_-1-i)*110;
    setLeaf(i,i<s,d);
  });
  S.spread=s;updatePager();
}
function openBook(){S.open=true;setCover(true);tShift=0;render();}
function closeBook(t){
  let d=0;
  if(S.spread>0){d=(S.spread-1)*110+650;setSpread(0);}
  if(S.open){
    later(()=>{setCover(false);tShift=-W/2;S.open=false;render();},d,t);
    d+=1150;
  }
  return d;
}
function setView(v){S.rx=v.rx;S.ry=v.ry;render();}
function setStep(n){
  tok++;const t=tok;
  S.step=n;S.zoom=1;
  $$('#stepper button').forEach(b=>{const k=+b.dataset.step;b.classList.toggle('on',k===n);b.classList.toggle('done',k<n);});
  $$('.step').forEach(s=>s.classList.toggle('on',+s.dataset.step===n));
  $('#hint').textContent=HINTS[n];$('#badge').textContent=BADGES[n];
  $('#back').style.visibility=n===1?'hidden':'visible';$('#back').style.flex=n===6?'1':'none';
  const f=$('#forward');f.style.display=n===6?'none':'block';
  f.textContent=n===5?'Ver pré-orçamento →':'Próximo passo →';f.classList.toggle('gold',n===5);
  $('.panel-scroll').scrollTop=0;
  if(STEPS[n].open){if(!S.open)openBook();setView(STEPS[n].view);}
  else{const d=closeBook(t);later(()=>setView(STEPS[n].view),d-450,t);if(d===0)setView(STEPS[n].view);}
  updateSummary();
}
function updatePager(){
  const s=S.spread;
  $('#pgLabel').textContent=s===0?'Capa interna · Página 1':(s===N?`Páginas ${2*N}–${2*N+1}`:`Páginas ${2*s}–${2*s+1}`);
  const m=real();
  if(m)$('#pgLabel').textContent=s===0?'Capa interna · Página 1':`Páginas ${m.no3d[2*s-1]} e ${m.no3d[2*s]} de ${m.total}`;
  $('#pgSub').textContent=m?`Amostra ${s+1} de ${N+1}`:`Abertura ${s+1} de ${N+1}`;
  $('#prev').disabled=s===0;$('#next').disabled=s===N;
  $$('#chips .chip').forEach(c=>c.classList.toggle('on',c.dataset.pat===visiblePattern()));
}

/* ================= imagem da capa ================= */
const drop=$('#drop');
function dropState(st){drop.className='drop st-'+st+(drop.classList.contains('over')?' over':'');}
function setImage(data,name){
  S.img=data;S.imgName=name;$('#thumb').src=data;$('#fname').textContent=name;
  const im=new Image();im.onload=()=>{S.imgEl=im;applyCover();updateSummary();};im.src=data;
  dropState('done');updateSummary();
}
function processFile(file){
  if(!file||!file.type.startsWith('image/')){toast('Escolha um arquivo de imagem (JPG, PNG…).');return;}
  dropState('busy');$('#busyTxt').textContent='Processando imagem…';
  const bar=$('#barFill');bar.style.transition='none';bar.style.width='0';
  requestAnimationFrame(()=>{bar.style.transition='width .9s ease';bar.style.width='92%';});
  const url=URL.createObjectURL(file),img=new Image(),t0=performance.now();
  img.onload=()=>{
    const r=Math.min(1,1400/Math.max(img.width,img.height));
    const c=document.createElement('canvas');c.width=Math.round(img.width*r);c.height=Math.round(img.height*r);
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    const data=c.toDataURL('image/jpeg',.9);URL.revokeObjectURL(url);
    const wait=Math.max(0,900-(performance.now()-t0));
    setTimeout(()=>{bar.style.transition='width .2s';bar.style.width='100%';setTimeout(()=>setImage(data,file.name),220);},wait);
  };
  img.onerror=()=>{dropState('idle');toast('Não consegui ler essa imagem. Tente outra.');};
  img.src=url;
}
function sunArt(){
  const w=560,h=760,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  x.fillStyle='#8d6db8';x.fillRect(0,0,w,h);
  let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  for(let i=0;i<40;i++){x.fillStyle=`rgba(255,255,255,${.02+rnd()*.04})`;x.beginPath();x.arc(rnd()*w,rnd()*h,20+rnd()*60,0,7);x.fill();}
  const flower=(cx,cy,r)=>{
    x.fillStyle='#5f7a4a';
    for(let k=0;k<3;k++){x.save();x.translate(cx,cy);x.rotate(k*2.1+rnd());x.beginPath();x.ellipse(r*1.25,0,r*.7,r*.22,0,0,7);x.fill();x.restore();}
    for(let ring=0;ring<2;ring++){for(let i=0;i<16;i++){x.save();x.translate(cx,cy);x.rotate(i/16*Math.PI*2+ring*.2);x.fillStyle=ring?'#f2a516':'#f7bf3a';x.beginPath();x.ellipse(r*(ring?.8:.9),0,r*.38,r*.16,0,0,7);x.fill();x.restore();}}
    x.fillStyle='#4a2a1a';x.beginPath();x.arc(cx,cy,r*.5,0,7);x.fill();
    x.fillStyle='#6b3f22';x.beginPath();x.arc(cx,cy,r*.34,0,7);x.fill();
  };
  const baby=(cx,cy,n,sp)=>{for(let i=0;i<n;i++){const px=cx+(rnd()-.5)*sp,py=cy+(rnd()-.5)*sp*.8;x.strokeStyle='#6b7f52';x.lineWidth=1;x.beginPath();x.moveTo(px,py);x.lineTo(px+(rnd()-.5)*20,py+22);x.stroke();x.fillStyle='rgba(255,255,255,.88)';x.beginPath();x.arc(px,py,2+rnd()*2.5,0,7);x.fill();}};
  baby(150,660,50,260);baby(430,690,50,240);baby(470,70,30,160);
  [[90,640,52],[200,705,40],[300,695,34],[420,650,46],[480,725,38],[60,730,32],[505,65,36],[430,38,26]].forEach(f=>flower(...f));
  for(let i=0;i<60;i++){x.fillStyle=`rgba(255,255,255,${.3+rnd()*.5})`;x.beginPath();x.arc(rnd()*w,rnd()*h*.8,1+rnd()*1.6,0,7);x.fill();}
  return c.toDataURL('image/jpeg',.92);
}
function lotusArt(){
  const w=560,h=760,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2e1238');g.addColorStop(.55,'#6b2f5f');g.addColorStop(1,'#b283c2');
  x.fillStyle=g;x.fillRect(0,0,w,h);
  let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  for(let i=0;i<70;i++){x.fillStyle=`rgba(240,214,150,${.25+rnd()*.6})`;x.beginPath();x.arc(rnd()*w,rnd()*h*.55,.8+rnd()*2,0,7);x.fill();}
  x.save();x.beginPath();x.arc(400,160,62,0,7);x.clip();x.fillStyle='#e8cf8f';x.beginPath();x.rect(0,0,w,h);x.arc(425,145,54,0,7);x.fill('evenodd');x.restore();
  const gold='#e8cf8f';x.strokeStyle=gold;x.lineWidth=3;x.lineJoin='round';
  const petal=(a,len,wid,al)=>{x.save();x.translate(280,500);x.rotate(a*Math.PI/180);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(wid,-len*.35,wid*.7,-len*.8,0,-len);x.bezierCurveTo(-wid*.7,-len*.8,-wid,-len*.35,0,0);x.fillStyle=`rgba(255,232,190,${al})`;x.fill();x.stroke();x.restore();};
  [-72,72].forEach(a=>petal(a,120,46,.10));[-42,42].forEach(a=>petal(a,150,52,.14));petal(0,185,56,.2);
  x.lineWidth=3;x.beginPath();x.moveTo(110,505);x.quadraticCurveTo(195,470,280,505);x.quadraticCurveTo(365,470,450,505);x.lineTo(450,565);x.quadraticCurveTo(365,530,280,565);x.quadraticCurveTo(195,530,110,565);x.closePath();
  x.fillStyle='rgba(255,232,190,.10)';x.fill();x.stroke();x.beginPath();x.moveTo(280,505);x.lineTo(280,565);x.stroke();
  x.fillStyle=gold;x.textAlign='center';x.font='700 40px "Cinzel Decorative", serif';x.fillText('Lotus Bloom',w/2,650);
  x.font='34px Parisienne, cursive';x.fillText('seu caderno, do seu jeito',w/2,700);
  return c.toDataURL('image/jpeg',.92);
}
const sampleArt=k=>k==='sun'?sunArt():lotusArt();

/* ================= orçamento ================= */
const nameOf=(list,v)=>(list.find(x=>x[0]===v)||[,'—'])[1];
const BRL=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const isPremium=()=>!!(PAPERS.find(p=>p[0]===S.paper)||[])[2];
const CODE='LB-'+(()=>{const d=new Date();return String(d.getDate()).padStart(2,'0')+String(d.getMonth()+1).padStart(2,'0');})()+'-'+Math.random().toString(36).slice(2,5).toUpperCase();
function finDetail(k){if(k==='pocket')return 'Parte interna da capa';if(k==='label')return (S.owner||S.name).trim()||'Com o nome da cliente';if(k==='tassel')return nameOf(FCOL.tassel,S.fc.tassel);if(k==='charm')return (S.charmShape==='star'?'Estrela, ':'Coração, ')+nameOf(FCOL.charm,S.fc.charm);if(k==='divider')return S.divN+' abas, '+nameOf(FCOL.divider,S.fc.divider);if(k==='frame')return nameOf(FCOL.frame,S.fc.frame);if(k==='paper')return nameOf(PAPERS,S.paper);if(k==='round')return 'Capa e folhas';return FCOL[k]?nameOf(FCOL[k],S.fc[k]):'';}
function secList(){const tot=S.sheets;let used=0;return S.sections.map((s,i)=>{const last=i===S.sections.length-1;const n=last?Math.max(0,tot-used):Math.min(Math.max(0,+s.sheets||0),Math.max(0,tot-used));used+=n;return {pat:s.pat,n};});}
function applySections(){
  if(!S.secOn||S.tpl)return;const L=secList();
  for(let i=0;i<S.pages.length;i++){const sh=i/(2*N)*S.sheets;let acc=0,pat=L[L.length-1].pat;for(const x of L){acc+=x.n;if(sh<acc-1e-9){pat=x.pat;break;}}S.pages[i]=pat;}
}
function renderSections(){
  const box=$('#secRows');box.innerHTML='';
  S.sections.forEach((s,i)=>{
    const row=document.createElement('div');row.className='secrow';
    const sel=document.createElement('select');sel.className='field';PATS.forEach(([k,n])=>{const o=document.createElement('option');o.value=k;o.textContent=n;sel.appendChild(o);});sel.value=s.pat;sel.onchange=()=>{s.pat=sel.value;sync();};row.appendChild(sel);
    if(i<S.sections.length-1){const inp=document.createElement('input');inp.type='number';inp.min=0;inp.className='field';inp.value=s.sheets;inp.oninput=()=>{s.sheets=Math.max(0,+inp.value||0);sync();};row.appendChild(inp);const u=document.createElement('span');u.textContent='folhas';row.appendChild(u);}
    else{const t=document.createElement('span');t.className='secrest';row.appendChild(t);}
    if(S.sections.length>2){const x=document.createElement('button');x.textContent='×';x.setAttribute('aria-label','Remover seção');x.onclick=()=>{S.sections.splice(i,1);renderSections();sync();};row.appendChild(x);}
    box.appendChild(row);
  });
  refreshSecText();
}
function refreshSecText(){const L=secList(),t=$('#secRows .secrest');if(t)t.textContent=`restante: ${L[L.length-1].n} folhas`;}
const CONS='a consultar';
const VAL=v=>v==null?CONS:BRL(v);
const ehAgenda=k=>!!(k&&REAIS[k]&&REAIS[k].grupo!=='planner');
/* produto do cadastro que corresponde ao caderno montado (null = sem preço no Ateliê) */
const chaveProd=(k,size)=>size==='B5/Colegial'&&REAIS[k]?'colegial':size==='A5'&&ehAgenda(k)&&(REAIS[k].medida||'A5')==='A5'?'agendaA5':!k&&size==='A6'?'cadernoA6':null;
const prodDe=(k,size)=>LBP.produtos[chaveProd(k,size)]||null;
function prodAtual(){
  const c=chaveProd(S.tpl,S.size);
  if(c==='cadernoA6'){const pats=S.secOn?secList().filter(x=>x.n>0).map(x=>x.pat):S.pages;if(S.sheets>100||!pats.every(x=>PATS_A6.includes(x)))return null;}
  return LBP.produtos[c]||null;
}
const incluiBase=()=>(prodAtual()||{}).inclui||[];
const luxOk=()=>{const p=prodAtual();return !(p&&p.inclui.length&&p.luxo==null);};   // modelo que já vem completo não tem Luxo à parte
const luxOn=()=>S.lux&&luxOk();
const luxoPreco=()=>(prodAtual()||{}).luxo??null;
const doLuxo=()=>{const p=prodAtual();return p&&p.luxo!=null&&p.luxoInclui.length?[p.luxoInclui,p.luxoTxt]:[LUXO_PADRAO,LUXO_PADRAO_TXT];};
const inclusos=()=>luxOn()?[...new Set([...incluiBase(),...doLuxo()[0]])]:incluiBase();
const papelLivre=()=>!S.tpl||S.tpl==='pdf';   // miolo pronto sai sempre em papel branco
function derivar(){   // S.esc = adicionais que a pessoa marcou; S.fin = o que vai no caderno
  if(!papelLivre())S.paper=PAPERS[0][0];
  const inc=inclusos(),lux=luxOn();
  FKEYS.forEach(k=>{S.fin[k]=inc.includes(k)||(!lux&&!!S.esc[k]);});
  if(inc.includes('elastic'))S.fin.magnet=false;
  S.fin.paper=isPremium();
  const d=diaAuto();if(S.dia!==d)S.dia=d;
}

const precoDe=(k,size)=>(prodDe(k,size)||{}).essencial??null;
const modeloNome=()=>`${ehAgenda(S.tpl)&&S.size!=='B5/Colegial'?'Agenda':S.tpl&&(REAIS[S.tpl]||{}).grupo==='planner'?'Planner':'Caderno'} ${S.size}`;
function argolaTxt(){
  const f=folhas();
  return `${S.ringType==='wire'?'Wire-o':'Discos de'} ${diaTxt()} ${nameOf(RINGS,S.ring).toLowerCase()}${f>250?' (a Leh confirma, passa de 250 folhas)':''}`;
}
function acabTxt(){
  if(luxOn())return 'Luxo: '+lista(doLuxo()[1]);
  const p=prodAtual();return 'Essencial'+(p&&p.inclui.length?', já com '+lista(p.incluiTxt):'');
}
function quote(){
  const z=SIZES.find(x=>x.k===S.size),lines=[],p=prodAtual(),lux=luxOn(),inc=inclusos();
  lines.push({t:`${modeloNome()} · ${lux?'Luxo':'Essencial'}`,s:'Capa personalizada, miolo e wire-o'+(lux?', com '+lista(doLuxo()[1]):p&&p.inclui.length?', com '+lista(p.incluiTxt):''),v:p?(lux?p.luxo:p.essencial):null,lux});
  const base=lines[0].v,adic=(t,s0,v)=>lines.push({t,s:s0,v:v??null,extra:true});
  if(S.ringType==='disc')adic('Encadernação em discos','No lugar do wire-o');
  if(TEXP[S.texture])adic('Capa: '+nameOf(TEXTURES,S.texture).toLowerCase(),'Textura da capa');
  FKEYS.forEach(k=>{if(S.fin[k]&&!inc.includes(k))adic(FNAME[k],finDetail(k)+(LBP.disponivel[k]===false?' · sem estoque agora':''),LBP.adicionais[k]);});
  KITS.forEach(([k,n])=>{if(S.kits[k])adic(n,'Extra do kit');});
  const consulta=base!=null&&lines.some(l=>l.v==null);
  const unit=base==null?null:lines.reduce((t,l)=>t+(l.v||0),0);
  if(S.qty>1)lines.push({t:`Quantidade: ${S.qty} cadernos iguais`,s:`${S.qty-1} ${S.qty>2?'unidades adicionais':'unidade adicional'}`,v:unit==null?null:unit*(S.qty-1)});
  const total=unit==null?null:Math.round(unit*S.qty*100)/100;
  const resumo=[
    ['Modelo e tamanho',`${modeloNome()} (${z.w} × ${z.h} mm)`],
    ['Miolo',patSummary()+(papelLivre()?`, papel ${nameOf(PAPERS,S.paper).toLowerCase()}`:'')],
    ['Folhas',`${folhas()} folhas${real()?` (${real().total} páginas)`:''}`],
    ['Encadernação',argolaTxt()],
    ['Acabamento',acabTxt()],
    ...(lux?[]:[['Adicionais',lines.filter(l=>l.extra).map(l=>l.t).join(', ')||'Nenhum']])
  ];
  return {z,lines,unit,total,consulta,resumo};
}
const totTxt=q=>q.total==null?'A consultar':BRL(q.total)+(q.consulta?' + itens a consultar':'');
function patSummary(){
  if(S.tpl==='pdf')return `miolo próprio (PDF ${S.pdfName||''}, ${S.pdfCount} páginas; vou enviar o arquivo)`;
  if(S.tpl)return TPLS[S.tpl].name;
  if(S.secOn)return secList().filter(x=>x.n>0).map(x=>x.n+' fls '+nameOf(PATS,x.pat).toLowerCase()).join(' + ');
  const count={};S.pages.forEach(p=>count[p]=(count[p]||0)+1);
  const main=Object.entries(count).sort((a,b)=>b[1]-a[1])[0][0];
  return nameOf(PATS,main)+(Object.keys(count).length>1?' (com variações)':'');
}
function coverExtras(){
  const a=[];
  if(S.texture!=='satin')a.push('acabamento '+nameOf(TEXTURES,S.texture).toLowerCase());
  if(S.extra.trim())a.push(`frase "${S.extra.trim()}" ${S.extraPos==='top'?'em cima':'embaixo'}, fonte ${nameOf(NAMEFONTS.map(f=>[f[0],f[1]]),S.extraFont).toLowerCase()}`);
  if(S.icon!=='none')a.push((S.icon==='mono'?'monograma':'ícone '+nameOf(ICONS,S.icon).toLowerCase())+(S.iconPos==='top'?' em cima':' embaixo'));
  if(S.fin.frame)a.push('moldura '+nameOf(FRAMES,S.frameStyle).toLowerCase());
  if(S.nameSize!==1)a.push('nome em '+Math.round(S.nameSize*100)+'% do tamanho padrão');
  return a;
}
function backDesc(){
  const b=S.backEl?'arte própria na contracapa (vou enviar o arquivo)':S.img&&S.backArt?'mesma arte da capa':'cor lisa';
  const l=S.liningMode==='custom'?`forro ${nameOf(LINCOLS,S.liningCol).toLowerCase()}${S.liningPat!=='liso'?', estampa '+nameOf(LINPATS,S.liningPat).toLowerCase():''}`:(S.img&&S.backArt?'forro com a mesma arte':'forro na cor da capa');
  return b+'; '+l;
}
function buildMessage(q){
  const name=$('#cName').value.trim(),ph=$('#cPhone').value.trim(),note=$('#cNote').value.trim();
  const fins=FKEYS.filter(k=>S.fin[k]&&k!=='paper').map(k=>`${FNAME[k].toLowerCase()}${FCOL[k]?' ('+nameOf(FCOL[k],S.fc[k]).toLowerCase()+')':''}`);
  const L=[
    'Olá, Leh! Montei meu caderno no site e gostaria de confirmar o orçamento ✨',
    `Pré-orçamento ${CODE}`,'',
    ...q.resumo.filter(r=>r[0]!=='Adicionais').map(([a,b])=>`• ${a}: ${b}`),
    ...(luxOn()?[]:[`• Adicionais: ${q.lines.filter(l=>l.extra).map(l=>`${l.t.toLowerCase()} (${VAL(l.v)})`).join(', ')||'nenhum'}`]),
    ...(fins.length?[`• Cores dos acabamentos: ${fins.join(', ')}`]:[]),
    `• Capa: ${S.img?'minha imagem (vou enviar o arquivo)':'cor '+nameOf(COVERS,S.cover).toLowerCase()}; lombada ${nameOf(COVERS,S.cover).toLowerCase()}${S.name.trim()?`; nome na capa: ${S.name.trim()}${S.ini?' (com inicial grande)':''}`:''}${S.img&&S.backArt?'; mesma arte na contracapa e no forro':''}`,
    ...(coverExtras().length?[`• Detalhes da capa: ${coverExtras().join('; ')}`]:[]),
    `• Contracapa e forro: ${backDesc()}`,

    `• Furação: ${S.ringType==='wire'?'furo retangular 2:1':'furo cogumelo'}, ${holeDesc().toLowerCase()}`,
    ...(DATED.includes(S.tpl)?[`• Datas: a partir de ${MN[S.month-1].toLowerCase()} de ${S.year}, semana começando no ${S.wk?'segunda':'domingo'}`]:[]),



    ...(S.qty>1?[`• Quantidade: ${S.qty} cadernos iguais`]:[]),'',
    `Total estimado: ${totTxt(q)} (prazo de produção ${prazo()})`
  ];
  if(name)L.push(`Nome: ${name}`);if(ph)L.push(`WhatsApp: ${ph}`);if(note)L.push(`Obs.: ${note}`);
  return L.join('\n');
}
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function updateSummary(){
  derivar();
  const q=quote();
  $('#tbTotal').textContent=q.total==null?'A consultar':BRL(q.total);
  $('#tbSub').textContent=`${q.z.k} · ${folhas()} folhas${S.qty>1?' · '+S.qty+' un.':''}${q.consulta?' · + itens a consultar':''}`;
  $('#sizecap').textContent=`${q.z.k} · ${q.z.w} × ${q.z.h} mm · escala ilustrativa`;
  $$('#sizes .size').forEach(b=>b.classList.toggle('on',b.dataset.k===S.size));
  $$('#sheetSeg button').forEach(b=>{b.classList.toggle('on',!real()&&+b.dataset.sheets===S.sheets);b.disabled=!!real();});
  $('#sheetNote').textContent=real()?`Este miolo tem quantidade fixa: ${real().folhas} folhas. Wire-o indicado: ${argolaTxt()}.`:`Encadernação indicada para ${folhas()} folhas: ${argolaTxt()}.`;
  $('#paperBox').style.display=papelLivre()?'':'none';
  $('#sheetSeg').classList.toggle('dim',!!real());
  $$('.tpl').forEach(b=>{const k=b.dataset.tpl||null,t=TPLS[k];b.classList.toggle('on',k===S.tpl||(!!k&&(REAIS[S.tpl]||{}).varDe===k));$('.tp',b).textContent=VAL(precoDe(k,S.size));});
  $('#freeBox').classList.toggle('dim',!!(S.tpl||S.secOn));
  $('#tplNote').textContent=S.tpl?TPLS[S.tpl].note+'. As páginas mostradas são uma prévia; o miolo completo é impresso.':'Escolha um miolo pronto ou monte o seu com páginas livres.';
  const inc=inclusos(),lux=luxOn();
  $$('.opt').forEach(o=>{
    const k=o.dataset.fin,fixo=inc.includes(k),some=k==='paper'||(lux&&!fixo),sub=o.nextElementSibling;
    o.classList.toggle('on',!!S.fin[k]);o.classList.toggle('fixo',fixo);o.style.display=some?'none':'';
    if(sub&&sub.classList.contains('sub'))sub.style.display=some?'none':'';
    const i=$('input',o);i.checked=!!S.fin[k];i.disabled=fixo;
    $('em',o).textContent=fixo?'incluso':LBP.disponivel[k]===false?'sem estoque agora':LBP.adicionais[k]!=null?'+ '+BRL(LBP.adicionais[k]):CONS;
  });
  $$('.step[data-step="4"] .grp').forEach(g=>g.style.display=lux?'none':'');
  $('#acabT').textContent=lux?'Incluso no Luxo':'Adicionais avulsos';
  $('#acabN').textContent=lux?`O Luxo já leva ${lista(doLuxo()[1])}. Escolha só as cores.`:incluiBase().length?`Este modelo já vem com ${lista(prodAtual().incluiTxt)}. O restante é opcional e somado ao valor.`:'Marque só o que quiser. Cada adicional é somado ao preço do Essencial.';
  const pr=prodAtual();
  $('#acEss').setAttribute('aria-checked',!lux);$('#acLux').setAttribute('aria-checked',lux);$('#acLux').disabled=!luxOk();
  $('#acEssP').textContent=VAL(pr?pr.essencial:null);$('#acLuxP').textContent=luxOk()?VAL(luxoPreco()):'não se aplica';
  $('#acLuxT').textContent=luxOk()?`Já inclui ${lista(doLuxo()[1])}.`:'Este modelo já vem com os acabamentos no preço.';



  $$('[data-fin-sw]').forEach(box=>$$('.sw-btn',box).forEach(b=>b.classList.toggle('on',b.dataset.v===S.fc[box.dataset.finSw])));
  $('#quote').innerHTML=
    `<div class="qh"><b>Pré-orçamento</b><span>${CODE}</span></div>`+
    '<dl class="res">'+q.resumo.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')+`<div><dt>Capa</dt><dd>${S.img?'Sua imagem':'Cor '+nameOf(COVERS,S.cover).toLowerCase()}${S.name.trim()?', com o nome “'+esc(S.name.trim())+'”':''}</dd></div></dl>`+
    '<div class="qs">Valores</div>'+q.lines.map(l=>`<div class="ln"><span>${l.lux?'<b class="star">✦</b> ':''}${esc(l.t)}<small>${esc(l.s)}</small></span><span>${VAL(l.v)}</span></div>`).join('')+

    `<div class="tot"><span>Total estimado</span><span>${totTxt(q)}</span></div>`+
    `<div class="meta">Prazo de produção: ${prazo()}, com encomenda antecipada. ${q.total==null||q.consulta?'A Leh passa o valor dos itens “a consultar” no WhatsApp e':'A Leh'} confirma o preço final.${LBP.atualizado?` Valores do cadastro do ateliê de ${LBP.atualizado}.`:''}</div>`;
  $('#sendWa').href=`https://wa.me/${LEH_WA}?text=${encodeURIComponent(buildMessage(q))}`;
}

/* ================= controles ================= */
let sigPages='',sigCover='',sigRound='',sigRing='';
function sync(){
  derivar();
  applySections();
  if(real()&&!realImgs[S.tpl]&&!realFail[S.tpl])loadReal(S.tpl);
  const sp=[realVer,S.paper,S.tpl,S.pdfName+S.pdfCount,S.pages.join(),S.fin.round,ringSig(),S.tpl?S.name+'|'+S.owner+'|'+S.year+'|'+S.month+'|'+S.wk:''].join('|');
  const sc=[S.cover,S.img?S.img.length:0,S.imgEl?1:0,S.fit,S.backArt,S.name,S.ini,S.nameCol,S.nameFont,S.namePos,S.fin.label,S.owner,S.imgZoom,S.imgX,S.imgY,S.fin.foil,S.fin.frame,S.fc.foil,S.fc.frame,S.fin.pocket,S.texture,S.nameSize,S.extra,S.extraPos,S.extraFont,S.extraCol,S.icon,S.iconPos,S.frameStyle,S.backEl?S.backImg.length:0,S.liningMode,S.liningCol,S.liningPat,ringSig()].join('|');
  const sr=structSig(),sg=ringSig();
  if(sr!==sigRound){sigRound=sr;build();}
  else if(sg!==sigRing){buildRings();}
  sigRing=sg;
  if(sp!==sigPages){sigPages=sp;paintPages();}
  if(sc!==sigCover){sigCover=sc;applyCover();}
  root.style.setProperty('--paper',S.paper);root.style.setProperty('--ring',S.ring);
  $$('#coverSw .sw-btn').forEach(b=>b.classList.toggle('on',b.dataset.v===S.cover));
  $$('#paperSw .sw-btn').forEach(b=>b.classList.toggle('on',b.dataset.v===S.paper));
  $$('#ringSw .sw-btn').forEach(b=>b.classList.toggle('on',b.dataset.v===S.ring));
  $$('#nameSw .sw-btn').forEach(b=>b.classList.toggle('on',b.dataset.v===S.nameCol));
  $$('#extraSw .sw-btn').forEach(b=>b.classList.toggle('on',b.dataset.v===S.extraCol));
  $$('#linSw .sw-btn').forEach(b=>b.classList.toggle('on',b.dataset.v===S.liningCol));
  $$('#texSeg button').forEach(b=>b.classList.toggle('on',b.dataset.k===S.texture));
  $$('#iconSeg button').forEach(b=>b.classList.toggle('on',b.dataset.k===S.icon));
  $$('#iconPos button').forEach(b=>b.classList.toggle('on',b.dataset.k===S.iconPos));
  $$('#extraPos button').forEach(b=>b.classList.toggle('on',b.dataset.k===S.extraPos));
  $$('#extraFont button').forEach(b=>b.classList.toggle('on',b.dataset.f===S.extraFont));
  $$('#frameSeg button').forEach(b=>b.classList.toggle('on',S.fin.frame?b.dataset.k===S.frameStyle:b.dataset.k==='off'));
  $$('#linSeg button').forEach(b=>b.classList.toggle('on',b.dataset.k===S.liningMode));
  $$('#linPat button').forEach(b=>b.classList.toggle('on',b.dataset.k===S.liningPat));
  $('#linBox').style.display=S.liningMode==='custom'?'block':'none';
  $('#texNote').textContent=S.texture==='spot'?(S.name.trim()||S.extra.trim()||S.icon!=='none'||S.fin.frame?'Verniz brilhante só no nome, ícone e moldura; o resto da capa fica fosco.':'O verniz localizado aparece no nome, ícone ou moldura: adicione algum deles.'):(TEXP[S.texture]?'O valor deste acabamento é a consultar com a Leh.':'');
  $('#backNote').textContent=S.backEl?'Arte própria aplicada na contracapa: '+S.backName+'.':'Sem imagem própria: a contracapa segue a opção acima.';
  $('#backRm').style.display=S.backEl?'inline-block':'none';
  $('#secBox').style.display=S.tpl?'none':'block';refreshSecText();
  $('#dateBox').style.display=DATED.includes(S.tpl)?'block':'none';
  $$('#yearSeg button').forEach(b=>b.classList.toggle('on',+b.dataset.y===S.year));
  $('#monthSel').value=S.month;
  $$('#wkSeg button').forEach(b=>b.classList.toggle('on',+b.dataset.w===S.wk));
  const im=S.imgEl;$('#imgNote').textContent=!im?'Escolha uma imagem para ajustar o enquadramento.':(()=>{const need=Math.round(Math.max(sizeObj().w,sizeObj().h)/25.4*150),have=Math.round(Math.max(im.width,im.height)/S.imgZoom);return have<need*.8?`Atenção: a imagem tem cerca de ${have} px no lado maior neste zoom; para sair nítida em ${sizeObj().k} o ideal é pelo menos ${need} px.`:'Resolução boa para impressão neste tamanho e zoom.';})();
  $$('#elWSeg button').forEach(b=>b.classList.toggle('on',b.dataset.w===S.elW));
  $$('#cornSeg button').forEach(b=>b.classList.toggle('on',b.dataset.n===S.cornerN));
  $$('#divNSeg button').forEach(b=>b.classList.toggle('on',+b.dataset.n===S.divN));
  $$('#charmSeg button').forEach(b=>b.classList.toggle('on',b.dataset.s===S.charmShape));
  $('#qtyIn').value=S.qty;
  $('#qtyNote').textContent=S.qty>QTY_MAX_AUTO?'Acima de 5 cadernos o valor e o prazo precisam ser consultados com a Leh. O total abaixo é só uma referência.':'Prazo estimado: 7 a 15 dias. Acima de 5 cadernos iguais, consulte a Leh.';
  $('#pdfChange').style.display=S.tpl==='pdf'?'inline-block':'none';
  updatePix();scheduleSave();
  $$('#fontSeg button').forEach(b=>b.classList.toggle('on',b.dataset.f===S.nameFont));
  $$('#posSeg button').forEach(b=>b.classList.toggle('on',b.dataset.p===S.namePos));
  $('#diaT').textContent=argolaTxt();
  $('#diaN').textContent=`Escolhido automaticamente para ${folhas()} folhas.`+(S.ringType!=='wire'?' A Leh confirma o tamanho dos discos.':wireTem()?' Cor disponível no ateliê.':` ${nameOf(RINGS,S.ring)} nesse tamanho fica sob consulta.${wireCores().length?' Disponível agora: '+lista(wireCores()).toLowerCase()+'.':''}`);
  if(S.holeN>maxEnds())S.holeN=Math.max(1,maxEnds());
  buildHoleN();
  $$('#holeSeg button').forEach(b=>{b.classList.toggle('on',b.dataset.mode===(ends()?'ends':'full'));if(b.dataset.mode==='ends')b.disabled=maxEnds()<1;});
  $('#holeNWrap').style.display=ends()?'block':'none';
  $$('#holeNSeg button').forEach(b=>b.classList.toggle('on',+b.dataset.n===endsN()));
  const wire=S.ringType==='wire',z=sizeObj();
  $('#holeNote').textContent=wire
    ?`Furo retangular, passo 2:1 (12,7 mm entre furos). ${holeDesc()}.`
    :`Furo cogumelo, 25,4 mm entre furos. ${holeDesc()}.`;
  applyFinish();updateSummary();refreshThumbs();updatePager();
}
function makeSwatches(box,list,key,cls){
  list.forEach(([v,n])=>{
    const b=document.createElement('button');b.className='sw-btn'+(cls?' '+cls:'');b.style.background=v;b.title=n;b.setAttribute('aria-label',n);
    if(cls==='paper')b.textContent=n;
    b.dataset.v=v;b.onclick=()=>{S[key]=v;sync();};box.appendChild(b);
  });
}
makeSwatches($('#coverSw'),COVERS,'cover');
makeSwatches($('#paperSw'),PAPERS,'paper','paper');
makeSwatches($('#ringSw'),RINGS,'ring');
makeSwatches($('#nameSw'),NAMECOLS,'nameCol');
makeSwatches($('#extraSw'),NAMECOLS,'extraCol');
makeSwatches($('#linSw'),LINCOLS,'liningCol');
PATS.forEach(([k,n])=>{
  const b=document.createElement('button');b.className='chip';b.dataset.pat=k;
  b.innerHTML=`<span class="sw page pat-${k}"></span>${n}`;
  b.onclick=()=>{
    if(S.all)S.pages.fill(k);
    else{if(S.spread>0)S.pages[2*S.spread-1]=k;if(S.spread<=N)S.pages[2*S.spread]=k;}
    sync();
  };
  $('#chips').appendChild(b);
});

$('#file').onchange=e=>{processFile(e.target.files[0]);e.target.value='';};
['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('over');}));
['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('over');}));
drop.addEventListener('drop',e=>processFile(e.dataTransfer.files[0]));
const runSample=(kind,fname)=>{
  dropState('busy');$('#busyTxt').textContent='Gerando exemplo…';
  const bar=$('#barFill');bar.style.transition='none';bar.style.width='0';
  requestAnimationFrame(()=>{bar.style.transition='width .8s ease';bar.style.width='100%';});
  setTimeout(()=>setImage(sampleArt(kind),fname),850);
};
$('#sample').onclick=()=>runSample('lotus','exemplo-lotus-bloom.jpg');
$('#sample2').onclick=()=>runSample('sun','exemplo-girassois.jpg');
$('#removeImg').onclick=()=>{S.img=null;S.imgEl=null;S.imgName='';dropState('idle');sync();};
$$('#fitSeg button').forEach(b=>b.onclick=()=>{S.fit=b.dataset.fit;$$('#fitSeg button').forEach(x=>x.classList.toggle('on',x===b));sync();});
const holeDesc=()=>ends()?`${endsN()} furos em cima e ${endsN()} embaixo, com vão no meio (${holeList().length} no total)`:`Furação completa: ${ringCount()} furos no ${sizeObj().k}`;
$$('#ringSeg button').forEach(b=>b.onclick=()=>{
  if(S.ringType!==b.dataset.ring){S.ringType=b.dataset.ring;}
  $$('#ringSeg button').forEach(x=>x.classList.toggle('on',x===b));sync();
});
function buildHoleN(){
  const box=$('#holeNSeg');box.innerHTML='';
  for(let n=1;n<=Math.max(1,maxEnds());n++){const b=document.createElement('button');b.textContent=n;b.dataset.n=n;b.onclick=()=>{S.holeN=n;S.holeMode='ends';sync();};box.appendChild(b);}
}
$$('#holeSeg button').forEach(b=>b.onclick=()=>{S.holeMode=b.dataset.mode;sync();});
$('#allPages').onchange=e=>{S.all=e.target.checked;};
$('#prev').onclick=()=>setSpread(Math.max(0,S.spread-1));
$('#next').onclick=()=>setSpread(Math.min(N,S.spread+1));
$('#back').onclick=()=>setStep(Math.max(1,S.step-1));
$('#forward').onclick=()=>{if(S.step<6)setStep(S.step+1);};
$$('#stepper button').forEach(b=>b.onclick=()=>{const n=+b.dataset.step;if(n!==S.step)setStep(n);});

/* nome na capa, modelo de exemplo */
$('#nameIn').oninput=e=>{S.name=e.target.value;sync();};
$('#ownerIn').oninput=e=>{S.owner=e.target.value;sync();};
NAMEFONTS.forEach(([k,n,fam,,wt])=>{const b=document.createElement('button');b.textContent=n;b.dataset.f=k;b.style.fontFamily=fam;b.onclick=()=>{S.nameFont=k;sync();};$('#fontSeg').appendChild(b);});
NAMEPOS.forEach(([k,n])=>{const b=document.createElement('button');b.textContent=n;b.dataset.p=k;b.onclick=()=>{S.namePos=k;sync();};$('#posSeg').appendChild(b);});
$('#iniOn').onchange=e=>{S.ini=e.target.checked;sync();};
$('#backArt').onchange=e=>{S.backArt=e.target.checked;sync();};
const segBuild=(sel,list,key,attr,cb)=>list.forEach(([k,n])=>{const b=document.createElement('button');b.textContent=n;b.dataset[attr]=k;b.onclick=()=>{cb(k);sync();};$(sel).appendChild(b);});
segBuild('#texSeg',TEXTURES,'texture','k',k=>{S.texture=k;});
segBuild('#iconSeg',ICONS,'icon','k',k=>{S.icon=k;});
segBuild('#iconPos',[['top','Em cima'],['bottom','Embaixo']],'iconPos','k',k=>{S.iconPos=k;});
segBuild('#extraPos',[['top','Em cima'],['bottom','Embaixo']],'extraPos','k',k=>{S.extraPos=k;});
segBuild('#frameSeg',[['off','Sem moldura'],...FRAMES],'frameStyle','k',k=>{if(k==='off')S.esc.frame=false;else{S.frameStyle=k;S.esc.frame=true;if(luxOn())toast('A moldura em vinil é um adicional do Essencial. No Luxo entram só os itens inclusos.');}});
segBuild('#linSeg',[['auto','Automático'],['custom','Cor e estampa']],'liningMode','k',k=>{S.liningMode=k;});
segBuild('#linPat',LINPATS,'liningPat','k',k=>{S.liningPat=k;});
NAMEFONTS.forEach(([k,n,fam])=>{const b=document.createElement('button');b.textContent=n;b.dataset.f=k;b.style.fontFamily=fam;b.onclick=()=>{S.extraFont=k;sync();};$('#extraFont').appendChild(b);});
$('#extraIn').oninput=e=>{S.extra=e.target.value;sync();};
$('#nameSize').oninput=e=>{S.nameSize=e.target.value/100;sync();};
$('#backFile').onchange=e=>{loadBack(e.target.files[0]);e.target.value='';};
$('#backRm').onclick=()=>{S.backImg=null;S.backEl=null;S.backName='';sync();};
function loadBack(file){
  if(!file||!file.type.startsWith('image/')){toast('Escolha um arquivo de imagem (JPG, PNG…).');return;}
  const url=URL.createObjectURL(file),img=new Image();
  img.onload=()=>{const r=Math.min(1,1400/Math.max(img.width,img.height)),c=cv(Math.round(img.width*r),Math.round(img.height*r));c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);S.backImg=c.toDataURL('image/jpeg',.9);S.backName=file.name;const e=new Image();e.onload=()=>{S.backEl=e;sync();};e.src=S.backImg;};
  img.onerror=()=>toast('Não consegui ler essa imagem. Tente outra.');img.src=url;
}
function applyPreset(){
  Object.assign(S,{size:'A5',sheets:80,cover:'#8d6db8',name:'',ini:true,nameCol:'#ffffff',tpl:REAIS.doisc?'doisc':'agenda',ringType:'wire',ring:'#f4f1ec',paper:PAPERS[0][0],backArt:true,fit:'cover'});
  S.esc={};S.secOn=false;
  S.fc.elastic='#f4f1ec';S.fc.corner='#d4a94a';S.lux=true;
  $('#nameIn').value='';$('#iniOn').checked=true;$('#backArt').checked=true;
  $$('#ringSeg button').forEach(b=>b.classList.toggle('on',b.dataset.ring==='wire'));
  $$('#fitSeg button').forEach(b=>b.classList.toggle('on',b.dataset.fit==='cover'));
  setImage(sunArt(),'exemplo-girassois.jpg');sync();
  toast('Modelo carregado: agenda A5, girassóis, acabamento Luxo e wire-o branco.');
}
$('#preset').onclick=applyPreset;

/* tamanho, folhas, galeria de miolos, acabamentos, envio */
const AG1=Object.keys(REAIS).find(k=>ehAgenda(k)&&(REAIS[k].medida||'A5')==='A5');
SIZES.forEach(z=>{
  const b=document.createElement('button');b.className='size';b.dataset.k=z.k;
  const hp=Math.round(14+z.h/275*30),wp=Math.round(hp*z.w/z.h);
  b.innerHTML=`<span class="sil"><i style="width:${wp}px;height:${hp}px"></i></span>${z.k}<small>${z.w} × ${z.h} mm</small><span class="from">${z.k==='A6'?VAL(precoDe(null,'A6')):z.k==='A5'||z.k==='B5/Colegial'?(precoDe(AG1,z.k)==null?CONS:'agenda '+BRL(precoDe(AG1,z.k))):CONS}</span>`;
  b.onclick=()=>{S.size=z.k;sync();};
  $('#sizes').appendChild(b);
});
function chooseTpl(k){
  S.tpl=k;
  sync();if(S.open&&S.spread===0)setSpread(1);
}
[[null,{name:'Páginas livres',sub:'Pautado, quadriculado, pontilhado…'}],...OFERTA.filter(k=>!(REAIS[k]||{}).varDe).map(k=>[k,TPLS[k]])].forEach(([k,t])=>{
  const b=document.createElement('button');b.className='tpl';b.dataset.tpl=k||'';
  b.innerHTML=`<div class="th"><img alt=""></div><b>${t.name}</b><small>${t.sub}</small><span class="tp"></span>`;
  b.onclick=()=>{if(k==='pdf'&&!S.pdfCount){$('#pdfFile').click();return;}chooseTpl(k);};
  $('#tpls').appendChild(b);
});
let thumbSig='';
function refreshThumbs(){
  const sg=S.paper+'|'+S.fin.round+'|'+(document.fonts&&document.fonts.status)+'|'+S.year+S.month+S.wk+S.name+S.owner;
  if(sg===thumbSig)return;thumbSig=sg;
  const big=cv(PXW,PXH),small=cv(208,282);
  $$('.tpl').forEach(b=>{
    const k=b.dataset.tpl||null,m=k&&TPLS[k].real;if(m){const i=$('img',b);i.src=pgFile(m,m.vitrine[0]);i.style.objectFit='contain';return;}
    drawPage(big,1,k,'pautado');
    const sc=small.getContext('2d');sc.clearRect(0,0,208,282);sc.drawImage(big,0,0,208,282);
    $('img',b).src=small.toDataURL('image/png');
  });
}
$$('#sheetSeg button').forEach(b=>b.onclick=()=>{S.sheets=+b.dataset.sheets;sync();});
$('#secOn').onchange=e=>{S.secOn=e.target.checked;$('#secRows').style.display=S.secOn?'block':'none';$('#secAdd').style.display=S.secOn?'inline-block':'none';sync();};
$('#secAdd').onclick=()=>{if(S.sections.length<5){S.sections.splice(S.sections.length-1,0,{pat:'quadriculado',sheets:10});renderSections();sync();}};
renderSections();
$('#secRows').style.display='none';$('#secAdd').style.display='none';
[2026,2027,2028,2029].forEach(y=>{const b=document.createElement('button');b.textContent=y;b.dataset.y=y;b.onclick=()=>{S.year=y;sync();};$('#yearSeg').appendChild(b);});
MN.forEach((n,i)=>{const o=document.createElement('option');o.value=i+1;o.textContent=n;$('#monthSel').appendChild(o);});
$('#monthSel').onchange=e=>{S.month=+e.target.value;sync();};
$$('#wkSeg button').forEach(b=>b.onclick=()=>{S.wk=+b.dataset.w;sync();});
$('#imgZoom').oninput=e=>{S.imgZoom=e.target.value/100;sync();};
$('#imgX').oninput=e=>{S.imgX=e.target.value/100;sync();};
$('#imgY').oninput=e=>{S.imgY=e.target.value/100;sync();};
$('#imgReset').onclick=()=>{S.imgZoom=1;S.imgX=0;S.imgY=0;$('#imgZoom').value=100;$('#imgX').value=0;$('#imgY').value=0;sync();};
Object.keys(FCOL).forEach(k=>{
  const box=$(`[data-fin-sw="${k}"]`);
  FCOL[k].forEach(([v,n])=>{
    const b=document.createElement('button');b.className='sw-btn';b.style.background=v==='rainbow'?'linear-gradient(135deg,#e58fb0,#b99bd9,#7fb99a,#6fa3d8)':v;b.title=n;b.dataset.v=v;b.setAttribute('aria-label',n);
    b.onclick=()=>{S.fc[k]=v;if(!inclusos().includes(k)){S.esc[k]=true;if(k==='magnet')S.esc.elastic=false;}sync();};box.appendChild(b);
  });
});
const setAcab=v=>{
  if(v&&!luxOk())return;
  if(v&&!S.lux&&Object.keys(S.esc).some(k=>S.esc[k]&&!doLuxo()[0].includes(k)))toast('No Luxo entram só os itens inclusos. Seus adicionais voltam se você escolher o Essencial.');
  S.lux=v;sync();
};
$('#acEss').onclick=()=>setAcab(false);$('#acLux').onclick=()=>setAcab(true);
$$('.opt').forEach(o=>{
  const k=o.dataset.fin,cb=$('input',o);
  cb.onchange=()=>{
    S.esc[k]=cb.checked;
    if(k==='magnet'&&cb.checked){S.esc.elastic=false;if(inclusos().includes('elastic'))toast('Este modelo já fecha com elástico.');}
    if(k==='elastic'&&cb.checked)S.esc.magnet=false;
    if(k==='foil'&&cb.checked&&!S.name.trim())toast('Digite um nome na capa (passo 2) para aplicar o vinil dourado.');
    sync();
  };
});
['#cName','#cPhone','#cNote'].forEach(id=>$(id).addEventListener('input',updateSummary));
$('#copyQuote').onclick=async()=>{
  const txt=buildMessage(quote());
  try{await navigator.clipboard.writeText(txt);toast('Resumo copiado. É só colar na conversa com a Leh.');}
  catch(e){toast('Não consegui copiar automaticamente. Use o botão do WhatsApp.');}
};

/* ================= arrastar, zoom, clique nas páginas ================= */
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
function pickDir(ev){
  const r=glc.getBoundingClientRect();ndc.set((ev.clientX-r.left)/r.width*2-1,-((ev.clientY-r.top)/r.height)*2+1);
  ray.setFromCamera(ndc,camera);const h=ray.intersectObjects(B.pick,false)[0];return h?h.object.userData.dir:null;
}
let drag=null;
stage.addEventListener('pointerdown',e=>{
  if(e.target.closest('#toolbar'))return;
  drag={x:e.clientX,y:e.clientY,moved:0};stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove',e=>{
  if(!drag)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;
  if(drag.moved>5){dragging=true;stage.classList.add('dragging');}
  if(dragging){S.ry+=dx*.45;S.rx=Math.max(-75,Math.min(75,S.rx+dy*.4));cur.ry=S.ry;cur.rx=S.rx;needs=true;}
});
function endDrag(e){
  if(!drag)return;
  const click=drag.moved<=5;drag=null;dragging=false;stage.classList.remove('dragging');
  if(click&&S.step===3){
    const d=pickDir(e);
    if(d==='next')setSpread(Math.min(N,S.spread+1));else if(d==='prev')setSpread(Math.max(0,S.spread-1));
  }
}
stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);
stage.addEventListener('wheel',e=>{e.preventDefault();S.zoom=Math.max(.5,Math.min(2.4,S.zoom*Math.exp(-e.deltaY*.0012)));render();},{passive:false});
$('#zin').onclick=()=>{S.zoom=Math.min(2.4,S.zoom*1.2);render();};
$('#zout').onclick=()=>{S.zoom=Math.max(.5,S.zoom/1.2);render();};
$('#zreset').onclick=()=>{S.zoom=1;setView(STEPS[S.step].view);};
new ResizeObserver(resize).observe(stage);

/* ================= novos controles ================= */
$$('#elWSeg button').forEach(b=>b.onclick=()=>{S.elW=b.dataset.w;if(!inclusos().includes('elastic')){S.esc.elastic=true;S.esc.magnet=false;}sync();});
$$('#cornSeg button').forEach(b=>b.onclick=()=>{S.cornerN=b.dataset.n;if(!inclusos().includes('corner'))S.esc.corner=true;sync();});
[2,3,4,5].forEach(n=>{const b=document.createElement('button');b.textContent=n;b.dataset.n=n;b.onclick=()=>{S.divN=n;S.esc.divider=true;sync();};$('#divNSeg').appendChild(b);});
$$('#charmSeg button').forEach(b=>b.onclick=()=>{S.charmShape=b.dataset.s;S.esc.charm=true;sync();});
$('#qtyIn').oninput=e=>{S.qty=Math.max(1,Math.min(500,Math.round(+e.target.value||1)));sync();};
$('#qtyIn').onchange=()=>{$('#qtyIn').value=S.qty;};
$('#qtyM').onclick=()=>{S.qty=Math.max(1,S.qty-1);sync();};
$('#qtyP').onclick=()=>{S.qty=Math.min(500,S.qty+1);sync();};
KITS.forEach(([k,n])=>{
  const l=document.createElement('label');l.className='check';l.innerHTML=`<input type="checkbox" data-kit="${k}"> ${n} <em style="margin-left:auto;font-style:normal;color:var(--muted)">${CONS}</em>`;
  $('input',l).onchange=e=>{S.kits[k]=e.target.checked;sync();};$('#kitBox').appendChild(l);
});

/* ================= PDF próprio ================= */
function loadPdfJs(){
  return new Promise((res,rej)=>{
    if(window.pdfjsLib)return res(window.pdfjsLib);
    const sc=document.createElement('script');sc.src='pdf.min.js';
    sc.onload=()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc='pdf.worker.min.js';res(window.pdfjsLib);};sc.onerror=rej;document.head.appendChild(sc);
  });
}
async function handlePdf(file){
  if(!file)return;
  if(file.type!=='application/pdf'&&!/\.pdf$/i.test(file.name)){toast('Escolha um arquivo PDF.');return;}
  toast('Lendo o PDF…');
  try{
    const lim=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms))]);
    const lib=await lim(loadPdfJs(),15000),doc=await lim(lib.getDocument({data:await file.arrayBuffer()}).promise,20000),pages=[];
    for(let i=1;i<=Math.min(2*N+1,doc.numPages);i++){
      const pg=await doc.getPage(i),v0=pg.getViewport({scale:1}),k=Math.min(PXW/v0.width,PXH/v0.height)*1.0,vp=pg.getViewport({scale:k});
      const c=cv(Math.ceil(vp.width),Math.ceil(vp.height));await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;pages.push(c);
    }
    S.pdfPages=pages;S.pdfCount=doc.numPages;S.pdfName=file.name;S.tpl='pdf';sync();
    if(S.open&&S.spread===0)setSpread(1);
    toast(`PDF carregado: ${doc.numPages} páginas.`);
  }catch(e){toast('Não consegui ler esse PDF. Tente outro arquivo.');}
}
$('#pdfFile').onchange=e=>{handlePdf(e.target.files[0]);e.target.value='';};
$('#pdfChange').onclick=()=>$('#pdfFile').click();

/* ================= salvar / retomar projeto ================= */
const SAVE_KEYS=['lux','esc','size','sheets','cover','fit','imgZoom','imgX','imgY','name','ini','nameCol','nameFont','namePos','owner','nameSize','extra','extraPos','extraFont','extraCol','icon','iconPos','frameStyle','texture','liningMode','liningCol','liningPat','backArt','pages','paper','fin','fc','ringType','ring','dia','holeMode','holeN','year','month','wk','secOn','sections','elW','cornerN','divN','charmShape','qty','kits'];
function projectObj(){const o={};SAVE_KEYS.forEach(k=>o[k]=S[k]);o.tpl=S.tpl==='pdf'?null:S.tpl;o.v=1;return o;}
const projectCode=()=>btoa(unescape(encodeURIComponent(JSON.stringify(projectObj()))));
function uiFromState(){
  $('#nameIn').value=S.name;$('#ownerIn').value=S.owner;$('#extraIn').value=S.extra;$('#nameSize').value=Math.round(S.nameSize*100);$('#iniOn').checked=S.ini;$('#backArt').checked=S.backArt;
  $('#imgZoom').value=Math.round(S.imgZoom*100);$('#imgX').value=Math.round(S.imgX*100);$('#imgY').value=Math.round(S.imgY*100);
  $$('#ringSeg button').forEach(b=>b.classList.toggle('on',b.dataset.ring===S.ringType));
  $$('#fitSeg button').forEach(b=>b.classList.toggle('on',b.dataset.fit===S.fit));
  $('#secOn').checked=S.secOn;$('#secRows').style.display=S.secOn?'block':'none';$('#secAdd').style.display=S.secOn?'inline-block':'none';
  $$('[data-kit]').forEach(i=>i.checked=!!S.kits[i.dataset.kit]);
  renderSections();
}
function loadProject(o){
  S.esc={};if(!o.esc&&o.fin)o.esc=o.lux?{}:{...o.fin};   // projetos salvos antes da separação Essencial x Luxo
  SAVE_KEYS.forEach(k=>{if(!(k in o))return;if(o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])&&S[k]&&typeof S[k]==='object')Object.assign(S[k],o[k]);else S[k]=o[k];});
  if(TAM_ANTIGO[S.size])S.size=TAM_ANTIGO[S.size];const ot=o.tpl==='agenda'&&REAIS.diaria?'diaria':o.tpl;S.tpl=ot&&OFERTA.includes(ot)?ot:null;
  if(!SIZES.find(x=>x.k===S.size))S.size='A5';
  if(S.pages.length!==2*N+1)S.pages=Array(2*N+1).fill('pautado');
  uiFromState();sync();
}
let saveT;
function scheduleSave(){clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem('lotus-last',projectCode());}catch(e){}},700);}
$('#saveCode').onclick=async()=>{
  const code=projectCode();
  try{await navigator.clipboard.writeText(code);toast('Código copiado. Guarde para retomar depois; a imagem da capa precisa ser enviada de novo.');}
  catch(e){$('#codeIn').hidden=false;$('#codeIn').value=code;$('#codeGo').style.display='block';toast('Copie o código que apareceu na caixa.');}
};
$('#loadCode').onclick=()=>{const h=$('#codeIn').hidden;$('#codeIn').hidden=!h;$('#codeGo').style.display=h?'block':'none';if(h)$('#codeIn').value='';};
$('#codeGo').onclick=()=>{
  try{loadProject(JSON.parse(decodeURIComponent(escape(atob($('#codeIn').value.trim())))));toast('Projeto carregado. Se tinha imagem na capa, envie de novo no passo 2.');$('#codeIn').hidden=true;$('#codeGo').style.display='none';}
  catch(e){toast('Código inválido. Cole o código completo.');}
};
$('#lastProj').onclick=()=>{
  let c=null;try{c=localStorage.getItem('lotus-last');}catch(e){}
  if(!c){toast('Não há projeto salvo neste navegador.');return;}
  try{loadProject(JSON.parse(decodeURIComponent(escape(atob(c)))));toast('Último caderno retomado.');}catch(e){toast('Não consegui retomar o projeto salvo.');}
};

/* ================= Pix (sinal de 50%) ================= */
function crc16(str){let crc=0xFFFF;for(let i=0;i<str.length;i++){crc^=str.charCodeAt(i)<<8;for(let j=0;j<8;j++)crc=(crc&0x8000)?((crc<<1)^0x1021):(crc<<1);crc&=0xFFFF;}return crc.toString(16).toUpperCase().padStart(4,'0');}
function pixPayload(amount){
  const f=(id,v)=>id+String(v.length).padStart(2,'0')+v,ascii=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x20-\x7E]/g,'');
  const body=f('00','01')+f('26',f('00','br.gov.bcb.pix')+f('01',PIX.key))+f('52','0000')+f('53','986')+f('54',amount.toFixed(2))+f('58','BR')+f('59',ascii(PIX.name).slice(0,25)||'LOTUS BLOOM')+f('60',ascii(PIX.city).slice(0,15)||'BRASIL')+f('62',f('05','***'))+'6304';
  return body+crc16(body);
}
function loadQr(){return new Promise((res,rej)=>{if(window.qrcode)return res();const sc=document.createElement('script');sc.src='qrcode.js';sc.onload=res;sc.onerror=rej;document.head.appendChild(sc);});}
async function updatePix(){
  const box=$('#pixBox'),pq=quote();if(!PIX.key||pq.total==null||pq.consulta){box.style.display='none';return;}
  box.style.display='block';
  const sinal=Math.round(pq.total*50)/100,code=pixPayload(sinal);
  $('#pixAmt').textContent=`Sinal de 50% para reservar a produção: ${BRL(sinal)}. O restante é combinado com a Leh.`;
  $('#pixCode').value=code;
  try{await loadQr();const qr=window.qrcode(0,'M');qr.addData(code);qr.make();const n=qr.getModuleCount(),cvs=$('#pixQr'),c=cvs.getContext('2d'),k=Math.floor(cvs.width/(n+2));
    c.fillStyle='#fff';c.fillRect(0,0,cvs.width,cvs.height);c.fillStyle='#000';for(let r=0;r<n;r++)for(let q=0;q<n;q++)if(qr.isDark(r,q))c.fillRect((q+1)*k,(r+1)*k,k,k);}catch(e){}
}
$('#pixCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('#pixCode').value);toast('Pix copia e cola copiado.');}catch(e){$('#pixCode').select();toast('Selecione e copie o código.');}};

/* ================= ficha de produção ================= */
function productionCanvas(){
  const q=quote(),z=q.z,c0=cv(1240,1754),c=c0.getContext('2d');
  c.fillStyle='#fff';c.fillRect(0,0,1240,1754);
  c.fillStyle='#4b2745';c.textAlign='left';c.font='700 44px Cinzel, serif';c.fillText('Ficha de produção',70,100);
  c.font='500 24px Montserrat, sans-serif';c.fillStyle='#7a6a82';c.fillText(`Pedido ${CODE} · ${new Date().toLocaleDateString('pt-BR')}`,70,140);
  c.strokeStyle='#d4a94a';c.lineWidth=3;c.beginPath();c.moveTo(70,160);c.lineTo(1170,160);c.stroke();
  let y=210;
  const sec=t=>{c.font='700 26px Montserrat, sans-serif';c.fillStyle='#6b2f5f';c.fillText(t.toUpperCase(),70,y);y+=14;c.strokeStyle='#e6dcee';c.lineWidth=2;c.beginPath();c.moveTo(70,y);c.lineTo(1170,y);c.stroke();y+=34;};
  const row=(a,b)=>{c.font='600 22px Montserrat, sans-serif';c.fillStyle='#4b2745';c.fillText(a,70,y);c.font='500 22px Montserrat, sans-serif';c.fillStyle='#3a3040';
    const words=String(b).split(' ');let line='',x0=400;for(const w of words){const t=line+w+' ';if(c.measureText(t).width>770&&line){c.fillText(line,x0,y);y+=30;line=w+' ';}else line=t;}c.fillText(line,x0,y);y+=40;};
  // imagens (frente e costas) logo abaixo do título
  [[snap(-24,10),340],[snap(158,8),700]].forEach(([sc,x0])=>{const sw=sc.width*.5,sh=sc.height,k=380/sh;c.drawImage(sc,sc.width*.25,0,sw,sh,x0,185,sw*k,sh*k);});
  c.font='500 18px Montserrat, sans-serif';c.fillStyle='#9a8aa0';c.textAlign='center';c.fillText('Frente',450,585);c.fillText('Costas',810,585);c.textAlign='left';
  y=640;
  sec('Caderno');
  row('Modelo e tamanho',`${modeloNome()} (${z.w} × ${z.h} mm) · ${folhas()} folhas`);
  row('Acabamento',acabTxt());
  row('Quantidade',`${S.qty} ${S.qty>1?'cadernos iguais':'caderno'}`);
  row('Capa',`${S.img?'Arte da cliente ('+(S.imgName||'arquivo')+')':'Cor '+nameOf(COVERS,S.cover)}, zoom ${Math.round(S.imgZoom*100)}%`);
  row('Nome na capa',S.name.trim()?`${S.name.trim()} · fonte ${nameOf(NAMEFONTS.map(f=>[f[0],f[1]]),S.nameFont)} · posição ${nameOf(NAMEPOS.map(p=>[p[0],p[1]]),S.namePos)}${S.ini?' · com inicial grande':''}${S.fin.foil?' · vinil dourado '+nameOf(FCOL.foil,S.fc.foil).toLowerCase():''}`:'—');
  if(coverExtras().length)row('Detalhes da capa',coverExtras().join(' · '));
  row('Contracapa e forro',backDesc());
  row('Miolo',patSummary()+(papelLivre()?` · papel ${nameOf(PAPERS,S.paper).toLowerCase()}`:' · papel branco'));
  if(DATED.includes(S.tpl))row('Datas',`A partir de ${MN[S.month-1].toLowerCase()} de ${S.year} · semana começa no ${S.wk?'segunda':'domingo'}`);
  y+=10;sec('Encadernação (Mimo Binding 2)');
  const n=holeList().length;
  row('Tipo',`${argolaTxt()}, ${S.ringType==='wire'?'furo retangular, passo 2:1':'furo cogumelo, passo 25,4 mm'}`);
  if(S.ringType==='wire'&&!wireTem())row('Atenção','Wire-o nessa cor e tamanho não está no estoque.');
  row('Furação',`${holeDesc()}`);
  row('Material',S.ringType==='wire'?`1 wire-o de ${S.dia}" com ${z.h} mm de comprimento por caderno`:`${n} discos de ${S.dia} mm por caderno`);
  y+=10;sec('Acabamentos e extras');
  const fl=FKEYS.filter(k=>S.fin[k]);
  if(fl.length)fl.forEach(k=>row(FNAME[k],(finDetail(k)||'Sim')+(inclusos().includes(k)?' (incluso)':' (adicional)')));else row('Acabamentos','Nenhum');
  KITS.filter(k=>S.kits[k[0]]).forEach(k=>row(k[1],'Extra do kit'));
  y+=10;sec('Valores');
  q.lines.forEach(l=>row(l.t,VAL(l.v)));
  c.font='700 30px Montserrat, sans-serif';c.fillStyle='#4b2745';c.fillText('Total estimado',70,y+10);c.textAlign='right';c.fillText(totTxt(q),1170,y+10);c.textAlign='left';y+=70;
  const nm=$('#cName').value.trim(),ph=$('#cPhone').value.trim(),nt=$('#cNote').value.trim();
  if(nm||ph||nt){sec('Cliente');if(nm)row('Nome',nm);if(ph)row('WhatsApp',ph);if(nt)row('Observações',nt);}
  c.font='500 18px Montserrat, sans-serif';c.fillStyle='#9a8aa0';c.fillText('Pré-orçamento gerado pelo site Lotus Bloom. Valores sujeitos à confirmação da Leh.',70,1700);
  return c0;
}
$('#dlSheet').onclick=async()=>{
  if(S.open){toast('Espere o caderno fechar para gerar a ficha.');return;}
  saveBlob(await blobOf(productionCanvas()),`ficha-producao-${CODE}.png`);toast('Ficha de produção baixada.');
};

/* ================= imagens do pedido ================= */
function snap(ry,rx){
  const sv=[cur.ry,cur.rx,cur.sc,cur.shift];
  cur.ry=ry;cur.rx=rx;cur.sc=targetScale();cur.shift=-W/2;apply();renderer.render(scene,camera);
  const c=cv(glc.width,glc.height);c.getContext('2d').drawImage(glc,0,0);
  [cur.ry,cur.rx,cur.sc,cur.shift]=sv;apply();renderer.render(scene,camera);return c;
}
function mockCanvas(){
  const q=quote(),out=cv(1600,1000),c=out.getContext('2d');
  const g=c.createLinearGradient(0,0,1600,1000);g.addColorStop(0,'#f7f0fa');g.addColorStop(1,'#e6dcee');c.fillStyle=g;c.fillRect(0,0,1600,1000);
  [[-24,10,0],[158,8,800]].forEach(([ry,rx,x0])=>{
    const sc=snap(ry,rx),sw=sc.width*.5,sh=sc.height,k=Math.min(760/sw,860/sh);
    c.drawImage(sc,sc.width*.25,0,sw,sh,x0+(800-sw*k)/2,70+(860-sh*k)/2,sw*k,sh*k);
  });
  c.fillStyle='#4b2745';c.textAlign='center';c.font='700 30px Cinzel, serif';c.fillText('Lotus Bloom · '+CODE,800,50);
  c.font='500 22px Montserrat, sans-serif';c.fillStyle='#7a6a82';
  c.fillText(`${q.z.k} · ${folhas()} folhas · ${S.ringType==='wire'?'wire-o':'discos'} ${nameOf(RINGS,S.ring).toLowerCase()}${S.name.trim()?' · '+S.name.trim():''}`,800,978);
  c.font='500 16px Montserrat, sans-serif';c.fillText('Frente',400,925);c.fillText('Costas',1200,925);
  return out;
}
const blobOf=c=>new Promise(r=>c.toBlob(r,'image/png'));
function saveBlob(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
async function dataFile(){ // arte original da capa como arquivo
  if(!S.img)return null;const r=await fetch(S.img);const b=await r.blob();return new File([b],S.imgName||'capa.jpg',{type:b.type||'image/jpeg'});
}
$('#dlMock').onclick=async()=>{
  if(S.open){toast('Espere o caderno fechar para gerar a imagem.');return;}
  saveBlob(await blobOf(mockCanvas()),`caderno-${CODE}.png`);toast('Imagem do caderno baixada. Anexe na conversa com a Leh.');
};
$('#dlCover').onclick=async()=>{
  const f=await dataFile();if(!f){toast('Você ainda não escolheu uma imagem para a capa.');return;}
  saveBlob(f,f.name);toast('Arte da capa baixada. Anexe na conversa com a Leh.');
};
$('#shareWa').onclick=async()=>{
  try{
    const files=[new File([await blobOf(mockCanvas())],`caderno-${CODE}.png`,{type:'image/png'})],cf=await dataFile();if(cf)files.push(cf);
    const data={files,text:buildMessage(quote())};
    if(navigator.canShare&&navigator.canShare(data)){await navigator.share(data);return;}
  }catch(e){if(e&&e.name==='AbortError')return;}
  toast('Seu navegador não envia imagens direto. Baixe as imagens e anexe na conversa.');
};
if(!(navigator.share&&navigator.canShare))$('#shareWa').style.display='none';

let toastT;
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),3200);}

/* ================= catálogo de miolos ================= */
const cat=$('#cat'),cvw=$('#catView'),cvRow=$('#cvRow');
let catBack=null,cvKey=null,cvFrom=null;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const pgImg=(m,p,lazy=true)=>{const i=new Image();if(lazy)i.loading='lazy';i.width=740;i.height=Math.round(740/(m.razao||.705));if(m.razao)i.style.setProperty('--r',m.razao);i.alt=`Página ${p} do miolo ${m.name}`;i.src=pgFile(m,p);return i;};
const pickMiolo=(k,pat)=>{
  if(pat){S.tpl=null;S.secOn=false;$('#secOn').checked=false;$('#secRows').style.display='none';$('#secAdd').style.display='none';S.pages.fill(pat);sync();}
  chooseTpl(k);closeCat();
  if(S.step!==3)setStep(3);
  if(S.spread===0)setSpread(1);
  toast((pat?'Páginas: '+nameOf(PATS,pat).toLowerCase():TPLS[k].name)+' no seu caderno.');
};
Object.entries(REAIS).filter(([,m])=>!m.varDe).forEach(([k,m])=>{
  const a=el('article','mi');a.dataset.k=k;
  const pic=el('button','mi-pic');pic.type='button';pic.style.background=m.cor;pic.setAttribute('aria-label','Ver páginas: '+m.name);
  m.vitrine.forEach(p=>pic.append(pgImg(m,p)));
  const tx=el('div','mi-tx'),ul=el('ul'),bt=el('div','mi-bt'),v=el('button','btn','Ver páginas'),u=el('button','cta','Usar este miolo');
  v.type=u.type='button';m.tem.forEach(x=>ul.append(el('li','',x)));bt.append(v,u);
  tx.append(el('h4','',m.name),el('p','',m.chamada),el('span','mi-n',`${(m.tam||[m.medida||'A5']).join(' ou ')} · ${m.total} páginas · ${m.folhas} folhas`),el('span','mi-p',precoDe(k,'A5')!=null?`Agenda pronta ${BRL(precoDe(k,'A5'))}${prodDe(k,'A5').luxo!=null?' · Luxo '+BRL(prodDe(k,'A5').luxo):''}`:'Preço a consultar'),ul,bt);
  pic.onclick=v.onclick=e=>openView(k,e.currentTarget);u.onclick=()=>pickMiolo(k);
  Object.entries(REAIS).filter(([,x])=>x.varDe===k).forEach(([vk,x])=>{
    const l=el('div','mi-var'),b1=el('button','btn','Ver'),b2=el('button','btn','Usar');b1.type=b2.type='button';
    b1.setAttribute('aria-label','Ver páginas: '+x.name);b2.setAttribute('aria-label','Usar: '+x.name);
    b1.onclick=e=>openView(vk,e.currentTarget);b2.onclick=()=>pickMiolo(vk);
    const i=pgImg(x,x.vitrine[0]);i.alt='';l.append(i,el('span','','Outra cor: '+x.corNome),b1,b2);tx.append(l);
  });
  a.append(pic,tx);$({planner:'#catPlanR',atende:'#catAtR'}[m.grupo]||'#catReal').append(a);
});
[[undefined,'#catTbl'],['atende','#catTblA']].forEach(([g,alvo])=>{
  const L=Object.values(REAIS).filter(m=>!m.varDe&&m.grupo===g),t=$(alvo),h=el('thead'),b=el('tbody'),r=el('tr');
  r.append(el('td'),...L.map(m=>{const x=el('th','',m.name.replace('Agenda 2027 · ','').replace('Agendamentos 2027 · ','').replace(/^./,c=>c.toUpperCase()));x.scope='col';return x;}));h.append(r);
  [['Espaço por dia','dia'],['Horários','hora'],['Semana começa','semana'],['Financeiro','fin'],['Páginas extras','extra'],['Cores','estilo'],['Páginas',null]].forEach(([n,f])=>{
    const w=el('tr'),th=el('th','',n);th.scope='row';w.append(th,...L.map(m=>el('td','',f?m.ficha[f]:`${m.total} (${m.folhas} folhas)`)));b.append(w);});
  t.append(h,b);
});
const minis=[];
function mini(box,k,pat,nome,sub){
  const b=el('button','mn'),c=cv(408,552);b.type='button';b.append(c,el('b','',nome),sub);
  b.onclick=()=>pickMiolo(k,pat);$(box).append(b);minis.push([b,c,k,pat]);
}
['semanal','mensal'].forEach(k=>mini('#catPlan',k,null,TPLS[k].name,TPLS[k].sub));
const PSUB={liso:'Para desenhar e colar',pautado:'Para escrever',quadriculado:'Para contas e esquemas',pontilhado:'Para bullet journal',semanal:'Sete faixas por página'};
PATS.forEach(([k,n])=>mini('#catFree',null,k,n,PSUB[k]));
const GR=[['','Todos'],['agenda','Agendas'],['atende','Agendamentos'],['planner','Planners'],['livre','Páginas livres']];
GR.forEach(([g,n],i)=>{
  const b=el('button',i?'':'on',n);b.type='button';b.setAttribute('aria-pressed',!i);
  b.onclick=()=>{$$('#catNav button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b);});$$('#catBody>section').forEach(s=>s.hidden=!!g&&s.dataset.g!==g);cat.scrollTop=0;};
  $('#catNav').append(b);
});
function openCat(){
  if(!cat.hidden)return;
  catBack=document.activeElement;cat.hidden=false;$('.app').inert=true;
  $$('.mi').forEach(a=>a.classList.toggle('on',a.dataset.k===S.tpl||(REAIS[S.tpl]||{}).varDe===a.dataset.k));
  minis.forEach(([b,c,k,p])=>{drawPage(c,1,k,p);b.classList.toggle('on',k?S.tpl===k:!S.tpl&&!S.secOn&&S.pages.every(x=>x===p));});
  if(location.hash!=='#miolos')try{history.replaceState(null,'','#miolos');}catch(e){}
  $('#catClose').focus();
}
function closeCat(){
  if(cat.hidden)return;
  closeView();cat.hidden=true;$('.app').inert=false;
  if(location.hash)try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}
  if(catBack&&catBack.focus)catBack.focus();
}
function openView(k,from){
  const m=REAIS[k];cvKey=k;cvFrom=from;cvRow.textContent='';
  $('#cvT').textContent=m.name;$('#cvS').textContent=`Amostra com ${m.paginas.length} das ${m.total} páginas`;
  // páginas pares ficam à esquerda e ímpares à direita, como no caderno
  const so=innerWidth<=760,sp=[];m.paginas.forEach(p=>{const u=sp[sp.length-1];if(!so&&p%2&&u&&u.length===1&&u[0]===p-1)u.push(p);else sp.push([p]);});
  sp.forEach((x,i)=>{const d=el('div','cv-sp'),w=el('div');x.forEach(p=>w.append(pgImg(m,p,i>1)));d.append(w,el('span','',x.length>1?`Páginas ${x[0]} e ${x[1]}`:`Página ${x[0]}`));cvRow.append(d);});
  cvw.hidden=false;cat.style.overflow='hidden';cvRow.scrollLeft=0;cvPos();$('#cvClose').focus();
}
function closeView(){if(cvw.hidden)return;cvw.hidden=true;cat.style.overflow='';if(cvFrom)cvFrom.focus();}
const cvAt=()=>Math.round(cvRow.scrollLeft/Math.max(1,cvRow.clientWidth));
function cvPos(){const i=cvAt(),n=cvRow.children.length;$('#cvN').textContent=`${i+1} de ${n}`;$('#cvPrev').disabled=i<=0;$('#cvNext').disabled=i>=n-1;}
const cvGo=d=>cvRow.scrollTo({left:(cvAt()+d)*cvRow.clientWidth});
cvRow.addEventListener('scroll',cvPos,{passive:true});
$('#cvPrev').onclick=()=>cvGo(-1);$('#cvNext').onclick=()=>cvGo(1);
$('#cvClose').onclick=closeView;$('#cvUse').onclick=()=>pickMiolo(cvKey);
$('#catOpen').onclick=openCat;$('#catClose').onclick=closeCat;
addEventListener('keydown',e=>{
  if(cat.hidden)return;
  if(e.key==='Escape'){if(cvw.hidden)closeCat();else closeView();}
  else if(!cvw.hidden&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();cvGo(e.key==='ArrowRight'?1:-1);}
});

/* ================= início ================= */
build();sigRound=structSig();sigRing=ringSig();
paintPages();applyCover();sigPages='';sigCover='';
resize();sync();updatePager();setView(STEPS[1].view);cur.rx=S.rx;cur.ry=S.ry;
$('#back').style.visibility='hidden';
requestAnimationFrame(loop);
if(document.fonts&&document.fonts.load){
  Promise.all(['500 12px Montserrat','600 12px Montserrat','700 12px Montserrat','700 12px "Cinzel Decorative"','600 40px Cinzel','40px Parisienne'].map(f=>document.fonts.load(f))).then(()=>{
    thumbSig='';sigPages='';sigCover='';sync();
  }).catch(()=>{});
}
window.__nb={quote,buildMessage,CODE,folhas,productionCanvas,PIX,updatePix,loadProject,projectCode,handlePdf,mockCanvas,S,setStep,setSpread,settle,applyPreset,sample:()=>setImage(sampleArt('sun'),'exemplo.jpg')};
window.__applyPreset=applyPreset;
if(location.hash==='#miolos')openCat();
addEventListener('hashchange',()=>{if(location.hash==='#miolos')openCat();else if(!cat.hidden)closeCat();});
const hot=window.claude&&window.claude.hot;
if(hot&&hot.snapshot)hot.snapshot(()=>({p:projectObj(),step:S.step,c:['#cName','#cPhone','#cNote'].map(i=>$(i).value)}));
if(hot&&hot.ready)hot.ready(d=>{if(!d||!d.p)return;loadProject(d.p);(d.c||[]).forEach((v,i)=>{$(['#cName','#cPhone','#cNote'][i]).value=v;});if(d.step>1)setStep(d.step);updateSummary();});
})();
