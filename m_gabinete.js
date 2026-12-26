// Gabinetes. Ejes en mm vistos por el vidrio: x va de la parte de atrás (0) al frente (D), y sube desde la mesa, z va del panel derecho (0) al vidrio (W).
{
  const PC = window.PC, T = window.THREE, PI = Math.PI, { N, M, rec, circ, V } = PC;
  const PLACAS = PC.PLACAS = { 'E-ATX': [277, 305], ATX: [244, 305], mATX: [244, 244], ITX: [170, 170] };

  // Dónde va cada cosa adentro. Lo usan el dibujo, los cables y los avisos.
  PC.traza = (g, placa = 'ATX') => {
    const { D, W, H } = g, a = g.arte || {}, tipo = a.tipo || 'torre', pie = a.pie ?? (tipo === 'torre' ? 20 : 14), r = { D, W, H, tipo, pie, x0: 13 }, [pw, ph] = PLACAS[placa] || PLACAS.ATX;
    r.pw = pw; r.ph = ph; r.frente = D - (a.frente ?? (tipo === 'acuario' ? 6 : 42));
    if (tipo === 'acuario') { r.zt = a.zt ?? 100; r.piso = pie + (a.sotano || 12); r.yTop = H - (a.techo ?? 80); r.fuente = { x: 6, y: r.piso + 20, z: 4, eje: 'atras' }; }
    else if (tipo === 'itx') { r.zt = 14; r.piso = pie + 4; r.yTop = H - 26; r.fuente = { x: D - 118, y: H - 160, z: 22, eje: 'frente' }; }
    else { r.zt = a.zt ?? 26; r.piso = pie + (a.cubre === false ? 2 : 90) + (a.flota ? a.flota + 4 : 0); r.yTop = Math.min(H - (a.techo ?? 46), r.piso + 4 + 305 + 30); if (a.fuenteArriba) { r.piso = pie + 30; r.yTop = H - 112; } r.fuente = a.fuenteArriba ? { x: 4, y: H - 98, z: 30, eje: 'arriba' } : a.fuenteFre === 1 ? { x: r.frente - 168 - (a.fuenteD || 0), y: pie + 4, z: 30, eje: 'abajo', fre: 1 } : a.fuenteFre === 2 ? { x: r.frente - 2, y: pie + 178, z: 30, eje: 'frente', fre: 1, alto: 1 } : { x: 4, y: pie + 4, z: 30, eje: 'abajo' }; }
    r.yBot = r.yTop - ph; r.zp = r.zt + 6.5; r.zs = r.zp + 1.6; // cara de la placa madre
    r.ranura = k => r.yTop - 163 - 20.32 * (k - 1); // centro de cada ranura de expansión
    r.nr = placa === 'ITX' ? 1 : placa === 'mATX' ? 4 : 7; r.ranuraGpu = ph > 250 ? 2 : 1;
    const zc = (r.zt + W) / 2 + 2, s = a.vs || 120, col = (n, y0, y1, t) => Array.from({ length: n }, (_, i) => (y0 + y1) / 2 + ((n - 1) / 2 - i) * t);
    // lugares para ventiladores: centro, hacia dónde mira y tamaño
    const L = r.lug = { sup: [], fre: [], lat: [], inf: [], tra: [] }, v = g.vent || {}, zf = W - 8 - 62, sf = a.sf || 120;
    if (v.tra) L.tra.push({ p: [14 + 12.5, r.yTop - (tipo === 'itx' ? 52 : 74), Math.min(W - 66, r.zs + 78)], d: 'x', s: tipo === 'itx' ? 92 : a.st || 120 });
    if (v.sup) { const x1 = Math.min(r.frente - 24, (a.supX || D - 34)), n = v.sup; for (const x of col(n, x1 - n * 120, x1, 120).reverse()) L.sup.push({ p: [x, H - 14 - 12.5, tipo === 'torre' ? W - 74 : tipo === 'itx' ? W / 2 : (r.zt + W) / 2 + 8], d: 'y', s: 120 }); }
    if (v.fre) { const n = v.fre, y0 = tipo === 'itx' ? pie + 6 : a.fy0 ?? pie + 14, y1 = a.fy1 ?? H - 18; for (const y of col(n, y0, y1, Math.min(sf + 2, (y1 - y0 - sf) / Math.max(1, n - 1) || sf))) L.fre.push({ p: [r.frente - 14, y, tipo === 'torre' ? (r.zt + W) / 2 : W / 2], d: 'x', s: sf }); }
    if (v.lat) { const n = v.lat, y0 = r.piso + 4, y1 = H - 22; for (const y of col(n, y0, y1, 121)) L.lat.push({ p: [tipo === 'itx' ? D / 2 : Math.max(r.x0 + 244 + 30 + 62, D - 78), y, tipo === 'itx' ? W - 26 : tipo === 'torre' ? 14 : r.zt + 14], d: 'z', s: 120 }); }
    if (v.inf) { const n = v.inf, x1 = tipo === 'acuario' ? D - 24 : tipo === 'itx' ? D - 12 : r.frente - (a.flota ? 14 : 40); for (const x of col(n, x1 - n * 121, x1, 121).reverse()) L.inf.push({ p: [x, r.piso + (a.flota ? -a.flota - 19 : 13), tipo === 'acuario' ? (r.zt + W) / 2 + 6 : tipo === 'itx' ? W / 2 : W - 76], d: 'y', s: 120, arriba: 1 }); }
    // radiador: hay lugar arriba, al costado, adelante o abajo según el modelo
    r.radiador = (pos, L0, Wr, Tr) => { const vt = 25, q = r.lug[{ sup: 'sup', fre: 'fre', lat: 'lat', inf: 'inf' }[pos]] || [], y0 = H - 15;
      if (pos === 'sup') { const x = (Math.min(r.frente - 20, (a.supX || D - 30)) - L0 / 2); return { p: [Math.max(L0 / 2 + 12, x), y0 - Tr / 2, q[0]?.p[2] ?? zc], eje: 'x', vent: [0, -(Tr + vt) / 2, 0], n: 'y' }; }
      if (pos === 'fre') { const yc = q.length ? q.reduce((s, k) => s + k.p[1], 0) / q.length : H / 2; return { p: [r.frente - 28 - Tr / 2, Math.max(yc, L0 / 2 + r.pie + 6), q[0]?.p[2] ?? W / 2], eje: 'y', vent: [(Tr + vt) / 2, 0, 0], n: 'x' }; }
      if (pos === 'lat') { const yc = q.length ? q.reduce((s, k) => s + k.p[1], 0) / q.length : H / 2; return { p: [q[0]?.p[0] ?? D - 78, Math.min(Math.max(yc, L0 / 2 + 16), H - L0 / 2 - 14), tipo === 'itx' ? W - 14 - Tr / 2 : (tipo === 'torre' ? 27 : r.zt + 1.5) + Tr / 2], eje: 'y', vent: [0, 0, (tipo === 'acuario' ? 1 : -1) * (Tr + vt) / 2], n: 'z' }; }
      return { p: [D - 24 - L0 / 2, r.piso + 2 + Tr / 2, q[0]?.p[2] ?? zc], eje: 'x', vent: [0, (Tr + vt) / 2, 0], n: 'y', inf: 1 }; };
    return r;
  };

  // vidrio en dos capas: una oscurece lo de atrás y otra suma los reflejos
  const vidrios = {};
  PC.vidrio = (tono = '#c9cfd1') => vidrios[tono] ||= (() => { const a = new T.MeshBasicMaterial({ color: tono, blending: T.MultiplyBlending, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide }), b = new T.MeshPhysicalMaterial({ color: '#000', roughness: .04, metalness: 0, blending: T.AdditiveBlending, transparent: true, depthWrite: false, envMapIntensity: .75 }); a.userData.fijo = b.userData.fijo = true; return [a, b]; })();
  const hojaVidrio = (g, plano, pts, o, tono) => { // hoja con su cara exterior en o
    const [a, b] = PC.vidrio(tono), f = { xy: ([p, q]) => [p, q], yz: ([p, q]) => [-p, q] }[plano], ge = new T.ShapeGeometry(PC.forma(pts.map(f)));
    const t = new T.Mesh(ge, a), r = new T.Mesh(ge, b), h = new T.Group(); h.add(t, r); t.renderOrder = 5; r.renderOrder = 6; r.position.z = .4; if (plano === 'yz') { h.rotation.y = PI / 2; h.position.x = o; } else h.position.z = o; h.userData.vidrio = 1; t.userData.vidrio = r.userData.vidrio = 1; g.add(h); return h; };

  // vidrio de una sola pieza que dobla en la esquina. cam: puntos [x, z] del costado al frente
  const vidrioCurvo = (cam, y0, y1, tono) => {
    const n = cam.length, no = cam.map((p, i) => { const a = cam[Math.max(0, i - 1)], b = cam[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return [-dz / l, dx / l]; }), [A, B] = PC.vidrio(tono), h = new T.Group(); no[0] = [0, 1]; no[n - 1] = [1, 0];
    [[A, 0, 5], [B, .4, 6]].forEach(([m, o, r]) => { const p = [], N2 = [], uv = [], ix = []; cam.forEach(([x, z], i) => { for (const y of [y0, y1]) { p.push(x + no[i][0] * o, y, z + no[i][1] * o); N2.push(no[i][0], 0, no[i][1]); uv.push(i / (n - 1), y === y1 ? 1 : 0); } if (i) { const q = i * 2; ix.push(q - 2, q, q + 1, q - 2, q + 1, q - 1); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N2, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const q = new T.Mesh(g, m); q.renderOrder = r; q.userData.vidrio = 1; h.add(q); }); h.userData.vidrio = 1; return h;
  };

  const tornillo = (L, x, y, z, eje, sg = 1, m = N.acero()) => { L.cil(m, 9, 4, x + (eje === 'x' ? sg * 2 : 0), y, z + (eje === 'z' ? sg * 2 : 0), eje, 20, 8); L.cil(N.hueco(), 3.2, .4, x + (eje === 'x' ? sg * 4 : 0), y, z + (eje === 'z' ? sg * 4 : 0), eje, 6); };
  const pata = (L, m, x, z, h) => { L.cil(m, 34, h - 3, x, h / 2 + 1.5, z, 'y', 28, 40); L.cil(N.goma(), 30, 3, x, 1.5, z, 'y', 28); };

  // ---- gabinete completo. Devuelve partes con nombre para el despiece
  PC.gabinete = (g, blanco, placa) => {
    const { D, W, H } = g, a = g.arte || {}, t = PC.traza(g, placa), C = g.arte?.color ? PC.claro(g.arte.color) : blanco && g.blanco !== false, G = new T.Group(), P = {};
    const te = a.color || a.term || a.cam, cp = a.color || (blanco && g.blanco !== false ? '#e9ebeb' : '#292b2e'), cd = a.dentro || (te ? PC.mezcla(cp, '#000000', .12) : null), pin = te ? PC.acab(cp, a.term || 'satin', a.cam) : C ? M('#e9ebeb', .42, 0, { nor: 'horno', ne: .12 }) : M('#292b2e', .5, .08, { nor: 'horno', ne: .2 }), den = cd ? M(cd, .52, .05, { nor: 'horno', ne: .12 }) : C ? M('#dfe2e2', .5, 0, { nor: 'horno', ne: .12 }) : M('#2b2e31', .55, .08, { nor: 'horno', ne: .2 }), go = C ? M('#c9cccd', .85) : N.goma(), tono = a.vidrio || '#e3e9ea';
    const mal = (t, tile, col) => M(te ? PC.mezcla(cp, '#000000', col ? .25 : .06) : col || (C ? '#dfe2e3' : '#2c2f32'), .5, .15, { malla: t, tile });
    const parte = (n, ex) => { const L = new PC.Lote(); return { L, cierra: (...x) => { const q = L.grupo(); x.forEach(k => q.add(k)); q.userData = { nombre: n, ex: V(...ex) }; G.add(q); P[n] = q; return q; } }; };
    const { zt, pie, piso, frente, x0 } = t, torre = t.tipo === 'torre', acu = t.tipo === 'acuario', itx = t.tipo === 'itx';
    // cv: costado y frente de una sola pieza curva; su: puntas de adelante redondeadas. R: radio de la curva
    const cv = torre && a.fre === 'curvo', su = torre && !cv && !!a.suave, R = cv ? a.cr || 58 : a.suave || 0, flo = cv && a.flota ? a.flota : 0, arco = (cx, cy, r, g0, g1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const g = g0 + (g1 - g0) * i / n; return [cx + r * Math.cos(g), cy + r * Math.sin(g)]; });
    const linea = (o, xi = 2, zi = 3) => [...(xi < D - R ? [[xi, W - o]] : []), ...arco(D - R, W - R, R - o, PI / 2, 0), [D - o, zi]], tira = (o1, o2, xi, zi) => [...linea(o1, xi, zi), ...linea(o2, xi, zi).reverse()], planta = o => [[o, o], ...linea(o, o, o)], perfil = o => [[o, pie + o], ...arco(D - R, pie + R, R - o, -PI / 2, 0), ...arco(D - R, H - R, R - o, 0, PI / 2), [o, H - o]];

    // ----- estructura
    { const { L, cierra } = parte('cuerpo', [0, 0, 0]);
      for (const x of [46, D - 46]) for (const z of [26, W - 26]) pata(L, C ? M('#d7dadb', .5) : N.mate(), x, z, pie);
      L.chapa(den, 'xz', cv ? planta(3) : su ? rec((D - R) / 2 + 1, W / 2, D - R - 4, W - 6, 3) : rec(D / 2, W / 2, D - 6, W - 6, 3), torre || itx ? [rec(D / 2 + 20, W / 2, D - 150, W - 70, 6)] : [rec(D / 2, (zt + W) / 2, D - 60, W - zt - 34, 6)], 1.4, pie);
      L.plano(mal('fina', 40), D - 60 - (su ? R : 0), W - 40, (D - (su ? R : 0)) / 2, pie + .6, W / 2, -PI / 2);
      // chapa que lleva la placa madre, con ventanas para el disipador y los pasacables
      const xp = x0 + t.pw, hu = []; const vent = [x0 + (placa === 'ITX' ? 78 : 118), t.yTop - (placa === 'ITX' ? 74 : 86), 120, 104]; hu.push(rec(...vent, 10));
      const gom = []; if (!itx) { for (const y of torre ? [t.yTop - 66, t.yTop - 176] : [t.yTop - 60, t.yTop - 178]) { const x = Math.max(xp + 21, x0 + 244 + 21); if (y - 48 > piso) gom.push([x, y, 26, 84]); } gom.push([x0 + 52, t.yTop + 15, 74, 18]); if (t.ph > 200) gom.push([x0 + 150, t.yBot - 11, 90, 15]); }
      t.gom = gom.filter(q => q[1] - q[3] / 2 > piso + 2 && q[1] + q[3] / 2 < H - 16).map(q => [...q]); for (const q of t.gom) hu.push(rec(...q, 9));
      const lt = torre && g.vent?.lat ? [t.lug.lat[0].p[0], t.lug.lat.reduce((s, q) => s + q.p[1], 0) / g.vent.lat, 114, g.vent.lat * 121 - 8] : null; if (lt) { hu.push(rec(...lt, 8)); L.plano(mal('media', 46), lt[2] + 2, lt[3] + 2, lt[0], lt[1], zt - .8); }
      const y0t = torre && a.cubre !== false && !a.cubreX ? piso : pie + 2; L.chapa(den, 'xy', [[8, y0t], [frente - (torre ? 6 : 0), y0t], [frente - (torre ? 6 : 0), H - 8], [8, H - 8]], hu, 1.2, zt - 1.2);
      for (const q of gom) if (q[1] - q[3] / 2 > piso + 2 && q[1] + q[3] / 2 < H - 16) { L.chapa(go, 'xy', rec(...q.slice(0, 2), q[2] + 5, q[3] + 5, 11), [rec(q[0], q[1], q[2] - 3, q[3] - 3, 7)], 3, zt - 1); for (let i = 0; i < Math.floor(q[q[2] > q[3] ? 2 : 3] / 6); i++) { const k = (i + .5) * 6 - q[q[2] > q[3] ? 2 : 3] / 2; q[2] > q[3] ? L.caja(go, 5.4, q[3] - 1, 1, q[0] + k, q[1], zt + .2) : L.caja(go, q[2] - 1, 5.4, 1, q[0], q[1] + k, zt + .2); } }
      for (const [px, py] of [[6, 6], [6, 163], [6, 288], [163, 6], [163, 163], [163, 288], [236, 6], [236, 163], [236, 288]]) if (px < t.pw && py < t.ph) L.cil(M('#b98f45', .3, .9), 6, 6.5, x0 + px, t.yTop - py, zt + 3.25, 'z', 6);
      // parantes y bordes
      if (a.abierto) PC.marcoAbierto(L, g, t, pin, M(a.filo || '#d9b45c', .28, 1)); else { for (const [x, z] of [[4, 4], [4, W - 6]].concat(acu || cv ? [[D - 7, 5]] : [[D - 6, 5], [D - 6, W - 6]])) L.caja(den, 7, H - pie - 6 - (su && x > D / 2 ? R * 2 : 0), 7, x, (H + pie) / 2, z);
      if (cv) { for (const y of [H - 10, pie + 1]) L.chapa(den, 'xz', tira(3.5, 10.5, 3, 8), [], 8, y); L.chapa(pin, 'xz', tira(0, 7, 2, 2), [], 14, flo ? piso - 5 : pie); L.chapa(pin, 'xz', tira(0, 7, 2, 2), [], 7, H - 9); } else { const dl = D - 6 - (su ? R : 0); L.caja(den, dl, 8, 7, 3 + dl / 2, H - 6, W - 7); L.caja(den, dl, 8, 7, 3 + dl / 2, pie + 5, W - 7); } L.caja(den, D - 6 - (su ? R : 0), 7, 6, (D - (su ? R : 0)) / 2, H - 6, 6);
      if (su) for (const q of [[H - R, 0, PI / 2], [pie + R, -PI / 2, 0]]) L.chapa(pin, 'xy', [...arco(D - R, q[0], R, q[1], q[2]), ...arco(D - R, q[0], R - 2, q[1], q[2]).reverse()], [], W - 1, .4);
      if (acu) { L.caja(den, 6, 8, W - 10, D - 7, H - 6, W / 2); L.caja(den, 6, 8, W - 10, D - 7, pie + 5, W / 2); } }
      // piso de la cámara principal
      if (flo) { // la cámara principal flota sobre una base que lleva la fuente y los ventiladores
        const yt = piso - flo - 2, ag = t.lug.inf.map(q => circ(q.p[0], q.p[2], 57, 40)); L.chapa(den, 'xz', planta(3), ag, 1.6, yt - 1.6); L.chapa(pin, 'xz', tira(0, 1.8, 2, 2), [], yt - pie, pie); L.chapa(pin, 'xz', tira(0, 9, 2, 2), [], 2, yt - 2); for (const q of t.lug.inf) L.plano(mal('hex', 60), 114, 114, q.p[0], yt - .4, q.p[2], -PI / 2);
        for (const [x, z] of [[30, W - 40], [30, 40], [D - 74, 34], [D - 64, W - 74]]) L.cil(N.mate(), 20, flo + 2, x, piso - flo / 2 - 1, z, 'y', 24); L.chapa(den, 'xz', planta(4), t.lug.inf.map(q => rec(q.p[0], q.p[2], 112, 112, 14)), 1.6, piso - 1.6);
        for (let i = 0; i < 26; i++) L.caja(N.hueco(), 3, yt - pie - 34, .5, 40 + i * 9, (pie + yt) / 2, W - .1, 0); L.calco(80, 12, D - R - 46, (pie + yt) / 2, W, (c, w, h) => PC.F(c, g.marca, w - 2, h - 3.4, 8, { al: 'right', color: C ? '#777d80' : '#9aa1a5', peso: 700, esp: .4 }), { dens: 6 });
      } else if (torre && a.cubre !== false && !a.fuenteArriba) {
        const x1 = a.cubreX || frente - (a.sinRadFre ? 6 : 64), z1 = W - 6; L.chapa(den, 'xz', [[8, zt], [x1, zt], [x1, z1], [8, z1]], [rec((x0 + x1) / 2 + 40, (zt + z1) / 2 + 14, x1 - 150, z1 - zt - 60, 6), rec(x0 + 150, zt + 9, 90, 11, 5)], 1.4, piso - 1.4); L.plano(mal('media', 46), x1 - 146, z1 - zt - 56, (x0 + x1) / 2 + 40, piso - .7, (zt + z1) / 2 + 14, -PI / 2);
        L.chapa(den, 'xy', [[8, pie + 2], [x1, pie + 2], [x1, piso - .5], [8, piso - .5]], a.ventanaPsu ? [rec(92, (pie + piso) / 2, 118, 48, 5)] : [], 1.4, z1 - 1.4); L.chapa(den, 'yz', [[zt, pie + 2], [z1, pie + 2], [z1, piso - .5], [zt, piso - .5]], [], 1.4, x1 - 1.4);
        L.calco(90, 12, x1 - 62, (pie + piso) / 2, z1, (c, w, h) => PC.F(c, g.marca, w - 2, h - 3.4, 8, { al: 'right', color: C ? '#8d9395' : '#6d7376', peso: 700, esp: .4 }), { dens: 6 });
      } else if (!torre || a.cubre === false || a.fuenteArriba) {
        const z0 = itx ? 6 : zt, xa = itx ? 8 : 8, ps = piso; if (acu || a.fuenteArriba) { const n = (g.vent?.inf || 3); L.chapa(den, 'xz', [[xa, z0], [D - 10, z0], [D - 10, W - 6], [xa, W - 6]], Array.from({ length: n }, (_, i) => circ(t.lug.inf[i]?.p[0] ?? 100, -(t.lug.inf[i]?.p[2] ?? 100) * -1, 56, 40)).filter((_, i) => t.lug.inf[i]), 1.4, ps - 1.4); L.plano(mal('media', 46), D - 40, W - z0 - 24, D / 2, ps - 2, (z0 + W) / 2, -PI / 2); if (a.sotano > 40) { L.chapa(den, 'xy', [[8, pie + 2], [D - 40, pie + 2], [D - 40, ps - 1.4], [8, ps - 1.4]], Array.from({ length: 9 }, (_, i) => rec(70 + i * 38, (pie + ps) / 2, 24, ps - pie - 30, 8)), 1.4, W - 34); } }
      }
      if (t.fuente.fre) { // la fuente va adelante: abajo, tapada con una caja que puede llevar pantalla, o parada
        const F = t.fuente, xa = F.alto ? F.x - 92 : F.x - 6, xb = F.alto ? F.x + 2 : Math.min(frente - 3, F.x + 165), ya = pie + 2, yb = F.alto ? F.y + 8 : pie + 96; L.chapa(den, 'xy', [[xa, ya], [xb, ya], [xb, yb], [xa, yb]], F.alto ? Array.from({ length: 6 }, (_, i) => rec((xa + xb) / 2, ya + 26 + i * 22, xb - xa - 26, 8, 4)) : [], 1.4, W - 8); L.chapa(den, 'yz', [[zt, ya], [W - 7, ya], [W - 7, yb], [zt, yb]], [], 1.4, xa); if (!F.alto) L.chapa(den, 'xz', [[xa, zt], [xb, zt], [xb, W - 7], [xa, W - 7]], [], 1.4, yb - 1.4);
        if (a.pantallaP) { L.caja(N.brillo(), 160, 92, 2, (xa + xb) / 2, (ya + yb) / 2, W - 6, 1); L.calco(152, 86, (xa + xb) / 2, (ya + yb) / 2, W - 4.9, (x, w, h) => PC.visor(x, w, h, a.pantallaP), { lcd: 'r', luz: .95, dens: 4, rug: .1 }); } L.caja(N.hueco(), 1, 24, 30, .4, pie + 30, W - 44); L.caja(N.goma(), 5, 20, 26, 1, pie + 30, W - 44, 1);
      }
      // atrás: salida de la placa, ventilador, ranuras y fuente
      const zi = t.zs + 20.5, yi = t.yTop - 12 - 79, hr = [rec(zi, yi, 45, 159, 1)]; const tr = t.lug.tra[0]; if (tr) hr.push(circ(tr.p[2], tr.p[1], tr.s / 2 - 3, 44));
      const nr = itx ? 3 : torre && H < 390 ? 4 : 7; for (let k = 1; k <= nr; k++) { const y = t.ranura(k) + 4; if (y > piso + 6) hr.push(rec(t.zs + 46, y, 88, 14, 1)); }
      const f = t.fuente; if (torre && !f.fre) hr.push(rec(f.z + 75, f.y + 43, 142, 80, 2)); if (acu) hr.push(rec(f.z + 43, f.y + 75, 80, 142, 2));
      L.chapa(pin, 'yz', a.abierto ? [[14, pie + 24], [W - 40, pie + 24], [W - 40, H - 30], [14, H - 30]] : [[3, pie], [W - 3, pie], [W - 3, H - 3], [3, H - 3]], hr, 1.4, 0);
      if (tr) { L.plano(mal('hex', 60), tr.s - 2, tr.s - 2, 1.6, tr.p[1], tr.p[2], 0, PI / 2); for (const p of [-1, 1]) for (const q of [-1, 1]) tornillo(L, 0, tr.p[1] + p * tr.s * .4375, tr.p[2] + q * tr.s * .4375, 'x', -1); }
      t.tapas = []; for (let k = 1; k <= nr; k++) { const y = t.ranura(k) + 4; if (y > piso + 6) { t.tapas.push(k); } }
      cierra(); P.cuerpo.userData.tapas = t.tapas; }
    // tapitas de las ranuras libres: van aparte para sacar las que ocupa la placa de video
    { const gr = new T.Group(); gr.userData = { nombre: 'tapitas', ex: V(0, 0, 0) }; for (const k of t.tapas) { const L = new PC.Lote(), y = t.ranura(k) + 4; L.caja(pin, 1, 17.6, 104, 1.8, y, t.zs + 48); L.caja(pin, 10, 17.6, 1, 6, y, t.zs + 100); for (let i = 0; i < 9; i++) L.caja(N.hueco(), .3, 10, 5, 1.2, y, t.zs + 14 + i * 8.4); L.cil(N.acero(), 6, 2, 6, y, t.zs + 101.6, 'z', 12); const q = L.grupo(); q.userData.ranura = k; gr.add(q); } G.add(gr); P.tapitas = gr; }

    // ----- panel derecho (detrás de la placa madre)
    { const { L, cierra } = parte('derecho', [0, 0, -240]); const hs = []; if (a.abierto) { L.chapa(pin, 'xy', rec(D * .32, pie + 128, D * .44, 170, 8), [], 1.4, 0, .4); cierra(); } else { const lt = torre && g.vent?.lat ? [t.lug.lat[0].p[0], t.lug.lat.reduce((s, q) => s + q.p[1], 0) / g.vent.lat, 122, g.vent.lat * 121] : null; if (lt) { hs.push(rec(...lt, 8)); L.plano(mal('fina', 40), lt[2] + 2, lt[3] + 2, lt[0], lt[1], .5); } if (acu) hs.push(rec(D - 100, H / 2 + 10, 130, H - 90, 8)); L.chapa(pin, 'xy', su ? perfil(1) : rec(D / 2, (H + pie) / 2, D - 2, H - pie - 2, 3), hs, 1.4, 0, .4); if (acu) L.plano(mal('fina', 40), 132, H - 88, D - 100, H / 2 + 10, .5); if (itx) { for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) L.chapa(N.hueco(), 'xy', rec(60 + i * 16, 70 + j * 74, 5, 60, 2.5), [], .3, -.2); } if (a.estampa) L.calco(D - 24, H - pie - 24, D / 2, (H + pie) / 2, 0, (x, w, h) => PC.ESTAMPA[a.estampa](x, w, h, a.e1, a.e2), { rx: PI, rz: PI, dens: 1.6 }); cierra(); } }

    // ----- techo
    { const { L, cierra } = parte('techo', [0, 200, 0]), zz = acu ? (zt + W) / 2 : W / 2, wv = acu ? W - zt - 36 : W - 44, xv0 = a.fuenteArriba ? 30 : 30, xv1 = su ? D - R - 32 : D - 58, bor = cv ? planta(.5) : su ? rec((D - R) / 2 + .5, W / 2, D - R, W - 1, 2) : rec(D / 2, W / 2, D - 1, W - 1, 5); const ab = a.techoLiso ? [] : [rec((xv0 + xv1) / 2, zz, xv1 - xv0, wv, 8)], vt = a.techoVidrio ? hojaVidrio(new T.Group(), 'xy', cv ? planta(4).map(([x, z]) => [x, -z]) : rec(D / 2, -W / 2, D - 8, W - 8, 4), 0, tono) : null; if (vt) { vt.rotation.x = -PI / 2; vt.position.y = H - 1; }
      if (a.abierto) { for (const z of [zz - 62, zz + 62]) L.caja(pin, xv1 - xv0, 3, 10, (xv0 + xv1) / 2, H - 10, z, 1); } else if (vt) L.chapa(pin, 'xz', bor, [cv ? planta(11) : rec(D / 2, W / 2, D - 22, W - 22, 4)], 2, H - 2, .5); else L.chapa(pin, 'xz', bor, ab, 2, H - 2, .5); if (ab.length && !vt && !a.abierto) { L.plano(mal(a.mallaTecho || 'fina', a.mallaTecho === 'tri' ? 70 : 38), xv1 - xv0 + 2, wv + 2, (xv0 + xv1) / 2, H - 1, zz, -PI / 2); for (const x of [xv0 + 3, xv1 - 3]) L.caja(pin, 5, 1.4, wv - 4, x, H - .9, zz); }
      // botones y puertos
      if (!a.puertosAbajo && !a.abierto) { const zb = a.botonZ ?? W / 2, x = su ? D - R - 13 : D - 24, m = a.boton || N.acero(); L.cil(m, 15, 2.4, x, H + .6, zb - 46, 'y', 30, 14); L.luz(PC.L(1.4), new T.TorusGeometry(8.6, .7, 6, 40), x, H + .5, zb - 46, PI / 2, 0, 0, 0); for (const [dz, w] of [[-14, 13], [6, 13]]) { L.caja(N.hueco(), 5.6, .5, w, x, H + .1, zb + dz, .2); L.caja(M(w > 10 ? '#2f62b8' : '#222', .5), 1.8, .3, w - 3, x + .9, H + .35, zb + dz); } L.caja(N.hueco(), 3.2, .5, 9, x, H + .1, zb + 23, 1.5); L.cil(N.hueco(), 4, .5, x, H + .1, zb + 36, 'y', 16); L.cil(N.oro(), 5.6, .3, x, H + .05, zb + 36, 'y', 16); }
      vt ? cierra(vt) : cierra(); }

    // ----- frente
    { const { L, cierra } = parte('frente', [230, 0, 0]), e = [], y0 = pie, yc = (H + y0) / 2, hh = H - y0 - (su ? R * 2 : 0), xf = D - 26, f = a.fre || 'malla';
      const marco = (pro, borde, mat = pin) => { L.chapa(mat, 'yz', su ? rec(W / 2 - 2, yc, W - 4, hh, .5) : rec(W / 2, yc, W, hh, 6), [rec(W / 2, yc, W - borde * 2, hh - borde * 2, 5)], pro, D - pro, 1.2); };
      if (a.abierto) { L.chapa(pin, 'yz', [[W * .3, y0 + 80], [W * .7, y0 + 80], [W * .7, y0 + 128], [W * .3, y0 + 128]], [], 4, D - 7, .6); L.cil(N.acero(), 13, 2.4, D - 2, y0 + 104, W / 2 - 18, 'x', 28); L.luz(PC.L(1.6), new T.TorusGeometry(8, .8, 6, 40), D - 2, y0 + 104, W / 2 - 18, 0, PI / 2, 0, 0); for (const dz of [4, 18]) L.caja(N.hueco(), .6, 12, 5, D - 2.8, y0 + 104, W / 2 + dz, .4); }
      else if (cv) { const yf = flo ? piso - 5 : y0, zc = (W - R) / 2; L.chapa(pin, 'yz', rec(zc + 1, yf + 7, W - R - 2, 14, 1), [], 5, D - 5.4, .4); L.calco(70, 10, D - .3, yf + 7, zc, (c, w, h) => PC.F(c, g.marca, w / 2, h - 2.8, 6.4, { al: 'center', color: C ? '#777d80' : '#9aa1a5', peso: 700, esp: .3 }), { ry: PI / 2, dens: 6 }); if (a.tiras) L.luz(PC.L(1.7), new T.BoxGeometry(1.6, 2.2, W - R - 14, 1, 1, 20), D - .2, yf + 13, zc, 0, 0, 0, (x, y, z) => z * .003); }
      else if (acu) {
        if (a.fre === 'esquina') { // tres hojas con la esquina a 45°
          const cx = 62; e.push(hojaVidrio(new T.Group(), 'yz', [[zt * 0 + 8, piso + 4], [W - cx, piso + 4], [W - cx, H - 10], [8, H - 10]], D - 1, tono));
          const q = new T.Group(), l = cx * Math.SQRT2; const h = hojaVidrio(q, 'xy', [[-l / 2 + 1, piso + 4], [l / 2 - 1, piso + 4], [l / 2 - 1, H - 10], [-l / 2 + 1, H - 10]], 0, tono); h.rotation.y = PI / 4; h.position.set(D - cx / 2 - .7, 0, W - cx / 2 - .7); e.push(q); t.corte = cx;
          for (const y of [H - 5, (piso + pie) / 2]) { const al = y > H - 10 ? 10 : piso - pie + 6; L.pon(pin, new T.ExtrudeGeometry(PC.forma([[D - 9, -4], [D, -4], [D, -(W - cx)], [D - cx, -W], [D - cx - 6, -W + 6]]), { depth: al, bevelEnabled: false }), 0, y - al / 2, 0, -PI / 2); }
          L.pon(pin, new T.BoxGeometry(l, piso - pie + 6, 2), D - cx / 2 - .8, (piso + pie) / 2, W - cx / 2 - .8, 0, PI / 4);
        } else {
          e.push(hojaVidrio(new T.Group(), 'yz', rec(W / 2, yc + 4, W - 4, hh - 20, 2), D - 1, tono)); L.chapa(pin, 'yz', rec(W / 2, y0 + 7, W, 14, 2), [], 9, D - 9, .5); L.chapa(pin, 'yz', rec(W / 2, H - 4, W, 8, 2), [], 9, D - 9, .5);
          if (a.fre === 'lateral') { L.chapa(pin, 'yz', rec(zt / 2, yc, zt - 4, hh, 3), [rec(zt / 2, yc, zt - 26, hh - 50, 6)], 6, D - 8, .5); L.plano(mal('fina', 40), zt - 24, hh - 48, D - 4, yc, zt / 2, 0, PI / 2); }
        }
        if (a.puertosAbajo) { const z = a.puertosAbajo; L.cil(N.acero(), 11, 2, D + .6, y0 + 7, W / 2, 'x', 26); L.luz(PC.L(1.4), new T.TorusGeometry(6.4, .6, 6, 36), D + .6, y0 + 7, W / 2, 0, PI / 2, 0, 0); for (const dz of [24, 42]) L.caja(N.hueco(), .6, 5, 12, D, y0 + 7, W / 2 - dz); L.caja(N.hueco(), .6, 2.8, 8.6, D, y0 + 7, W / 2 + 22, 1.3); L.cil(N.hueco(), 4, .6, D, y0 + 7, W / 2 + 38, 'x', 16); void z; }
      } else if (f === 'vidrio' || f === 'lisa') { // hoja entera de vidrio o de chapa
        if (f === 'vidrio') { L.chapa(pin, 'yz', rec(W / 2, yc, W, hh, 6), [rec(W / 2, yc + 6, W - 10, hh - 30, 4)], 30, D - 38, 1); e.push(hojaVidrio(new T.Group(), 'yz', rec(W / 2, yc + 6, W - 6, hh - 24, 3), D - 2, tono)); } else { marco(34, 10); L.chapa(pin, 'yz', rec(W / 2, yc, W - 7, hh - 8, 5), [], 6, D - 9, 1.6); for (const z of [3, W - 3]) for (let i = 0; i < 16; i++) L.caja(N.hueco(), 10, 5, .6, D - 22, y0 + 40 + i * (hh - 80) / 15, z + (z < 9 ? -3 : 3)); }
        if (a.pantalla) { L.chapa(N.brillo(), 'yz', rec(W / 2, H * .56, W - 40, 128, 6), [], 2, D - 1.6, .4); L.calco(W - 48, 118, D + .5, H * .56, W / 2, (x, w, h) => PC.visor(x, w, h, a.pantalla), { lcd: 'r', ry: PI / 2, luz: .95, dens: 5, rug: .1 }); }
        if (a.liston) L.caja(M(a.liston, .5, .1), 3, 12, W - 30, D, y0 + 22, W / 2, 1); L.calco(70, 10, D + .4, y0 + (f === 'vidrio' ? 8 : 40), W / 2, (c, w, h) => PC.F(c, g.marca, w / 2, h - 3, 6, { al: 'center', color: C ? '#777d80' : '#8b9194', peso: 700, esp: .3 }), { ry: PI / 2, dens: 6 });
      } else if (f === 'madera') { // listones de madera
        L.chapa(pin, 'yz', rec(W / 2, yc, W, hh, 7), [rec(W / 2, yc - 2, W - 26, hh - 40, 4)], 26, D - 34, 1); L.plano(mal('fina', 36), W - 24, hh - 38, D - 20, yc - 2, W / 2, 0, PI / 2); L.plano(mal('fina', 33), W - 24, hh - 38, D - 24, yc - 2, W / 2, 0, PI / 2);
        const n = 13, mm = new T.MeshPhysicalMaterial({ map: (() => { const q = PC.tex.madera(C ? 'roble' : 'nogal').clone(); q.rotation = PI / 2; q.repeat.set(.45, 1); q.needsUpdate = true; return q; })(), roughness: .55 }); PC.enganchar(mm); mm.userData = { fijo: true, tile: 300 }; for (let i = 0; i < n; i++) L.caja(mm, 15, hh - 42, 9.4, D - 9, yc - 2, 17 + i * (W - 34) / (n - 1), 1.2);
        L.caja(M('#b98f45', .3, .9), .8, 15, 9, D - 1, H - 11, W - 20, .3);
      } else if (f === 'itx') { L.chapa(pin, 'yz', rec(W / 2, yc, W, hh, 14), [rec(W / 2, yc, W - 24, hh - 24, 10)], 8, D - 8, 1); L.chapa(pin, 'yz', rec(W / 2, yc, W - 25, hh - 25, 10), [], 4, D - 9, .5); }
      else {
        marco(f === 'puntos' ? 12 : 34, f === 'rejas' ? 8 : 12);
        if (f === 'rejas') { for (let i = 0; i < 15; i++) { const z = 14 + i * (W - 28) / 14; L.caja(pin, 26, hh - 16, 2.4, D - 15, yc, z); } for (let j = 1; j < 6; j++) L.caja(pin, 3, 3, W - 16, D - 24, y0 + j * hh / 6, W / 2); }
        else if (f === 'puntos') { L.chapa(pin, 'yz', rec(W / 2, yc, W - 23, hh - 23, 4), [], 3, D - 9, .4); L.plano(M(C ? '#cfd3d5' : '#35393d', .6, 0, { malla: 'grande', tile: 60 }), W - 26, hh - 26, D - 5.4, yc, W / 2, 0, PI / 2); }
        else { L.plano(mal(f === 'tri' ? 'tri' : a.malla || 'fina', f === 'tri' ? 74 : a.malla ? 44 : 34), W - 22, hh - 22, D - 7, yc, W / 2, 0, PI / 2); L.plano(mal('fina', 34, f === 'tri' ? (C ? '#c3c8ca' : '#1a1b1d') : C ? '#d3d7d9' : '#25282b'), W - 22, hh - 22, D - 12, yc, W / 2, 0, PI / 2); L.plano(mal('fina', 31, C ? '#c9cdcf' : '#1d1f22'), W - 24, hh - 24, D - 17, yc, W / 2, 0, PI / 2); }
        if (a.tiras) for (const k of [-1, 1]) { const g2 = new T.BoxGeometry(2.4, hh - 90, 5, 1, 14, 1); L.luz(PC.L(1.8), g2, D - 1, yc + 10, W / 2 + k * (W / 2 - 24), k * .10, 0, 0, (x, y) => y * .0016); }
        L.calco(70, 12, D, y0 + (su ? R + 12 : 14), W / 2, (c, w, h) => PC.F(c, g.marca, w / 2, h - 3.6, 7, { al: 'center', color: C ? '#777d80' : '#8b9194', peso: 700, esp: .3 }), { ry: PI / 2, dens: 6 });
      }
      cierra(...e); void xf; }

    // ----- vidrio lateral
    if (cv) { const { L, cierra } = parte('vidrio', [0, 0, 260]), ya = (flo ? piso - 5 : pie) + 14.4, yb = H - 9.4, bo = M(C ? '#dfe2e3' : '#0c0d0e', .3); for (const [y, l] of [[ya, 5], [yb - 5, 5]]) L.chapa(bo, 'xz', tira(.9, 1.5, 2, 3), [], l, y); L.caja(bo, 7, yb - ya, .5, 5.5, (ya + yb) / 2, W - 1); L.caja(bo, .5, yb - ya, 6, D - 1, (ya + yb) / 2, 6); for (const y of [ya + 24, H - 34]) tornillo(L, 0, y, W - 14, 'x', -1, C ? N.plata() : N.mate()); if (a.estampa && a.vidEst !== 0) L.calco(D - R - 30, yb - ya - 26, (D - R) / 2, (ya + yb) / 2, W + .4, (x, w, h) => { x.globalAlpha = a.vela || .42; PC.ESTAMPA[a.estampa](x, w, h, a.e1, a.e2); }, { dens: 1.6 }); cierra(vidrioCurvo(linea(.5, 2, 3), ya, yb, tono)); }
    else { const { L, cierra } = parte('vidrio', [0, 0, 260]), e = [], y0 = pie, x1 = acu ? (t.corte ? D - t.corte : D - 3) : su ? D - 1 : frente + (a.vidrioCorto ? -10 : 8), yb = a.sotano > 40 ? piso + 4 : y0 + 2; e.push(hojaVidrio(new T.Group(), 'xy', a.abierto ? PC.perfilAbierto(D, H, pie, 14) : su ? perfil(1.5) : rec((2 + x1) / 2, (yb + H - 3) / 2, x1 - 2, H - 3 - yb, 2), a.abierto ? W - 7 : W - .5, tono));
      if (a.estampa && a.vidEst !== 0) L.calco(x1 - 26, H - yb - 26, (2 + x1) / 2, (yb + H - 3) / 2, W + .4, (x, w, h) => { x.globalAlpha = a.vela || .42; PC.ESTAMPA[a.estampa](x, w, h, a.e1, a.e2); }, { dens: 1.6 }); const bo = M(C ? '#dfe2e3' : '#0c0d0e', .3), wv = x1 - 2; if (su) L.chapa(pin, 'xy', perfil(.6), [perfil(15)], 1.8, W - 2.4, .5); else if (!a.sinBorde) L.chapa(bo, 'xy', rec((2 + x1) / 2, (yb + H - 3) / 2, wv, H - 3 - yb, 2), [rec((2 + x1) / 2, (yb + H - 3) / 2, wv - (acu ? 8 : 18), H - 3 - yb - (acu ? 10 : 20), 3)], .3, W - 1);
      if (a.sotano > 40) L.chapa(pin, 'xy', [[2, y0], [x1, y0], [x1, piso + 3], [2, piso + 3]], Array.from({ length: 10 }, (_, i) => rec(46 + i * 36, (y0 + piso) / 2 + 2, 20, piso - y0 - 26, 7)), 1.6, W - 2, .4);
      if (a.abierto) for (const [x, y] of [[40, H - 74], [D - 44, H - 100], [D - 44, y0 + 92], [40, y0 + 52]]) { L.cil(M(a.filo, .28, 1), 13, 5, x, y, W - 5, 'z', 28); L.cil(N.hueco(), 4, .4, x, y, W - 2.4, 'z', 6); }
      if (torre || itx) { for (const y of [y0 + 34, H - 30]) tornillo(L, 0, y, W - 14, 'x', -1, C ? N.plata() : N.mate()); } cierra(...e); }
    if (a.pantallaE) { const n = W * 0 + 74, q = new PC.Lote(); q.calco(n, H - piso - 36, D - (t.corte || 0) / 2 - .2, (H + piso) / 2 - 2, W - (t.corte || 0) / 2 + .6, (x, w, h) => PC.visor(x, w, h, a.pantallaE), { lcd: 'r', ry: PI / 4, luz: .9, dens: 3, rug: .1 }); P.frente.add(q.grupo()); }
    if (torre && !su && frente + 8 < D - 34) { const L = new PC.Lote(); L.chapa(pin, 'xy', [[frente + 8, pie], [D - 33, pie], [D - 33, H - 2], [frente + 8, H - 2]], [], 1.6, W - 1.6, .3); P.cuerpo.add(L.grupo()); }
    return { g: G, partes: P, t };
  };
}
