/* Ligação entre o montador e a loja: recebe "abrir com este modelo" e envia o pedido pronto. */
(() => {
  const nb = window.__nb, $ = s => document.querySelector(s);
  if (parent === window) { $('#enviarLoja').hidden = true; return; }

  addEventListener('message', e => {
    if (e.source !== parent || !e.data || e.data.tipo !== 'abrir') return;
    const { size, tpl, lux } = e.data;
    if (size) nb.S.size = size;
    if (tpl !== undefined) nb.S.tpl = tpl;
    if (lux !== undefined) nb.S.lux = lux;
    nb.setStep(1);
    document.querySelector(`#sizes .size[data-k="${nb.S.size}"]`).click();
  });

  const foto = () => {
    const g = nb.mockCanvas(), c = document.createElement('canvas');
    c.width = 720; c.height = 450;
    c.getContext('2d').drawImage(g, 0, 0, 720, 450);
    return c.toDataURL('image/jpeg', .8);
  };

  $('#enviarLoja').onclick = () => {
    const nome = $('#cName').value.trim(), aviso = $('#enviarMsg');
    if (!nome) { aviso.textContent = 'Escreva o seu nome para enviar o pedido.'; $('#cName').focus(); return; }
    aviso.textContent = '';
    const q = nb.quote();
    let img = '';
    try { img = foto(); } catch (x) { /* o pedido segue sem a imagem */ }
    parent.postMessage({
      tipo: 'pedido', codigo: nb.CODE, cliente: nome, fone: $('#cPhone').value.trim(), obs: $('#cNote').value.trim(),
      item: q.lines[0].t, qtd: nb.S.qty, tam: nb.S.size, lux: nb.S.lux, valor: q.total, consulta: q.total == null || q.consulta,
      resumo: q.resumo, linhas: q.lines.map(l => ({ t: l.t, v: l.v })), texto: nb.buildMessage(q), img
    }, '*');
  };
  parent.postMessage({ tipo: 'pronto' }, '*');
})();
