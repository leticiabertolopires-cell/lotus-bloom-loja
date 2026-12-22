/* Calcula o que a vitrine e o montador podem mostrar, a partir do cadastro do painel.
   Só saem daqui preço de venda, itens inclusos e se há material (sim ou não). Nunca custo, margem ou quantidade. */
export const PRODUTOS = { agendaA5: 'prod-agenda-a5', cadernoA6: 'prod-caderno-a6-sem-caneta', colegial: 'prod-caderno-colegial' };
// Preço do A6 na loja, decidido pelo Bruno em 22/12/2026. Vale só enquanto o cadastro continuar com 11,87.
const EXCECAO = { cadernoA6: [11.87, 19.9] };
// insumo: [acabamento no montador, nome para o cliente]
const ITENS = { mat26: ['corner', '4 cantoneiras'], mat27: ['corner', '4 cantoneiras'], mat28: ['elastic', 'elástico'], mat32: ['tassel', 'tassel'], mat29: [null, 'passante'], mat30: [null, 'corrente'], mat31: [null, 'corrente'], mat41: [null, 'papel de seda'], mat52: ['charm', 'chaveiro'] };
// acabamento: [insumos, quantidade mínima para um caderno]
const ESTOQUE = { corner: [['mat26', 'mat27'], 4], elastic: [['mat28'], 0.35], tassel: [['mat32'], 1], charm: [['mat52'], 1] };
// produto chamado "Adicional: ..." no painel vira preço de adicional no montador (a ordem importa)
const ADICIONAIS = [['segunda fita', 'ribbon2'], ['elastico', 'elastic'], ['cantoneira', 'corner'], ['tassel', 'tassel'], ['chaveiro', 'charm'], ['pingente', 'charm'], ['ima', 'magnet'], ['magnetico', 'magnet'], ['arredondado', 'round'], ['fita', 'ribbon'], ['porta-caneta', 'pen'], ['porta caneta', 'pen'], ['bolso', 'pocket'], ['divisoria', 'divider'], ['etiqueta', 'label'], ['moldura', 'frame'], ['nome em vinil', 'foil'], ['borda', 'edge'], ['papel colorido', 'paper']];
const ANEIS_MIN = 12;

const preco = v => typeof v === 'number' && v > 0 ? Math.round(v * 100) / 100 : null;
const simples = t => String(t || '').toLowerCase().normalize('NFD').replace(/[^\x00-\x7f]/g, '');
const ORDEM = Object.values(ITENS).map(x => x[1]);
function itens(receita) {
  const chaves = new Set(), nomes = new Set();
  for (const r of receita || []) { const [c, n] = ITENS[r.m] || []; if (c) chaves.add(c); if (n) nomes.add(n); }
  return [[...chaves], [...nomes].sort((a, b) => ORDEM.indexOf(a) - ORDEM.indexOf(b))];
}

export function calculaVitrine(produtos, insumos) {
  const out = { produtos: {}, adicionais: {}, disponivel: {}, wire: [] };
  const P = Object.fromEntries(produtos.map(p => [p.id, p])), I = Object.fromEntries(insumos.map(i => [i.id, i]));
  for (const [nome, pid] of Object.entries(PRODUTOS)) {
    const p = P[pid]; if (!p) continue;
    let essencial = preco(p.price); const ex = EXCECAO[nome];
    if (ex && essencial === ex[0]) essencial = ex[1];
    const [inclui, incluiTxt] = itens(p.recipe), [luxoInclui, luxoTxt] = itens(p.luxo && p.luxo.recipe);
    out.produtos[nome] = { essencial, inclui, incluiTxt, luxo: preco(p.luxo && p.luxo.price), luxoInclui, luxoTxt };
  }
  for (const p of produtos) {
    const nome = simples(p.name); if (!nome.startsWith('adicional') || !preco(p.price)) continue;
    const a = ADICIONAIS.find(([t]) => new RegExp('\\b' + t).test(nome)); if (a) out.adicionais[a[1]] = preco(p.price);
  }
  for (const [k, [mats, min]] of Object.entries(ESTOQUE)) out.disponivel[k] = mats.some(m => +(I[m] && I[m].qty || 0) >= min);
  const wire = new Set();
  for (const i of insumos) {
    const m = /(1\.1\/8|3\/4|1)"/.exec(i.name || ''), cor = /Branco|Dourado|Prata|Preto|Rosé|Lilás|Rosa|Azul|Verde/.exec(i.name || '');
    if (simples(i.name).startsWith('wire-o') && m && cor && +(i.qty || 0) >= ANEIS_MIN) wire.add(m[1] + '|' + cor[0]);
  }
  // o Firestore não aceita lista dentro de lista: os pares ficam como "medida|cor"
  out.wire = [...wire].sort();
  return out;
}

/* formato que a loja e o montador leem */
export const paraTela = v => ({ ...v, wire: (v.wire || []).map(x => typeof x === 'string' ? x.split('|') : x) });
