/* Ajuda Currículo — gera o PDF no próprio aparelho, sem biblioteca. Texto de verdade (dá para selecionar e o sistema da empresa lê). */
'use strict';
const PDF = (() => {
  // largura de cada letra (Helvetica normal e negrito), códigos 32 a 255 do Windows-1252
  const LN = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,761,556,278,222,556,333,1000,556,556,333,1000,667,333,1000,278,611,278,278,222,222,333,333,350,556,1000,333,1000,500,333,944,278,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500];
  const LB = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,761,556,278,278,556,500,1000,556,556,333,1000,667,333,1000,278,611,278,278,278,278,500,500,350,556,1000,333,1000,556,333,944,278,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556];
  const ESPECIAIS = { 8364: 128, 8218: 130, 402: 131, 8222: 132, 8230: 133, 8224: 134, 8225: 135, 8240: 137, 352: 138, 8249: 139, 338: 140, 381: 142, 8216: 145, 8217: 146, 8220: 147, 8221: 148, 8226: 149, 8211: 150, 8212: 151, 8482: 153, 353: 154, 8250: 155, 339: 156, 382: 158, 376: 159 };
  const byte = (c) => { const n = c.codePointAt(0); return ESPECIAIS[n] || ((n >= 32 && n < 127) || (n >= 160 && n < 256) ? n : 0); };
  const cod = (t) => [...String(t)].map((c) => byte(c) ? String.fromCharCode(byte(c)) : [...c.normalize('NFKD')].filter((x) => byte(x)).join('')).join('');
  const larg = (t, b, tam) => { let s = 0; for (const c of t) s += (b ? LB : LN)[c.charCodeAt(0) - 32]; return s * tam / 1000; };
  const PG = [595.28, 841.89], MX = 48.2, MY = 39.7, LARG = PG[0] - 2 * MX;
  function quebra(t, b, tam, w) {
    const out = []; let l = '';
    for (let p of cod(t).split(/\s+/).filter(Boolean)) {
      if (l && larg(l + ' ' + p, b, tam) <= w) { l += ' ' + p; continue; }
      if (l) out.push(l);
      while (larg(p, b, tam) > w) { let n = p.length - 1; while (n > 1 && larg(p.slice(0, n), b, tam) > w) n--; out.push(p.slice(0, n)); p = p.slice(n); }
      l = p;
    }
    if (l) out.push(l);
    return out;
  }
  // cada bloco é uma lista de linhas que não se separa entre páginas
  function blocos(d, pt) {
    const al = pt * 1.36, B = [], txt = (t, b, tam, x = 0, w = LARG) => quebra(t, b, tam, w).map((l) => ({ h: tam * 1.36, d: [[x, l, b, tam]] })), esp = (h) => ({ h, d: [] });
    B.push([...txt(d.nome, 1, pt * 1.75), ...(d.obj ? txt(d.obj, 1, pt * 1.1) : []), esp(pt * 0.3), ...txt(d.contato, 0, pt)]);
    for (const s of d.sec) {
      const cab = [esp(pt * 1.05), { h: al, d: [[0, cod(s.t.toUpperCase()), 1, pt * 1.02]] }, { h: pt * 0.55, d: [], risco: 1 }];
      const its = s.p ? [txt(s.p, 0, pt)] : s.itens.map((i) => {
        const r = [];
        if (i.a) { const dt = cod(i.d || ''), wd = dt ? larg(dt, 0, pt) + pt : 0, ls = txt(i.a, 1, pt, 0, LARG - wd); if (dt) ls[0].d.push([LARG - larg(dt, 0, pt), dt, 0, pt]); r.push(...ls); }
        if (i.s) r.push(...txt(i.s, 0, pt));
        for (const b of i.b) { const ls = txt(b, 0, pt, pt * 1.2, LARG - pt * 1.2); if (ls[0]) ls[0].d.unshift([pt * 0.4, '\u0095', 0, pt]); r.push(...ls, esp(pt * 0.1)); }
        r.push(esp(pt * 0.5)); return r;
      });
      its[0] = [...cab, ...its[0]]; B.push(...its);
    }
    return B;
  }
  function pagina(d, pt) {
    const P = [[]], fim = PG[1] - MY; let y = MY;
    const nova = () => { P.push([]); y = MY; };
    for (const b of blocos(d, pt)) {
      const h = b.reduce((s, l) => s + l.h, 0), util = h - (b[b.length - 1].d.length ? 0 : b[b.length - 1].h);
      if (y + util > fim && util <= fim - MY) nova();
      for (const l of b) {
        if (l.d.length && y + l.h > fim) nova();
        const ops = P[P.length - 1];
        for (const [x, t, neg, tam] of l.d) ops.push(`BT /${neg ? 'B' : 'N'} ${tam.toFixed(2)} Tf 1 0 0 1 ${(MX + x).toFixed(2)} ${(PG[1] - y - tam * 1.05).toFixed(2)} Tm (${t.replace(/[\\()]/g, '\\$&')}) Tj ET`);
        if (l.risco) ops.push(`0.7 w ${MX} ${(PG[1] - y - 1).toFixed(2)} m ${(MX + LARG).toFixed(2)} ${(PG[1] - y - 1).toFixed(2)} l S`);
        y += l.h;
      }
    }
    return P;
  }
  // emprego: diminui a letra até 10 para caber em uma página
  function ajuste(d, umaPagina) { let pt = 11, p = pagina(d, pt); if (umaPagina) while (p.length > 1 && pt > 10) p = pagina(d, pt -= 0.5); return { pt, paginas: p.length, ops: p }; }
  function arquivo(d, umaPagina) {
    const { ops } = ajuste(d, umaPagina), O = [], utf = (t) => '<FEFF' + [...Array(t.length)].map((_, i) => t.charCodeAt(i).toString(16).padStart(4, '0')).join('') + '>';
    const n0 = 6, fonte = (n) => `<< /Type /Font /Subtype /Type1 /BaseFont /${n} /Encoding /WinAnsiEncoding >>`;
    O[1] = '<< /Type /Catalog /Pages 2 0 R /Lang (pt-BR) >>';
    O[2] = `<< /Type /Pages /Count ${ops.length} /Kids [${ops.map((_, i) => `${n0 + i * 2} 0 R`).join(' ')}] >>`;
    O[3] = fonte('Helvetica'); O[4] = fonte('Helvetica-Bold'); O[5] = `<< /Title ${utf('Currículo ' + d.nome)} /Author ${utf(d.nome)} >>`;
    ops.forEach((o, i) => { const s = o.join('\n'); O[n0 + i * 2] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PG.join(' ')}] /Resources << /Font << /N 3 0 R /B 4 0 R >> >> /Contents ${n0 + i * 2 + 1} 0 R >>`; O[n0 + i * 2 + 1] = `<< /Length ${s.length} >>\nstream\n${s}\nendstream`; });
    let f = '%PDF-1.4\n'; const pos = [];
    for (let i = 1; i < O.length; i++) { pos[i] = f.length; f += `${i} 0 obj\n${O[i]}\nendobj\n`; }
    const x = f.length;
    f += `xref\n0 ${O.length}\n0000000000 65535 f \n` + pos.slice(1).map((p) => String(p).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${O.length} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${x}\n%%EOF`;
    return new Blob([Uint8Array.from(f, (c) => c.charCodeAt(0))], { type: 'application/pdf' });
  }
  return { ajuste, arquivo };
})();
